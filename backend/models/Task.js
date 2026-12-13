const mongoose = require('mongoose')

const taskSchema = new mongoose.Schema({
    title : {
        type : String,
        required : true
    },
    content : {
        type : String,
        required : true
    },
    board : {
        type : mongoose.Schema.Types.ObjectId,
        ref  : 'Board',
        required : true
    },
    status : {
        type : String,
        required: true,
        enum : ['Todo', 'Doing', 'Done'],
        default : 'Todo'
    }
},{timestamps : true})

const Task = mongoose.model('Task', taskSchema)

module.exports = Task