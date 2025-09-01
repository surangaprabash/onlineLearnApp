require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const authRoutes = require('./routes/auth');
const { auth } = require('./middleware/auth'); // Import the auth middleware
const courseRoutes = require('./routes/courses'); //import course route
const enrollmentRoutes = require('./routes/enrollments'); //import the enrollment routes
const recommendationRoutes = require('./routes/recommendations'); //gpt api route

const app = express();

// Middleware
app.use(cors());
app.use(express.json()); // Allows us to parse JSON bodies

// Routes
app.use('/api/auth', authRoutes); // All routes in auth.js will be prefixed with /api/auth
app.use('/api/courses', courseRoutes); //course route
app.use('/api/enroll', enrollmentRoutes); //enroll route
app.use('/api/recommendations', recommendationRoutes); //reccomend by ai route


// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log('MongoDB connected successfully'))
.catch(err => console.error('MongoDB connection error:', err));

// Basic route for testing
app.get('/', (req, res) => {
  res.send('Hello World from Online Learning App Backend!');
});


// Protected Route Test <- New code block
app.get('/api/auth/me', auth, async (req, res) => {
  try {
    res.json({
      success: true,
      user: req.user
    });
  } catch (error) {
    console.error('Get user error:', error.message);
    res.status(500).json({ 
      success: false, 
      message: 'Server error' 
    });
  }
});


// Define a port
const PORT = process.env.PORT || 5000;

// Start the server
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});