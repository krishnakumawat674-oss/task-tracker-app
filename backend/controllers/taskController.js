const Task = require('../models/Task.js')
const Board = require('../models/Board.js')
const ApiError = require('../utils/ApiError.js')
const mongoose = require('mongoose')

const getTasks = async (req, res) => {
    const { boardId } = req.params
    const userId = req.user.userId
    const status = req.query.status
    const allowedStatus = ["Todo", "Doing", "Done"]

    if (!mongoose.Types.ObjectId.isValid(boardId)) {
        throw new ApiError(400, "Invalid board id")
    }

    const board = await Board.findOne({ _id: boardId, user: userId })
    if (!board) {
        throw new ApiError(404, "Board not found")
    }


    let query = { board: boardId }

    if (status) {
        if (!allowedStatus.includes(status)) {
            throw new ApiError(400, "Invalid status")
        }
        query.status = status
    }

    const tasks = await Task.find(query).populate('board', 'title')
    if (tasks.length === 0) {
        return res.status(200).json({ message: "No tasks found", tasks: [] })
    }
    return res.status(200).json({ message: "Tasks fetched successfully", tasks })
}

const createTask = async (req, res) => {
    const { boardId } = req.params
    const { title, content } = req.body
    const status = req.body.status || 'Todo'
    const allowedStatus = ["Todo", "Doing", "Done"]
    const userId = req.user.userId

    if (!mongoose.Types.ObjectId.isValid(boardId)) {
        throw new ApiError(400, "Invalid board id")
    }

    const board = await Board.findOne({ _id: boardId, user: userId })
    if (!board) {
        throw new ApiError(404, "Board not found")
    }

    if (!title || !title.trim()) {
        throw new ApiError(400, "Title is required")
    }
    if (!content || !content.trim()) {
        throw new ApiError(400, "Content is required")
    }
    if (!allowedStatus.includes(status)) {
        throw new ApiError(400, "Invalid status")
    }

    const newTask = await Task.create({
        title: title.trim(),
        content: content.trim(),
        board: boardId,
        status,
    })

    return res.status(201).json({ message: "Task created successfully", task: newTask })
}

const updateTask = async (req, res) => {
    const { boardId, taskId } = req.params
    const { title, content, status } = req.body
    const allowedStatus = ["Todo", "Doing", "Done"]
    const userId = req.user.userId

    if (!mongoose.Types.ObjectId.isValid(boardId) || !mongoose.Types.ObjectId.isValid(taskId)) {
        throw new ApiError(400, "Invalid board or task id")
    }

    const board = await Board.findOne({ _id: boardId, user: userId })
    if (!board) {
        throw new ApiError(404, "Board not found")
    }

    if (status && !allowedStatus.includes(status)) {
        throw new ApiError(400, "Invalid status")
    }

    const updateData = {}
    if (title && title.trim()) {
        updateData.title = title.trim()
    }
    if (content && content.trim()) {
        updateData.content = content.trim()
    }
    if (status && allowedStatus.includes(status)) {
        updateData.status = status
    }
    if (Object.keys(updateData).length === 0) {
        throw new ApiError(400, "No valid fields to update")
    }

    const updatedTask = await Task.findOneAndUpdate(
        { _id: taskId, board: boardId },
        updateData,
        { new: true }
    )
    if (!updatedTask) {
        throw new ApiError(404, "Task not found")
    }

    return res.status(200).json({ message: "Task updated successfully", task: updatedTask })
}

const deleteTask = async (req, res) => {
    const { boardId, taskId } = req.params
    const userId = req.user.userId

    if (!mongoose.Types.ObjectId.isValid(boardId) || !mongoose.Types.ObjectId.isValid(taskId)) {
        throw new ApiError(400, "Invalid board or task id")
    }

    const board = await Board.findOne({ _id: boardId, user: userId })
    if (!board) {
        throw new ApiError(404, "Board not found")
    }

    const deletedTask = await Task.findOneAndDelete({ _id: taskId, board: boardId })
    if (!deletedTask) {
        throw new ApiError(404, "Task not found")
    }

    return res.status(200).json({ message: "Task deleted successfully" })
}

module.exports = { getTasks, createTask, updateTask, deleteTask }
