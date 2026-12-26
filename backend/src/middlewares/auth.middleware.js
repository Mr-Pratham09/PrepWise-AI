const jwt = require("jsonwebtoken");
const tokenBlacklistModel = require("../models/blacklist.module");

async function authUser(req, res, next) {
    const token = req.cookies.token;

    if (!token) {
        return res.status(401).json({
            success: false,
            message: "token not provided."
        });
    }

    const isTokenBlacklist = await tokenBlacklistModel.findOne({ token });

    if (isTokenBlacklist) {
        return res.status(401).json({
            success: false,
            message: "token is invalid"
        });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        req.user = decoded;
        next();
    }
    catch (err) {
        return res.status(401).json({
            success: false,
            message: "Invalid token"
        });
    }

}

module.exports = { authUser }