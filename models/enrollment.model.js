// models/enrollment.model.js
const mongoose = require('mongoose');
const { Schema } = mongoose;

// Task 3: Junction collection for Many-to-Many relationship
const enrollmentSchema = new Schema({
    studentId: {
        type: Schema.Types.ObjectId,
        ref: 'Student',
        required: true,
        // Optional: Add index for faster lookups
        index: true
    },
    courseId: {
        type: Schema.Types.ObjectId,
        ref: 'Course',
        required: true,
        // Optional: Add index for faster lookups
        index: true
    }
});

const Enrollment = mongoose.model('Enrollment', enrollmentSchema);
module.exports = Enrollment;