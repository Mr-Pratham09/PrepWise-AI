import type { Request, Response } from "express";

import userModel = require("../models/user.model");
import bcrypt = require("bcryptjs");
import jwt = require("jsonwebtoken");
import blacklistTokenModel = require("../models/blacklist.module");

// Request body types
type RegisterBody = {
    name?: string;
    username?: string;
    email?: string;
    password?: string;
};

type LoginBody = {
    identifier?: string;
    password?: string;
};

// Get JWT secret
function getJwtSecret(): string {
    const secret = process.env.JWT_SECRET;

    if (!secret) {
        throw new Error("JWT_SECRET is not defined");
    }

    return secret;
}

// Handle duplicate key errors
function isDuplicateKeyError(
    error: unknown
): error is {
    code: number;
    keyPattern?: Record<string, unknown>;
} {
    return (
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        (error as { code?: unknown }).code === 11000
    );
}

/**
 * @name registerUserController
 * @description register a new user, expects name, username, email and password in the request body
 * @access Public
 */

async function registerUserController(
    req: Request<{}, unknown, RegisterBody>,
    res: Response
): Promise<void> {

    try {
        const { name, username, email, password } = req.body;

        const fieldErrors: Record<string, string> = {};

        // Required field validation
        if (!name?.trim()) {
            fieldErrors.name = "Full name is required";
        }

        if (!username?.trim()) {
            fieldErrors.username = "Username is required";
        }

        if (!email?.trim()) {
            fieldErrors.email = "Email is required";
        }

        if (!password) {
            fieldErrors.password = "Password is required";
        }

        if (Object.keys(fieldErrors).length > 0) {
            res.status(400).json({
                success: false,
                errors: fieldErrors
            });
            return;
        }

        const normalizedEmail = email!.trim().toLowerCase();
        const normalizedUsername = username!.trim();

        // Check existing email and username
        const [existingEmail, existingUsername] = await Promise.all([
            userModel.exists({ email: normalizedEmail }),
            userModel.exists({ username: normalizedUsername })
        ]);

        if (existingEmail) {
            fieldErrors.email =
                "An account already exists with this email address";
        }

        if (existingUsername) {
            fieldErrors.username = "This username is already taken";
        }

        if (Object.keys(fieldErrors).length > 0) {
            res.status(409).json({
                success: false,
                errors: fieldErrors
            });
            return;
        }

        const hash = await bcrypt.hash(password!, 10);

        const newUser = await userModel.create({
            name: name!.trim(),
            username: normalizedUsername,
            email: normalizedEmail,
            password: hash
        });

        const token = jwt.sign(
            {
                id: newUser._id.toString(),
                username: newUser.username
            },

            getJwtSecret(),

            {
                expiresIn: "1d"
            }
        );

        res.cookie("token", token, {
            httpOnly: true,
            secure: false,
            sameSite: "lax",
            maxAge: 24 * 60 * 60 * 1000,
            path: "/"
        });

        res.status(201).json({
            success: true,
            message: "User registered successfully",
            user: {
                id: newUser._id,
                name: newUser.name,
                username: newUser.username,
                email: newUser.email
            }
        });

    } catch (err: unknown) {

        // Handle duplicate key errors
        if (isDuplicateKeyError(err)) {

            const duplicateField =
                Object.keys(err.keyPattern || {})[0];

            if (duplicateField === "email") {
                res.status(409).json({
                    success: false,
                    errors: {
                        email: "An account already exists with this email address"
                    }
                });
                return;
            }

            if (duplicateField === "username") {
                res.status(409).json({
                    success: false,
                    errors: {
                        username: "This username is already taken"
                    }
                });
                return;
            }
        }

        console.error("Registration Error:", err);

        res.status(500).json({
            success: false,
            message: "Something went wrong during registration"
        });
    }
}

/**
 * @name loginUserController
 * @description login a user, expects email and password in the request body
 * @access Public
 */

async function loginUserController(
    req: Request<{}, unknown, LoginBody>,
    res: Response
): Promise<void> {

    try {
        const { identifier, password } = req.body;

        const fieldErrors: Record<string, string> = {};

        // Required field validation
        if (!identifier?.trim()) {
            fieldErrors.identifier = "Email or username is required";
        }

        if (!password) {
            fieldErrors.password = "Password is required";
        }

        if (Object.keys(fieldErrors).length > 0) {
            res.status(400).json({
                success: false,
                errors: fieldErrors
            });
            return;
        }

        const trimmedIdentifier = identifier!.trim();
        const normalizedIdentifier = trimmedIdentifier.toLowerCase();

        const user = await userModel.findOne({
            $or: [
                { email: normalizedIdentifier },
                { username: trimmedIdentifier }
            ]
        });

        if (!user) {
            res.status(401).json({
                success: false,
                errors: {
                    identifier: "Invalid email or username"
                }
            });
            return;
        }

        const isValidPassword = await bcrypt.compare(
            password!,
            user.password
        );

        if (!isValidPassword) {
            res.status(401).json({
                success: false,
                errors: {
                    password: "Incorrect password. Please try again."
                }
            });
            return;
        }

        const token = jwt.sign(
            {
                id: user._id.toString(),
                username: user.username
            },
            getJwtSecret(),
            {
                expiresIn: "1d"
            }
        );

        res.cookie("token", token, {
            httpOnly: true,
            secure: false,
            sameSite: "lax",
            maxAge: 24 * 60 * 60 * 1000,
            path: "/"
        });

        res.status(200).json({
            success: true,
            message: "User loggedIn successfully",
            user: {
                id: user._id,
                name: user.name,
                username: user.username,
                email: user.email
            }
        });

    } catch (err: unknown) {

        console.error("Login Error:", err);

        res.status(500).json({
            success: false,
            message: "Something went wrong during login"
        });
    }
}

/**
 * @name logoutUserController
 * @description logout a user, clears the token from user cookie
 * @access Public
 */

async function logoutUserController(
    req: Request,
    res: Response
): Promise<void> {

    const token = req.cookies?.token;

    if (token) {
        await blacklistTokenModel.create({ token });
    }

    res.clearCookie("token");

    res.status(200).json({
        success: true,
        message: "User logged out successfully"
    });
}

/**
 * @name getMeController 
 * @description get the current logged in user details, expects token in the request cookie
 * @access Private 
 */

async function getMeController(
    req: Request,
    res: Response
): Promise<void> {

    if (!req.user) {
        res.status(401).json({
            success: false,
            message: "User is not authenticated"
        });
        return;
    }

    const user = await userModel.findById(req.user.id);

    if (!user) {
        res.status(404).json({
            success: false,
            message: "User not found"
        });
        return;
    }

    res.status(200).json({
        success: true,
        message: "user details fetched successfully",
        user: {
            id: user._id,
            name: user.name,
            username: user.username,
            email: user.email
        }
    });
}

export = {
    registerUserController,
    loginUserController,
    logoutUserController,
    getMeController
}