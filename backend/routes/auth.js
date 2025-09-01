const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User'); // Import the User model

const router = express.Router();

// @route   POST /api/auth/register
// @desc    Register a new user
// @access  Public
router.post('/register', async (req, res) => {
  try {
    const { username, email, password, role } = req.body;

    // 1. Check if user already exists
    const existingUser = await User.findOne({
      $or: [{ email }, { username }]
    });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'User already exists with this email or username'
      });
    }

    // 2. Create a new user instance
    // The password will be automatically hashed by the pre('save') middleware in the User model
    const newUser = new User({
      username,
      email,
      password, // This is the plain text password initially
      role: role || 'student' // Default to 'student' if no role provided
    });

    // 3. Save the user to the database
    const savedUser = await newUser.save();

    // 4. Create a JWT payload (don't include password)
    const payload = {
      user: {
        id: savedUser._id,
        role: savedUser.role
      }
    };

    // 5. Sign the token with our secret and set expiry
    jwt.sign(
      payload,
      process.env.JWT_SECRET,
      { expiresIn: '7d' }, // Token expires in 7 days
      (err, token) => {
        if (err) throw err;
        // 6. Send the token and basic user info back to the client
        res.status(201).json({
          success: true,
          message: 'User registered successfully',
          token, // JWT Token
          user: {
            id: savedUser._id,
            username: savedUser.username,
            email: savedUser.email,
            role: savedUser.role
          }
        });
      }
    );

  } catch (error) {
    console.error('Registration error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Server error during registration'
    });
  }
});

// @route   POST /api/auth/login
// @desc    Login a user and return a JWT token
// @access  Public
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // 1. Find user by email
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'Invalid credentials' // Vague message for security
      });
    }

    // 2. Check if password is correct using the method from the User model
    const isPasswordValid = await user.isCorrectPassword(password);
    if (!isPasswordValid) {
      return res.status(400).json({
        success: false,
        message: 'Invalid credentials' // Vague message for security
      });
    }

    // 3. Create JWT payload
    const payload = {
      user: {
        id: user._id,
        role: user.role
      }
    };

    // 4. Sign the token
    jwt.sign(
      payload,
      process.env.JWT_SECRET,
      { expiresIn: '7d' },
      (err, token) => {
        if (err) throw err;
        // 5. Send success response with token and user info
        res.json({
          success: true,
          message: 'Login successful',
          token,
          user: {
            id: user._id,
            username: user.username,
            email: user.email,
            role: user.role
          }
        });
      }
    );

  } catch (error) {
    console.error('Login error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Server error during login'
    });
  }
});

module.exports = router;