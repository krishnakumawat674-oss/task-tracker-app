const express = require('express');
const { protect } = require('../middleware/auth');
const asyncHandler = require('../middleware/asyncHandler.js')
const {getTasks, createTask, updateTask, deleteTask} = require('../controllers/taskController.js')
const router = express.Router({mergeParams : true});


router.get('/', protect,asyncHandler(getTasks))
router.post('/',protect, asyncHandler(createTask))
router.patch('/:taskId',protect, asyncHandler(updateTask))
router.delete('/:taskId',protect, asyncHandler(deleteTask))

module.exports = router