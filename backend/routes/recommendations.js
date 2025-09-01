const express = require('express');
const { auth, authorize } = require('../middleware/auth');
const Course = require('../models/Course');
const { getCourseRecommendations } = require('../utils/openaiRecommendation');

const router = express.Router();

// @route   POST /api/recommendations
// @desc    Get course recommendations based on a user's prompt using ChatGPT
// @access  Private (Student)
router.post('/', auth, authorize('student'), async (req, res) => {
  try {
    const { prompt } = req.body;
    console.log('Received recommendation request with prompt:', prompt); // Debugging

    if (!prompt || prompt.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Prompt is required'
      });
    }

    // 1. Fetch all available courses from the database
    const allCourses = await Course.find().populate('instructor', 'username email');

    if (allCourses.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'No courses available for recommendations'
      });
    }

    // 2. Get recommended course IDs from ChatGPT
    const recommendedCourseIds = await getCourseRecommendations(prompt, allCourses);
    console.log('Recommended Course IDs:', recommendedCourseIds); // For debugging

    // 3. Filter the full course objects based on the recommended IDs
    // Use a Map for O(1) lookups when filtering
    const recommendedIdSet = new Set(recommendedCourseIds);
    const recommendedCourses = allCourses.filter(course => 
      recommendedIdSet.has(course._id.toString())
    );

    // 4. If ChatGPT returned no IDs, we can optionally provide a fallback,
    // like returning all courses or popular courses. Here, we just return the empty array.
    // recommendedCourses = recommendedCourses.length > 0 ? recommendedCourses : allCourses.slice(0, 3); // Fallback example

    res.json({
      success: true,
      message: 'Recommendations generated successfully',
      originalPrompt: prompt,
      recommendedCourses: recommendedCourses,
      // Also send the count of recommended courses
      count: recommendedCourses.length
    });

  } catch (error) {
    console.error('Recommendation route error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Server error generating recommendations'
    });
  }
});

module.exports = router;