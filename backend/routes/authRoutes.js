const express = require('express')
const router = express.Router()
const asyncHandler = require('../middleware/asyncHandler.js')
const {registerUser, loginUser} = require('../controllers/authController.js')

router.post('/register', asyncHandler(registerUser))
router.post('/login', asyncHandler(loginUser))

module.exports = router