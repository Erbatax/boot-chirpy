import { NextFunction, Request, RequestHandler, Response } from "express"
import { config } from "./config.js"

export const middlewareLogResponses: RequestHandler = (req, res, next) => {
    res.on("finish", () => {
        const statusCode = res.statusCode

        if (statusCode !== 200) {
            console.log(`[NON-OK] ${req.method} ${req.url} - Status: ${statusCode}`)
        }
    })
    next()
}

export const middlewareMetricsInc: RequestHandler = (req: Request, res: Response, next: NextFunction) => {
    config.fileServerHits++
    next()
}


