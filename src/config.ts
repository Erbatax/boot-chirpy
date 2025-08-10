import type { MigrationConfig } from "drizzle-orm/migrator"
process.loadEnvFile()

type APIConfig = {
    fileServerHits: number,
    platform: string
    jwtSecret: string,
    polkaKey: string,
    db: DBConfig
}

type DBConfig = {
    url: string,
    migrationConfig: MigrationConfig
}

function envOrThrow(key: string): string {
    const value = process.env[key]
    if (value === undefined) {
        throw new Error(`Missing environment variable: ${key}`)
    }
    return value
}

export const config: APIConfig = {
    fileServerHits: 0,
    platform: envOrThrow("PLATFORM"),
    jwtSecret: envOrThrow("JWT_SECRET"),
    polkaKey: envOrThrow("POLKA_KEY"),
    db: {
        url: envOrThrow("DB_URL"),
        migrationConfig: {
            migrationsFolder: "./src/lib/db/migrations",
        }
    }
}