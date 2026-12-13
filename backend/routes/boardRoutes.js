const express = require('express')
const {protect} = require('../middleware/auth.js')
const asyncHandler = require('../middleware/asyncHandler.js')
const {getBoards, createBoard, updateBoard, deleteBoard} = require('../controllers/boardController.js')

const router = express.Router()


router.get('/', protect, asyncHandler(getBoards))
router.post('/', protect, asyncHandler(createBoard))
router.patch('/:id', protect, asyncHandler(updateBoard))
router.delete('/:id', protect, asyncHandler(deleteBoard))

module.exports = router