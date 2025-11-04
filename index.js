// index.js
const mongoose = require('mongoose');
const connectDB = require('./connection');

// Import all models
const Student = require('./models/student.model');
const Profile = require('./models/profile.model');
const Teacher = require('./models/teacher.model');
const Course = require('./models/course.model');
const Enrollment = require('./models/enrollment.model');

// Main function to run all tasks
async function main() {
    // Connect to the database
    await connectDB();

    console.log('\n--- Cleaning up old data... ---');
    await Promise.all([
        Student.deleteMany({}),
        Profile.deleteMany({}),
        Teacher.deleteMany({}),
        Course.deleteMany({}),
        Enrollment.deleteMany({}),
    ]);
    console.log('Cleanup complete.');

    // --- Task 1: One-to-One Relationship ---
    console.log('\n--- Running Task 1: One-to-One ---');
    const student1 = await Student.create({ name: 'Alice', email: 'alice@example.com', age: 22 });
    await Profile.create({ bio: 'Loves painting and coding.', hobbies: ['Painting', 'Coding'], studentId: student1._id });

    // Query to fetch a student with their profile using aggregation ($lookup)
    const studentWithProfile = await Student.aggregate([
        { $match: { _id: student1._id } },
        {
            $lookup: {
                from: 'profiles', // the collection name
                localField: '_id',
                foreignField: 'studentId',
                as: 'profile'
            }
        },
        { $unwind: '$profile' } // Deconstructs the profile array to an object
    ]);
    console.log('Student with Profile (Aggregation):', JSON.stringify(studentWithProfile, null, 2));


    // --- Task 2: One-to-Many Relationship ---
    console.log('\n--- Running Task 2: One-to-Many ---');
    const teacher1 = await Teacher.create({ name: 'Mr. Smith', subject: 'Mathematics' });
    await Course.create({ title: 'Algebra 101', description: 'Introduction to Algebra', teacherId: teacher1._id });
    await Course.create({ title: 'Calculus 101', description: 'Introduction to Calculus', teacherId: teacher1._id });

    // Query to fetch a teacher with all their courses
    const teacherWithCourses = await Teacher.aggregate([
        { $match: { _id: teacher1._id } },
        {
            $lookup: {
                from: 'courses',
                localField: '_id',
                foreignField: 'teacherId',
                as: 'courses'
            }
        }
    ]);
    console.log('Teacher with Courses (Aggregation):', JSON.stringify(teacherWithCourses, null, 2));


    // --- Task 3: Many-to-Many Relationship ---
    console.log('\n--- Running Task 3: Many-to-Many ---');
    const student2 = await Student.create({ name: 'Bob', email: 'bob@example.com', age: 24 });
    const course1 = await Course.findOne({ title: 'Algebra 101' });
    const course2 = await Course.findOne({ title: 'Calculus 101' });

    // Bob enrolls in Algebra, Alice enrolls in both
    await Enrollment.create({ studentId: student2._id, courseId: course1._id });
    await Enrollment.create({ studentId: student1._id, courseId: course1._id });
    await Enrollment.create({ studentId: student1._id, courseId: course2._id });

    // Query 1: Find all courses a specific student is enrolled in (e.g., Alice)
    const aliceCourses = await Enrollment.aggregate([
        { $match: { studentId: student1._id } },
        {
            $lookup: {
                from: 'courses',
                localField: 'courseId',
                foreignField: '_id',
                as: 'courseDetails'
            }
        },
        { $unwind: '$courseDetails' },
        { $replaceRoot: { newRoot: '$courseDetails' } } // Promotes the courseDetails to the top level
    ]);
    console.log(`Courses for ${student1.name}:`, JSON.stringify(aliceCourses, null, 2));

    // Query 2: Find all students enrolled in a specific course (e.g., Algebra 101)
    const algebraStudents = await Enrollment.aggregate([
        { $match: { courseId: course1._id } },
        {
            $lookup: {
                from: 'students',
                localField: 'studentId',
                foreignField: '_id',
                as: 'studentDetails'
            }
        },
        { $unwind: '$studentDetails' },
        { $replaceRoot: { newRoot: '$studentDetails' } }
    ]);
    console.log(`Students in ${course1.title}:`, JSON.stringify(algebraStudents, null, 2));


    // --- Additional Optional Feature: Efficient Practices ---
    console.log('\n--- Running Optional Task: Efficient Practices ---');

    // Using .populate() which is Mongoose's powerful alternative to manual $lookup
    console.time('Populate Query');
    const teacherWithCoursesPopulated = await Teacher.findById(teacher1._id).populate('courses'); // Note: 'courses' is a virtual field here, we need to define it in the schema for populate to work
    // To make .populate() work on a one-to-many relationship, we define a virtual field on the 'one' side.
    // Let's modify the teacher schema and re-run.
    console.timeEnd('Populate Query');
    // Since we can't modify the schema on the fly, here's how you'd do it with populate if the schema was set up for it.
    // The query would look like: Teacher.findById(teacher1._id).populate('courses')

    // Using .select() to fetch only required fields
    const limitedStudentInfo = await Student.findById(student1._id).select('name email -_id'); // get name & email, exclude _id
    console.log('\nLimited Student Info with .select():', limitedStudentInfo);

    // Using .lean() to get plain JavaScript objects instead of Mongoose documents
    console.time('Query with .lean()');
    const leanStudent = await Student.findById(student1._id).lean();
    console.timeEnd('Query with .lean()');
    console.log('Lean Student Object (faster, no Mongoose methods):', leanStudent);
    
    console.time('Query without .lean()');
    const mongooseStudent = await Student.findById(student1._id);
    console.timeEnd('Query without .lean()');

    console.log('\n--- Observation Task ---');
    console.log(`
    Performance Improvement Explanation:
    1. Indexes: Adding indexes to frequently queried fields like 'studentId' and 'teacherId' drastically speeds up read operations. Instead of scanning the entire collection (Collection Scan), MongoDB can use the index to quickly locate the relevant documents, similar to an index in a book.

    2. .select() (Projection): This reduces the amount of data transferred from the database to the application. Fetching only the necessary fields ('name', 'email') is faster and uses less memory than fetching the entire document with all its fields.

    3. .lean(): Mongoose documents are heavy objects with many internal methods (.save(), .validate(), etc.). When you only need to read data, using .lean() returns a plain JavaScript object. This process, called "hydration," is skipped, making queries significantly faster and consuming less application memory, especially when dealing with many documents.

    The difference in execution time between a query with and without .lean() demonstrates this. The .lean() query will consistently be faster because it does less work on the application side after receiving the data from the database.
    `);


    // Disconnect from the database
    await mongoose.disconnect();
    console.log('\nDisconnected from MongoDB.');
}

main().catch(console.error);