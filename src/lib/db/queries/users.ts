import { eq } from "drizzle-orm"
import { db } from "../index.js"
import { NewUser, users } from "../schema.js"
import { firstOrUndefined } from "./utils.js"

export async function createUser(user: NewUser) {
    const result = await db
        .insert(users)
        .values(user)
        .onConflictDoNothing()
        .returning()
    return firstOrUndefined(result)
}

export async function getUserById(id: string) {
    const result = await db
        .select()
        .from(users)
        .where(eq(users.id, id))
    return firstOrUndefined(result)
}

export async function getUserByEmail(email: string) {
    const result = await db
        .select()
        .from(users)
        .where(eq(users.email, email))
    return firstOrUndefined(result)
}

export async function updateUser(user: NewUser & Required<Pick<NewUser, "id">>) {
    const result = await db
        .update(users)
        .set(user)
        .where(eq(users.id, user.id))
        .returning()
    return firstOrUndefined(result)
}

export async function removeAllUsers() {
    await db.delete(users)
}

//#region Actions
export async function upgradeUser(userID: string) {
    const result = await db
        .update(users)
        .set({
            isChirpyRed: true
        })
        .where(eq(users.id, userID))
        .returning()
    return firstOrUndefined(result)
}