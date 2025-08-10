import { eq } from "drizzle-orm"
import { db } from "../index.js"
import { NewRefreshToken, refreshTokens } from "../schema.js"
import { firstOrUndefined } from "./utils.js"

export async function createRefreshToken(token: string, userId: string, expiresAt: Date) {
    const result = await db
        .insert(refreshTokens)
        .values({
            token,
            userId,
            expiresAt
        })
        .returning()
    return firstOrUndefined(result)
}

export async function getRefreshToken(token: string) {
    const result = await db
        .select()
        .from(refreshTokens)
        .where(eq(refreshTokens.token, token))
    return firstOrUndefined(result)
}

export async function updateRefreshToken(refreshToken: NewRefreshToken) {
    const result = await db
        .update(refreshTokens)
        .set(refreshToken)
        .where(eq(refreshTokens.token, refreshToken.token))
        .returning()
    return firstOrUndefined(result)
}