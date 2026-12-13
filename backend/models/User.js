const mongoose = require('mongoose')

const userSchema = new mongoose.Schema({
    name : {
        type : String
    },
    email : {
        type : String,
        required : true,
        unique : true,
        lowercase : true
    },
    password : {
        type : String,
        select : false,
        required : true
    }
}, {timestamps : true})

const User = mongoose.model('User', userSchema)

module.exports = User