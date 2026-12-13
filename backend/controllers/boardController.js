const Board = require('../models/Board.js')
const mongoose = require('mongoose')
const ApiError = require('../utils/ApiError.js')
const Task = require('../models/Task.js')

const getBoards = async (req, res) => {
    const userId = req.user.userId

    const boards = await Board.find({ user: userId })

    return res.status(200).json({
        message: boards.length === 0 ? "No boards found" : "Boards fetched successfully",
        boards,
    })
}

const createBoard = async (req, res) => {
    const { title } = req.body
    const userId = req.user.userId

    if (!title || !title.trim()) {
        throw new ApiError(400, "Title is required")
    }

    const board = await Board.create({
        title: title.trim(),
        user: userId,
    })

    return res.status(201).json({ message: "Board created successfully", board })
}

const updateBoard = async (req, res) => {
    const { id } = req.params
    const { title } = req.body
    const userId = req.user.userId

    if (!mongoose.Types.ObjectId.isValid(id)) {
        throw new ApiError(400, "Invalid board id")
    }

    if (!title || !title.trim()) {
        throw new ApiError(400, "Title is required")
    }

    const board = await Board.findOneAndUpdate(
        { _id: id, user: userId },
        { title: title.trim() },
        { new: true }
    )

    if (!board) {
        throw new ApiError(404, "Board not found")
    }

    return res.status(200).json({ message: "Board updated successfully", board })
}

const deleteBoard = async (req, res) => {
    const { id } = req.params
    const userId = req.user.userId

    if (!mongoose.Types.ObjectId.isValid(id)) {
        throw new ApiError(400, "Invalid board id")
    }

    const board = await Board.findOneAndDelete({ _id: id, user: userId })

    if (!board) {
        throw new ApiError(404, "Board not found")
    }

    const deletedBoardTasks = await Task.deleteMany({ board: id })
    if (deletedBoardTasks.deletedCount > 0) {
        return res.status(200).json({
            message: "Board deleted successfully and all tasks deleted"
        })
    }
    return res.status(200).json({ message: "Board deleted successfully" })
}

module.exports = {
    getBoards,
    createBoard,
    updateBoard,
    deleteBoard,
}
