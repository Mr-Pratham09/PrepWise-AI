const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, "Full name is required"],
        trim: true
    },
    
    username: {
        type: String,
        unique: true,
        required: [true, "username already taken"]
    },

    email: {
        type: String,
        unique: true,
        required: [true, "email already exists with this email address"]
    },

    password: {
        type: String,
        required: true,
    }
});

const userModel = mongoose.model("user", userSchema);

module.exports = userModel;

