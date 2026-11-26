
const mongoose = require("mongoose");

// Create Task Schema
const taskSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },

    date: {
        type: Date,
        required: true
    },

    completed: {
        type: Boolean,
        default: false
    }

}, { timestamps: true });

// Create Model
const Task = mongoose.model("Task", taskSchema);

module.exports = Task;
