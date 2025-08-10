import { Request, Response } from "express"
import { checkPasswordHash, getAPIKey, getBearerToken, hashPassword, makeJWT, makeRefreshToken, validateJWT } from "./auth.js"
import { config } from "./config.js"
import { ForbiddenError, NotFoundError, UnauthorizedError, ValidationError } from "./errors.js"
import { createChirp, deleteChirp, getManyChirps, getOneChirp } from "./lib/db/queries/chirps.js"
import { createRefreshToken, getRefreshToken, updateRefreshToken } from "./lib/db/queries/refreshTokens.js"
import { createUser, getUserByEmail, getUserById, removeAllUsers, updateUser, upgradeUser } from "./lib/db/queries/users.js"

export function handlerReadiness(req: Request, res: Response) {
    res.setHeader("Content-Type", "text/plain")
        .send("OK")
}

export function handlerMetrics(req: Request, res: Response) {
    const message = `<html>
  <body>
    <h1>Welcome, Chirpy Admin</h1>
    <p>Chirpy has been visited ${config.fileServerHits} times!</p>
  </body>
</html>`
    res.setHeader("Content-Type", "text/html; charset=utf-8")
        .send(message)
}

export async function handlerReset(req: Request, res: Response) {
    if (config.platform !== "dev") {
        throw new ForbiddenError("Only available in dev environment")
    }

    config.fileServerHits = 0
    res.setHeader("Content-Type", "text/plain")
        .send("Hits counter reset to 0")

    await removeAllUsers()
}

//#region Users
export async function handlerCreateUser(req: Request, res: Response) {
    type Parameters = {
        email: string,
        password: string
    }

    const params: Parameters = req.body

    if (!params.email) {
        throw new ValidationError("Email is required")
    }

    const newUser = await createUser({
        email: params.email,
        hashed_password: await hashPassword(params.password)
    })

    if (!newUser) {
        throw new ValidationError("User already exists")
    }

    res.status(201).json({
        id: newUser.id,
        createdAt: newUser.createdAt,
        updatedAt: newUser.updatedAt,
        email: newUser.email,
        isChirpyRed: newUser.isChirpyRed
    })
}

export async function handlerUpdateUserSelf(req: Request, res: Response) {
    const userId = validateJWT(getBearerToken(req), config.jwtSecret)

    if (!userId) {
        throw new UnauthorizedError("You must be logged in")
    }

    type Parameters = {
        email: string,
        password: string
    }

    const params: Parameters = req.body

    if (!params.email) {
        throw new ValidationError("Email is required")
    }

    if (!params.password) {
        throw new ValidationError("Password is required")
    }

    const user = await getUserById(userId)

    if (!user) {
        throw new NotFoundError("User not found")
    }

    user.email = params.email
    user.hashed_password = await hashPassword(params.password)

    const newUser = await updateUser(user)

    if (!newUser) {
        throw new Error(`Error while updating user ${user.id}`)
    }

    res.status(200).json({
        id: newUser.id,
        createdAt: newUser.createdAt,
        updatedAt: newUser.updatedAt,
        email: newUser.email,
        isChirpyRed: newUser.isChirpyRed
    })
}

//#region Authentication
export async function handlerLogin(req: Request, res: Response) {
    type Parameters = {
        email: string,
        password: string,
    }

    const params: Parameters = req.body

    if (!params.email) {
        throw new ValidationError("Email is required")
    }

    if (!params.password) {
        throw new ValidationError("Password is required")
    }

    const user = await getUserByEmail(params.email)

    if (!user) {
        throw new UnauthorizedError("Incorrect email or password")
    }

    if (!await checkPasswordHash(params.password, user.hashed_password)) {
        throw new UnauthorizedError("Incorrect email or password")
    }

    const accessTokenExpiresInSeconds = 60 * 60 // 1 hour
    const token = makeJWT(user.id, accessTokenExpiresInSeconds, config.jwtSecret)

    const refreshTokenExpiresInSeconds = 60 * 60 * 24 * 60 // 60 days
    const refreshToken = await createRefreshToken(makeRefreshToken(), user.id, new Date(Date.now() + refreshTokenExpiresInSeconds * 1000))

    if (!refreshToken) {
        throw new Error("Failed to create refresh token")
    }

    res.status(200).json({
        id: user.id,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
        email: user.email,
        isChirpyRed: user.isChirpyRed,
        token,
        refreshToken: refreshToken.token
    })
}

