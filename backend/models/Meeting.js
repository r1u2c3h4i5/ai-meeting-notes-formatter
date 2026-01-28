const mongoose = require('mongoose');

const meetingSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  title: {
    type: String,
    required: true
  },
  type: {
    type: String,
    enum: ['standup', 'planning', '1on1', 'client', 'brainstorm', 'retrospective', 'general'],
    default: 'general'
  },
  rawNotes: {
    type: String,
    required: true
  },
  parsed: {
    attendees: [String],
    summary: String,
    updates: [{
      person: String,
      items: [{
        text: String,
        status: {
          type: String,
          enum: ['completed', 'in-progress', 'blocked', 'pending']
        }
      }]
    }],
    decisions: [String],
    discussionPoints: [String],
    nextMeeting: {
      title: String,
      dateTime: Date
    }
  },
  formattedOutput: {
    markdown: String,
    html: String,
    plain: String
  },
  shareLink: {
    enabled: {
      type: Boolean,
      default: false
    },
    slug: {
      type: String,
      unique: true,
      sparse: true
    },
    expiresAt: Date
  },
  tags: [String],
  isFavorite: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// Index for faster queries
meetingSchema.index({ userId: 1, createdAt: -1 });

module.exports = mongoose.model('Meeting', meetingSchema);
