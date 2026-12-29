import jwt = require("jsonwebtoken");
import type { Request, Response, NextFunction } from "express";

import tokenBlacklistModel = require("../models/blacklist.module");

declare global {
    namespace Express {
        interface Request {
            user?: {
                id: string;
                username: string;
            };
        }
    }
}

async function authUser(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {

    const token = req.cookies?.token;

    if (!token) {
        res.status(401).json({
            success: false,
            message: "token not provided."
        });
        return;
    }

    const isTokenBlacklist = await tokenBlacklistModel.findOne({ token });

    if (isTokenBlacklist) {
        res.status(401).json({
            success: false,
            message: "token is invalid"
        });
        return;
    }

    const jwtSecret = process.env.JWT_SECRET;

    if (!jwtSecret) {
        res.status(500).json({
            success: false,
            message: "JWT_SECRET is not configured"
        });
        return;
    }

    try {
        const decoded = jwt.verify(token, jwtSecret) as {
            id: string;
            username: string;
        };

        req.user = decoded;
        next();
    }
    catch {
        res.status(401).json({
            success: false,
            message: "Invalid token"
        });
        return;
    }
}

export { authUser }