export async function handlerRefreshToken(req: Request, res: Response) {
    const parsedRefreshToken = getBearerToken(req)

    const refreshToken = await getRefreshToken(parsedRefreshToken)

    if (!refreshToken) {
        throw new UnauthorizedError("Invalid refresh token")
    }

    if (new Date(refreshToken.expiresAt) < new Date()) {
        throw new UnauthorizedError("Refresh token expired")
    }

    if (refreshToken.revokedAt !== null) {
        throw new UnauthorizedError("Refresh token revoked")
    }

    const accessTokenExpiresInSeconds = 60 * 60 // 1 hour
    const accessToken = makeJWT(refreshToken.userId, accessTokenExpiresInSeconds, config.jwtSecret)

    res.status(200).json({
        token: accessToken
    })
}

export async function handlerRevokeRefreshToken(req: Request, res: Response) {
    const parsedRefreshToken = getBearerToken(req)

    const refreshToken = await getRefreshToken(parsedRefreshToken)

    if (!refreshToken) {
        throw new UnauthorizedError("Invalid refresh token")
    }

    refreshToken.revokedAt = new Date()

    await updateRefreshToken(refreshToken)

    res.status(204).send()
}

//#endregion
//#endregion

//#region Chirps

export async function handlerCreateChirp(req: Request, res: Response) {
    const userId = validateJWT(getBearerToken(req), config.jwtSecret)

    type Parameters = {
        body: string,
    }

    const params: Parameters = req.body

    if (!params.body) {
        throw new ValidationError("Body is required")
    }

    if (!userId) {
        throw new ValidationError("User ID is required")
    }

    const newChirp = await createChirp({
        body: params.body,
        userId: userId
    })

    if (!newChirp) {
        throw new ValidationError("Error while creating chirp")
    }

    res.status(201).json({
        id: newChirp.id,
        createdAt: newChirp.createdAt,
        updatedAt: newChirp.updatedAt,
        body: newChirp.body,
        userId: newChirp.userId
    })
}

export async function handlerGetManyChirps(req: Request, res: Response) {
    type Parameters = {
        authorId?: string,
        sort?: string
    }

    const params: Parameters = {}

    const authorIdQuery = req.query.authorId
    if (typeof authorIdQuery === "string") {
        params.authorId = authorIdQuery
    }

    const sortQuery = req.query.sort
    if (typeof sortQuery === "string") {
        params.sort = sortQuery
    }

    const chirps = await getManyChirps({
        authorId: params.authorId
    })

    if (params.sort === "desc") {
        chirps.reverse()
    }

    res.json(chirps.map((chirp) => ({
        id: chirp.id,
        createdAt: chirp.createdAt,
        updatedAt: chirp.updatedAt,
        body: chirp.body,
        userId: chirp.userId
    })))
}

export async function handlerGetOneChirp(req: Request, res: Response) {
    type Parameters = {
        chirpID: string
    }

    const params: Parameters = {
        chirpID: req.params["chirpID"]
    }

    const chirp = await getOneChirp(params.chirpID)

    if (!chirp) {
        throw new NotFoundError("Chirp not found")
    }

    res.json({
        id: chirp.id,
        createdAt: chirp.createdAt,
        updatedAt: chirp.updatedAt,
        body: chirp.body,
        userId: chirp.userId
    })
}

export async function handlerDeleteChirp(req: Request, res: Response) {
    const userId = validateJWT(getBearerToken(req), config.jwtSecret)

    if (!userId) {
        throw new ValidationError("You must be logged in to delete one of your chirps")
    }

    type Parameters = {
        chirpID: string
    }

    const params: Parameters = {
        chirpID: req.params["chirpID"]
    }

    const chirp = await getOneChirp(params.chirpID)

    if (!chirp) {
        throw new NotFoundError("Chirp not found")
    }

    if (chirp.userId !== userId) {
        throw new ForbiddenError("You can only delete your own chirps")
    }

    await deleteChirp(params.chirpID)

    res.status(204).send()
}
//#endregion
//#region Webhooks


export async function handlerPolkaWebhook(req: Request, res: Response) {
    const apiKey = getAPIKey(req)

    if (apiKey !== config.polkaKey) {
        throw new UnauthorizedError("Invalid API key")
    }

    type Parameters = {
        event: 'user.upgraded',
        data: {
            userId: string,
        }
    }

    const params: Parameters = req.body

    if (params.event !== "user.upgraded") {
        res.status(204).send()
        return
    }

    const user = await upgradeUser(params.data.userId)

    if (!user) {
        throw new NotFoundError("User not found")
    }

    res.status(204).send()
}

//#endregion