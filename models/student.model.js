// models/student.model.js
const mongoose = require('mongoose');
const { Schema } = mongoose;

const studentSchema = new Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    age: { type: Number, required: true }
});

const Student = mongoose.model('Student', studentSchema);
module.exports = Student;