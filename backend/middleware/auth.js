const jwt = require('jsonwebtoken')
const asyncHandler = require('../middleware/asyncHandler.js')
const ApiError = require('../utils/ApiError.js')

const protect = asyncHandler(async (req, res, next) => {
    const token = req.headers.authorization?.split(' ')[1]

    if (!token) {
        throw new ApiError(401, "Unauthorized")
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET)
        req.user = decoded
        next()
    } catch (error) {
        throw new ApiError(401, "Unauthorized")
    }
})

module.exports = { protect }
