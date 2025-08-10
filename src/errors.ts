import { NextFunction, Request, Response } from "express"

/**
 * 400
 */
export class ValidationError extends Error {
    constructor(message: string) {
        super(message)
    }
}

/**
 * 401
 */
export class UnauthorizedError extends Error {
    constructor(message: string) {
        super(message)
    }
}

/**
 * 403
 */
export class ForbiddenError extends Error {
    constructor(message: string) {
        super(message)
    }
}

/**
 * 404
 */
export class NotFoundError extends Error {
    constructor(message: string) {
        super(message)
    }
}

export function asyncErrorWrapper(handler: (req: Request, res: Response, next?: NextFunction) => void | Promise<void>) {
    return (req: Request, res: Response, next: NextFunction) => {
        Promise.resolve(handler(req, res, next)).catch(next)
    }
}

export function errorHandler(
    err: Error,
    req: Request,
    res: Response,
    next: NextFunction,
) {
    if (err instanceof ValidationError) {
        res.status(400).json({ error: err.message })
    } else if (err instanceof UnauthorizedError) {
        res.status(401).json({ error: err.message })
    } else if (err instanceof ForbiddenError) {
        res.status(403).json({ error: err.message })
    } else if (err instanceof NotFoundError) {
        res.status(404).json({ error: err.message })
    } else {
        res.status(500).send("Internal Server Error")
        console.log(err)
    }
}