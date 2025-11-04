// models/course.model.js
const mongoose = require('mongoose');
const { Schema } = mongoose;

const courseSchema = new Schema({
    title: { type: String, required: true },
    description: { type: String },
    // Task 2: One-to-Many relationship using referencing
    teacherId: {
        type: Schema.Types.ObjectId,
        ref: 'Teacher', // Reference to the Teacher model
        required: true,
        // Optional: Add index for faster lookups
        index: true
    }
});

const Course = mongoose.model('Course', courseSchema);
module.exports = Course;