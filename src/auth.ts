import bcrypt from "bcrypt"
import { Request } from "express"
import jwt, { JwtPayload } from "jsonwebtoken"
import { randomBytes } from "node:crypto"
import { UnauthorizedError } from "./errors.js"

export function hashPassword(password: string) {
    return bcrypt.hash(password, 10)
}

export function checkPasswordHash(password: string, hash: string) {
    return bcrypt.compare(password, hash)
}

export function makeJWT(userID: string, expiresIn: number, secret: string): string {
    /**
     * iss: Issuer of the JWT. In this case, it's "chirpy".
     * sub: Subject of the JWT. In this case, it's the user ID.
     * iat: Issued at. When the JWT was issued.
     * exp: Expiration time. When the JWT should expire.
     * @typedef {Object} payload
     * @property {string} iss
     * @property {string} sub
     * @property {number} iat
     * @property {number} exp
     */
    type payload = Pick<JwtPayload, "iss" | "sub" | "iat" | "exp"> // 

    const iat = Math.floor(Date.now() / 1000)
    return jwt.sign(
        {
            iss: "chirpy",
            sub: userID,
            iat: iat,
            exp: iat + expiresIn
        } as payload,
        secret,
    )
}

export function validateJWT(tokenString: string, secret: string): string {
    try {
        const decoded = jwt.verify(tokenString, secret) as JwtPayload

        if (!decoded.sub) {
            throw new Error("Invalid token")
        }

        return decoded.sub
    } catch (error) {
        throw new UnauthorizedError('JWT is invalid or expired')
    }
}

export function getBearerToken(req: Request): string {
    const token = req.headers.authorization?.split(" ")[1]
    if (!token) {
        throw new UnauthorizedError("Token is required")
    }
    return token
}

export function makeRefreshToken() {
    return randomBytes(32).toString("hex")
}

export function getAPIKey(req: Request): string {
    const apiKey = req.headers.authorization?.split(" ")[1]
    if (!apiKey) {
        throw new UnauthorizedError("API key is required")
    }
    return apiKey
}