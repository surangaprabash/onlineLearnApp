const express = require('express');
const { auth, authorize } = require('../middleware/auth');
const Enrollment = require('../models/Enrollment');
const Course = require('../models/Course');

const router = express.Router();

// @route   POST /api/enroll/:courseId
// @desc    Enroll the logged-in student in a course
// @access  Private (Student)
router.post('/:courseId', auth, authorize('student'), async (req, res) => {
  try {
    const courseId = req.params.courseId;
    const studentId = req.user._id;

    // 1. Check if the course exists
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found'
      });
    }

    // 2. Check if the student is already enrolled
    const existingEnrollment = await Enrollment.findOne({
      student: studentId,
      course: courseId
    });

    if (existingEnrollment) {
      return res.status(400).json({
        success: false,
        message: 'You are already enrolled in this course'
      });
    }

    // 3. Create the new enrollment
    const newEnrollment = new Enrollment({
      student: studentId,
      course: courseId
    });

    const savedEnrollment = await newEnrollment.save();

    // 4. Increment the enrollment count on the Course document
    // Using atomic operation $inc to avoid race conditions
    await Course.findByIdAndUpdate(courseId, { $inc: { enrollmentCount: 1 } });

    // 5. Populate the course details for the response
    await savedEnrollment.populate('course');
    await savedEnrollment.populate('student', 'username email');

    res.status(201).json({
      success: true,
      message: 'Successfully enrolled in the course',
      enrollment: savedEnrollment
    });

  } catch (error) {
    console.error('Enrollment error:', error.message);
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'Invalid course ID format'
      });
    } else if (error.code === 11000) { // Duplicate key error (from our unique index)
      return res.status(400).json({
        success: false,
        message: 'Already enrolled in this course'
      });
    }
    res.status(500).json({
      success: false,
      message: 'Server error during enrollment'
    });
  }
});

// @route   GET /api/enroll/my-courses
// @desc    Get all courses the logged-in student is enrolled in
// @access  Private (Student)
router.get('/my-courses', auth, authorize('student'), async (req, res) => {
  try {
    const studentId = req.user._id;

    // Find all enrollments for the student and populate the course details (and its instructor)
    const enrollments = await Enrollment.find({ student: studentId })
      .populate({
        path: 'course',
        populate: { path: 'instructor', select: 'username email' } // Nested populate
      });

    // Extract just the course objects from the enrollments for the response
    const enrolledCourses = enrollments.map(enrollment => enrollment.course);

    res.json({
      success: true,
      count: enrolledCourses.length,
      courses: enrolledCourses
    });

  } catch (error) {
    console.error('Get my enrollments error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Server error fetching your enrolled courses'
    });
  }
});

// @route   GET /api/enroll/course/:courseId/students
// @desc    Get all students enrolled in a specific course
// @access  Private (Instructor, Owner of the course only)
router.get('/course/:courseId/students', auth, authorize('instructor'), async (req, res) => {
  try {
    const courseId = req.params.courseId;

    // 1. Check if the course exists and get its instructor
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found'
      });
    }

    // 2. Check if the logged-in instructor is the owner of the course
    if (course.instructor.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view enrollments for this course'
      });
    }

    // 3. Find all enrollments for this course and populate student details
    const enrollments = await Enrollment.find({ course: courseId })
      .populate('student', 'username email enrolledAt') // Select specific student fields
      .select('-course'); // Exclude the course field from the result

    res.json({
      success: true,
      count: enrollments.length,
      enrollments // This will be an array of objects with student info and enrolledAt
    });

  } catch (error) {
    console.error('Get course students error:', error.message);
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'Invalid course ID format'
      });
    }
    res.status(500).json({
      success: false,
      message: 'Server error fetching student list'
    });
  }
});

module.exports = router;