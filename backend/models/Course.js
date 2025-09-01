const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  instructor: {
    type: mongoose.Schema.Types.ObjectId, // This will store the User _id of the instructor
    ref: 'User', // This links to the User model
    required: true
  },
  category: {
    type: String,
    required: true,
    trim: true
  },
  enrollmentCount: {
    type: Number,
    default: 0
  },
  // You can add more fields like price, duration, lessons, etc. later
  // content: [{
  //   lessonTitle: String,
  //   lessonContent: String,
  //   videoUrl: String
  // }]
}, {
  timestamps: true // Adds createdAt and updatedAt
});

// Virtual for getting enrollments for this course
courseSchema.virtual('enrollments', {
  ref: 'Enrollment',
  localField: '_id',
  foreignField: 'course'
});

// Ensure virtual fields are serialized when converting document to JSON
courseSchema.set('toJSON', { virtuals: true });

module.exports = mongoose.model('Course', courseSchema);