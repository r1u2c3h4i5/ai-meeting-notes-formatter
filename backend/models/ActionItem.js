const mongoose = require('mongoose');

const actionItemSchema = new mongoose.Schema({
  meetingId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Meeting',
    required: true
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  text: {
    type: String,
    required: true
  },
  assignee: {
    type: String,
    required: true
  },
  dueDate: {
    type: Date
  },
  status: {
    type: String,
    enum: ['pending', 'completed', 'overdue'],
    default: 'pending'
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high'],
    default: 'medium'
  },
  completedAt: Date
}, {
  timestamps: true
});

// Index for faster queries
actionItemSchema.index({ userId: 1, status: 1 });
actionItemSchema.index({ meetingId: 1 });

module.exports = mongoose.model('ActionItem', actionItemSchema);
