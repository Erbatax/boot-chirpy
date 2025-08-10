import { eq } from "drizzle-orm"
import { db } from "../index.js"
import { chirps, NewChirp } from "../schema.js"
import { firstOrUndefined } from "./utils.js"

export async function createChirp(chirp: NewChirp) {
    const result = await db
        .insert(chirps)
        .values(chirp)
        .returning()
    return firstOrUndefined(result)
}

export async function getManyChirps({ authorId }: { authorId?: string } = {}) {
    const result = await db
        .select()
        .from(chirps)
        .where(authorId ? eq(chirps.userId, authorId) : undefined)
        .orderBy(chirps.createdAt)
    return result
}

export async function getOneChirp(id: string) {
    const result = await db
        .select()
        .from(chirps)
        .where(eq(chirps.id, id))
    return firstOrUndefined(result)
}

export async function deleteChirp(id: string) {
    const result = await db
        .delete(chirps)
        .where(eq(chirps.id, id))
        .returning()
    return firstOrUndefined(result)
}