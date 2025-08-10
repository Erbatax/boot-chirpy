import { beforeAll, describe, expect, it } from "vitest"

import { Request } from "express"
import { checkPasswordHash, getAPIKey, getBearerToken, hashPassword, makeJWT, validateJWT } from "./auth"


describe("Password Hashing", () => {
    const password1 = "correctPassword123!"
    const password2 = "anotherPassword456!"
    let hash1: string
    let hash2: string

    beforeAll(async () => {
        hash1 = await hashPassword(password1)
        hash2 = await hashPassword(password2)
    })

    it("should return true for the correct password", async () => {
        const result = await checkPasswordHash(password1, hash1)
        expect(result).toBe(true)
    })

    it("should return false for the incorrect password", async () => {
        const result = await checkPasswordHash(password1, hash2)
        expect(result).toBe(false)
    })
})


describe("JWTs", () => {
    const secret = "superSecret!"
    const userId = "user123"
    const expiresIn = 30 * 60 // 30 minutes

    it("should create a JWT", () => {
        const token = makeJWT(userId, expiresIn, secret)
        expect(token).toBeDefined()
    })

    it("should validate a valid JWT", () => {
        const token = makeJWT(userId, expiresIn, secret)
        const result = validateJWT(token, secret)
        expect(result).toBe(userId)
    })

    it("should reject an expired JWT", async () => {
        const token = makeJWT(userId, 0, secret)
        await new Promise((resolve) => setTimeout(resolve, 1000))

        expect(() => validateJWT(token, secret)).toThrowError(
            "JWT is invalid or expired"
        )
    })

    it("should reject a JWT signed with the wrong secret", () => {
        const token = makeJWT(userId, expiresIn, secret)
        expect(() =>
            validateJWT(token, "wrongSecret!")
        ).toThrowError("JWT is invalid or expired")
    })
})

describe("getBearerToken", () => {
    it("should return the token when Authorization header is present", () => {
        const req = {
            headers: {
                authorization: "Bearer validToken123"
            }
        } as Request

        const token = getBearerToken(req)
        expect(token).toBe("validToken123")
    })

    it("should throw ValidationError when Authorization header is missing", () => {
        const req = {
            headers: {
                authorization: undefined
            }
        } as Request

        expect(() => getBearerToken(req)).toThrowError("Token is required")
    })

    it("should throw ValidationError when Authorization header is missing token", () => {
        const req = {
            headers: {
                authorization: "Bearer"
            }
        } as Request

        expect(() => getBearerToken(req)).toThrowError("Token is required")
    })
})

describe("getAPIKey", () => {
    it("should return the key when Authorization header is present", () => {
        const req = {
            headers: {
                authorization: "ApiKey validKey123"
            }
        } as Request

        const key = getAPIKey(req)
        expect(key).toBe("validKey123")
    })

    it("should throw UnauthorizedError when Authorization header is missing", () => {
        const req = {
            headers: {
                authorization: undefined
            }
        } as Request

        expect(() => getAPIKey(req)).toThrowError("API key is required")
    })

    it("should throw UnauthorizedError when Authorization header is missing token", () => {
        const req = {
            headers: {
                authorization: "ApiKey"
            }
        } as Request

        expect(() => getAPIKey(req)).toThrowError("API key is required")
    })
})
