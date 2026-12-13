const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')
const User = require('../models/User.js')
const ApiError = require('../utils/ApiError.js')

const registerUser = async (req, res) => {
    const { name, email, password } = req.body

    if (!name || !name.trim()) {
        throw new ApiError(400, "Name is required")
    }
    if (!email || !email.trim()) {
        throw new ApiError(400, "Email is required")
    }
    if (!password || !password.trim()) {
        throw new ApiError(400, "Password is required")
    }
    if (password.length < 6) {
        throw new ApiError(400, "Password must be at least 6 characters long")
    }

    const existingUser = await User.findOne({ email })
    if (existingUser) {
        throw new ApiError(409, "User already exists")
    }

    const hashedPassword = await bcrypt.hash(password, 10)
    const newUser = await User.create({
        name,
        email,
        password: hashedPassword
    })

    const token = jwt.sign(
        { userId: newUser._id },
        process.env.JWT_SECRET,
        { expiresIn: "1d" }
    )

    return res.status(201).json({
        message: "User registered successfully",
        token,
        user: {
            name: newUser.name,
            email: newUser.email
        }
    })
}

const loginUser = async (req, res) => {
    const { email, password } = req.body

    if (!email || !email.trim()) {
        throw new ApiError(400, "Email is required")
    }
    if (!password || !password.trim()) {
        throw new ApiError(400, "Password is required")
    }

    const user = await User.findOne({ email }).select('+password')
    if (!user) {
        throw new ApiError(401, "Invalid email or password")
    }

    const isPasswordValid = await bcrypt.compare(password, user.password)
    if (!isPasswordValid) {
        throw new ApiError(401, "Invalid email or password")
    }

    const token = jwt.sign(
        { userId: user._id },
        process.env.JWT_SECRET,
        { expiresIn: "1d" }
    )

    return res.status(200).json({
        message: "Login successful",
        token,
        user: {
            name: user.name,
            email: user.email
        }
    })
}

module.exports = {
    registerUser,
    loginUser
}
