const express = require('express');
const { auth, authorize } = require('../middleware/auth');
const Course = require('../models/Course');

const router = express.Router();

// @route   GET /api/courses
// @desc    Get all courses
// @access  Public
router.get('/', async (req, res) => {
  try {
    // .populate('instructor', 'username email') adds the instructor's username and email from the User collection
    const courses = await Course.find().populate('instructor', 'username email');
    res.json({
      success: true,
      count: courses.length,
      courses
    });
  } catch (error) {
    console.error('Get courses error:', error.message);
    res.status(500).json({ 
      success: false, 
      message: 'Server error fetching courses' 
    });
  }
});

// @route   GET /api/courses/my-courses
// @desc    Get courses created by the logged-in instructor
// @access  Private (Instructor)
router.get('/my-courses', auth, authorize('instructor'), async (req, res) => {
  try {
    // Find courses where the instructor field matches the logged-in user's ID
    const courses = await Course.find({ instructor: req.user._id });
    res.json({
      success: true,
      count: courses.length,
      courses
    });
  } catch (error) {
    console.error('Get my-courses error:', error.message);
    res.status(500).json({ 
      success: false, 
      message: 'Server error fetching your courses' 
    });
  }
});

// @route   POST /api/courses
// @desc    Create a new course
// @access  Private (Instructor)
router.post('/', auth, authorize('instructor'), async (req, res) => {
  try {
    // Create a new course object from the request body
    const newCourse = new Course({
      ...req.body,          // Spread operator to copy all properties from req.body
      instructor: req.user._id // Force the instructor to be the logged-in user
    });

    const savedCourse = await newCourse.save();
    // Populate the instructor details before sending the response
    await savedCourse.populate('instructor', 'username email');
    
    res.status(201).json({
      success: true,
      message: 'Course created successfully',
      course: savedCourse
    });

  } catch (error) {
    console.error('Create course error:', error.message);
    // Check for validation errors (e.g., required fields missing)
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(val => val.message);
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        errors: messages
      });
    }
    res.status(500).json({ 
      success: false, 
      message: 'Server error creating course' 
    });
  }
});

// @route   PUT /api/courses/:id
// @desc    Update a course
// @access  Private (Instructor, Owner only)
router.put('/:id', auth, authorize('instructor'), async (req, res) => {
  try {
    let course = await Course.findById(req.params.id);

    if (!course) {
      return res.status(404).json({ 
        success: false, 
        message: 'Course not found' 
      });
    }

    // Check if the logged-in user is the owner of the course
    if (course.instructor.toString() !== req.user._id.toString()) {
      // 403 Forbidden: User is authenticated but not authorized to update this resource
      return res.status(403).json({ 
        success: false, 
        message: 'Not authorized to update this course' 
      });
    }

    // Update the course. { new: true } returns the updated document
    course = await Course.findByIdAndUpdate(
      req.params.id, 
      req.body, 
      { new: true, runValidators: true } // runValidators ensures updated data follows the schema rules
    ).populate('instructor', 'username email');

    res.json({
      success: true,
      message: 'Course updated successfully',
      course
    });

  } catch (error) {
    console.error('Update course error:', error.message);
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(val => val.message);
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        errors: messages
      });
    } else if (error.name === 'CastError') {
      return res.status(400).json({ 
        success: false, 
        message: 'Invalid course ID format' 
      });
    }
    res.status(500).json({ 
      success: false, 
      message: 'Server error updating course' 
    });
  }
});

// @route   DELETE /api/courses/:id
// @desc    Delete a course
// @access  Private (Instructor, Owner only)
router.delete('/:id', auth, authorize('instructor'), async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);

    if (!course) {
      return res.status(404).json({ 
        success: false, 
        message: 'Course not found' 
      });
    }

    // Check ownership
    if (course.instructor.toString() !== req.user._id.toString()) {
      return res.status(403).json({ 
        success: false, 
        message: 'Not authorized to delete this course' 
      });
    }

    await Course.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: 'Course deleted successfully'
    });

  } catch (error) {
    console.error('Delete course error:', error.message);
    if (error.name === 'CastError') {
      return res.status(400).json({ 
        success: false, 
        message: 'Invalid course ID format' 
      });
    }
    res.status(500).json({ 
      success: false, 
      message: 'Server error deleting course' 
    });
  }
});

module.exports = router;