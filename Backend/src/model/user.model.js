const mongoose = require('mongoose');

const userSchemma = new mongoose.Schema({
    username: {
        type: String,
        unique: [true, "Username already taken"],
        required: true
    },
    email: {
        type: String,
        unique: [true, "Account already exists with this email"],
        required: true
    },
    password: {
        type: String,
        required: true
    }
})

const userModel = mongoose.model("user", userSchemma);

module.exports = userModel;