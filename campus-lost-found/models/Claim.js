const mongoose = require('mongoose');

const claimSchema = new mongoose.Schema({
  item: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Item',
    required: true
  },
  claimedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  message: {
    type: String,
    required: [true, 'Please provide a claim message'],
    maxlength: 500
  },
  proofDescription: {
    type: String,
    maxlength: 500
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending'
  },
  reviewedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  reviewNote: {
    type: String,
    maxlength: 300
  },
  reviewedAt: {
    type: Date
  }
}, {
  timestamps: true
});

// Prevent duplicate pending claims by same user on same item
claimSchema.index({ item: 1, claimedBy: 1, status: 1 });

module.exports = mongoose.model('Claim', claimSchema);
