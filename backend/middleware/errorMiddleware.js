const ApiError = require('../utils/ApiError.js')

const errorMiddleware = (err, req, res, next) => {
    // ApiError = intentional (400/401/404...) → show that message
    // anything else = unexpected → generic 500 (don't leak DB/internal details)
    const statusCode = err instanceof ApiError ? err.statusCode : 500
    const message =
        err instanceof ApiError
            ? err.message
            : "Internal server error"

    res.status(statusCode).json({
        success: false,
        message,
        statusCode,
    })
}

module.exports = errorMiddleware
