const jwt = require('jsonwebtoken');
const User = require('../models/User'); // Import User model to potentially fetch user details

// Middleware to verify JWT token and protect routes
const auth = async (req, res, next) => {
  try {
    // 1. Get token from header
    // Standard format: Header Key: 'x-auth-token' OR 'Authorization': 'Bearer <token>'
    const token = req.header('x-auth-token');

    // 2. Check if token doesn't exist
    if (!token) {
      return res.status(401).json({ 
        success: false, 
        message: 'No token, authorization denied' 
      });
    }

    // 3. Verify the token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // 4. Find the user by ID from the decoded token payload
    // We don't need the password, so use .select('-password')
    const user = await User.findById(decoded.user.id).select('-password');
    
    if (!user) {
      return res.status(401).json({ 
        success: false, 
        message: 'Token is not valid - user not found' 
      });
    }

    // 5. Attach the user object (without password) to the request object
    req.user = user;
    
    // 6. Proceed to the next middleware or route handler
    next();

  } catch (error) {
    console.error('Auth middleware error:', error.message);
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ 
        success: false, 
        message: 'Token is not valid' 
      });
    }
    res.status(500).json({ 
      success: false, 
      message: 'Server error in authentication' 
    });
  }
};

// Optional: Middleware to authorize based on role
// This is a higher-order function that returns middleware
const authorize = (...roles) => {
  return (req, res, next) => {
    // Check if the user's role is included in the allowed roles passed to this function
    if (!roles.includes(req.user.role)) {
      // User's role is not authorized
      return res.status(403).json({ 
        success: false, 
        message: `User role '${req.user.role}' is not authorized to access this resource` 
      });
    }
    next();
  };
};

module.exports = { auth, authorize };