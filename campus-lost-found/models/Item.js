const mongoose = require('mongoose');

const itemSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Please provide item title'],
    trim: true,
    maxlength: 100
  },
  description: {
    type: String,
    required: [true, 'Please provide description'],
    maxlength: 1000
  },
  category: {
    type: String,
    required: [true, 'Please select a category'],
    enum: ['Electronics', 'Books', 'ID Cards', 'Clothing', 'Accessories', 'Bags', 'Keys', 'Others']
  },
  type: {
    type: String,
    required: true,
    enum: ['lost', 'found']
  },
  location: {
    type: String,
    required: [true, 'Please provide location'],
    trim: true
  },
  building: {
    type: String,
    trim: true,
    default: 'Main Campus'
  },
  dateReported: {
    type: Date,
    required: true,
    default: Date.now
  },
  status: {
    type: String,
    enum: ['open', 'claimed', 'resolved', 'closed'],
    default: 'open'
  },
  image: {
    type: String,
    default: null
  },
  reportedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  contactInfo: {
    type: String,
    trim: true
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Indexes for faster search
itemSchema.index({ title: 'text', description: 'text', location: 'text' });
itemSchema.index({ category: 1, type: 1, status: 1 });

module.exports = mongoose.model('Item', itemSchema);
