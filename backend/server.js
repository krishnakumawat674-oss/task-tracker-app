const express = require('express')
const cors = require('cors')
require('dotenv').config()
const authRoutes = require('./routes/authRoutes.js')
const boardRoutes = require('./routes/boardRoutes.js')
const taskRoutes = require('./routes/taskRoutes.js')
const connectDB = require('./config/db')
const errorMiddleware = require('./middleware/errorMiddleware.js')

const app = express()

const allowedOrigins = ['http://localhost:5173']
if (process.env.CLIENT_URL) {
    allowedOrigins.push(process.env.CLIENT_URL)
}

app.use(cors({ origin: allowedOrigins }))
app.use(express.json())

app.get('/api/health', (req, res) => {
    res.send({ok : true, message : "Server is running"})
})

app.use('/api/auth',authRoutes)
app.use('/api/boards', boardRoutes)
app.use('/api/boards/:boardId/tasks', taskRoutes)

app.use(errorMiddleware)

const PORT = process.env.PORT || 5000
const startServer = async () => {
    try {
        await connectDB()
        app.listen(PORT, () => {
            console.log(`Server is running on port ${PORT}`)
        })
    } catch (error) {
        console.log('Server is not running', error.message)
        process.exit(1)
    }
}

startServer()