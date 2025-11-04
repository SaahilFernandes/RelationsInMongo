// models/profile.model.js
const mongoose = require('mongoose');
const { Schema } = mongoose;

const profileSchema = new Schema({
    bio: { type: String, required: true },
    hobbies: [{ type: String }],
    // Task 1: One-to-One relationship using referencing
    studentId: {
        type: Schema.Types.ObjectId,
        ref: 'Student', // Creates a reference to the Student model
        required: true,
        // Optional: Add index for faster lookups
        index: true
    }
});

const Profile = mongoose.model('Profile', profileSchema);
module.exports = Profile;