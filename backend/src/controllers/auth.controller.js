const userModel = require("../models/user.model");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const blacklistTokenModel = require("../models/blacklist.module");
const { success } = require("zod");

/**
 * @name registerUserController
 * @description register a new user, expects name, username, email and password in the request body
 * @access Public
 */

async function registerUserController(req, res) {

    try {
        const { name, username, email, password } = req.body;

        const fieldErrors = {};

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
            return res.status(400).json({
                success: false,
                errors: fieldErrors
            });
        }

        const normalizedEmail = email.trim().toLowerCase();
        const normalizedUsername = username.trim();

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
            return res.status(409).json({
                success: false,
                errors: fieldErrors
            });
        }

        const hash = await bcrypt.hash(password, 10);

        const newUser = await userModel.create({
            name: name.trim(),
            username: normalizedUsername,
            email: normalizedEmail,
            password: hash
        });

        const token = jwt.sign(
            {
                id: newUser._id,
                username: newUser.username,
            },

            process.env.JWT_SECRET,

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

        return res.status(201).json({
            success: true,
            message: "User registered successfully",
            user: {
                id: newUser._id,
                name: newUser.name,
                username: newUser.username,
                email: newUser.email
            }
        });

    } catch (err) {

        // Handle duplicate key errors
        if (err.code === 11000) {

            const duplicateField =
                Object.keys(err.keyPattern || {})[0];

            if (duplicateField === "email") {
                return res.status(409).json({
                    success: false,
                    errors: {
                        email: "An account already exists with this email address"
                    }
                });
            }

            if (duplicateField === "username") {
                return res.status(409).json({
                    success: false,
                    errors: {
                        username: "This username is already taken"
                    }
                });
            }
        }

        console.error("Registration Error:", err);

        return res.status(500).json({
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

async function loginUserController(req, res) {

    try {
        const { identifier, password } = req.body;

        const fieldErrors = {};

        // Required field validation
        if (!identifier?.trim()) {
            fieldErrors.identifier = "Email or username is required";
        }

        if (!password) {
            fieldErrors.password = "Password is required";
        }

        if (Object.keys(fieldErrors).length > 0) {
            return res.status(400).json({
                success: false,
                errors: fieldErrors
            });
        }

        const trimmedIdentifier = identifier.trim();
        const normalizedIdentifier = trimmedIdentifier.toLowerCase();

        const user = await userModel.findOne({
            $or: [
                { email: normalizedIdentifier },
                { username: trimmedIdentifier }
            ]
        });

        if (!user) {
            return res.status(401).json({
                success: false,
                errors: {
                    identifier: "Invalid email or username"
                }
            });
        }

        const isValidPassword = await bcrypt.compare(
            password,
            user.password
        );

        if (!isValidPassword) {
            return res.status(401).json({
                success: false,
                errors: {
                    password: "Incorrect password. Please try again."
                }
            });
        }

        const token = jwt.sign(
            {
                id: user._id,
                username: user.username
            },
            process.env.JWT_SECRET,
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

        return res.status(200).json({
            success: true,
            message: "User loggedIn successfully",
            user: {
                id: user._id,
                name: user.name,
                username: user.username,
                email: user.email
            }
        });

    } catch (err) {

        console.error("Login Error:", err);

        return res.status(500).json({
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

async function logoutUserController(req, res) {
    const token = req.cookies.token;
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

async function getMeController(req, res) {
    const user = await userModel.findById(req.user.id);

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

module.exports = {
    registerUserController,
    loginUserController,
    logoutUserController,
    getMeController
}