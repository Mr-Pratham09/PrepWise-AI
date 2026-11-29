const jwt = require("jsonwebtoken");
const tokenBlacklistModel = require("../models/blacklist.module");

async function authUser (req, res, next) {
    const token = req.cookies.token;

    if(!token) {
        return res.status(401).json({
            message: "token not provided."
        });
    }

    const isTokenBlacklist = await tokenBlacklistModel.findOne({token});

    if(isTokenBlacklist) {
        res.status(401).json({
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
            message: "Invalid token"
        });
    }

}

module.exports = {authUser}