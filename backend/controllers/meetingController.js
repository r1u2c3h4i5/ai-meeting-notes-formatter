const Meeting = require('../models/Meeting');
const ActionItem = require('../models/ActionItem');
const User = require('../models/User');
const aiService = require('../services/aiService');
const formatService = require('../services/formatService');
const crypto = require('crypto');

// @desc    Process raw meeting notes
// @route   POST /api/meetings/process
// @access  Private
exports.processNotes = async (req, res) => {
  try {
    const { rawNotes, meetingType = 'general' } = req.body;
    const userId = req.user._id;

    // Validation
    if (!rawNotes || rawNotes.trim().length < 10) {
      return res.status(400).json({
        success: false,
        error: 'Please provide meeting notes (at least 10 characters)'
      });
    }

    // Check user's processing limit
    const user = await User.findById(userId);
    if (user.plan.type === 'free') {
      // Reset if needed
      if (new Date() > user.plan.resetDate) {
        user.plan.processingsLeft = 10;
        user.plan.resetDate = new Date(Date.now() + 24 * 60 * 60 * 1000);
      }

      if (user.plan.processingsLeft <= 0) {
        return res.status(403).json({
          success: false,
          error: 'Daily processing limit reached. Upgrade to Pro for unlimited processing.',
          resetDate: user.plan.resetDate
        });
      }
    }

    // Process with AI (Gemini or OpenAI based on config)
    const aiResult = await aiService.processNotes(rawNotes, meetingType);

    if (!aiResult.success) {
      return res.status(500).json({
        success: false,
        error: aiResult.error || 'Failed to process notes with AI'
      });
    }

    // Generate formatted outputs
    const formattedOutput = formatService.generateAllFormats(aiResult.data);

    // Create meeting record
    const meeting = new Meeting({
      userId,
      title: aiResult.data.title,
      type: meetingType,
      rawNotes,
      parsed: {
        attendees: aiResult.data.attendees || [],
        summary: aiResult.data.summary,
        updates: aiResult.data.updates || [],
        decisions: aiResult.data.decisions || [],
        discussionPoints: aiResult.data.discussionPoints || [],
        nextMeeting: aiResult.data.nextMeeting || {}
      },
      formattedOutput,
      tags: aiResult.data.tags || []
    });

    await meeting.save();

    // Create action items
    if (aiResult.data.actionItems && aiResult.data.actionItems.length > 0) {
      const actionItems = aiResult.data.actionItems.map(item => ({
        meetingId: meeting._id,
        userId,
        text: item.text,
        assignee: item.assignee || 'TBD',
        dueDate: item.dueDate ? new Date(item.dueDate) : null,
        priority: item.priority || 'medium',
        status: 'pending'
      }));

      await ActionItem.insertMany(actionItems);
    }

    // Decrement processing count for free users
    if (user.plan.type === 'free') {
      user.plan.processingsLeft -= 1;
      await user.save();
    }

    // Fetch created action items
    const savedActionItems = await ActionItem.find({ meetingId: meeting._id });

    res.status(201).json({
      success: true,
      data: {
        meeting: {
          id: meeting._id,
          title: meeting.title,
          type: meeting.type,
          parsed: meeting.parsed,
          formattedOutput: meeting.formattedOutput,
          tags: meeting.tags,
          createdAt: meeting.createdAt
        },
        actionItems: savedActionItems,
        processingsLeft: user.plan.type === 'free' ? user.plan.processingsLeft : 'unlimited'
      }
    });
  } catch (error) {
    console.error('ProcessNotes error:', error);
    res.status(500).json({
      success: false,
      error: 'Error processing meeting notes'
    });
  }
};

// @desc    Get all meetings for user
// @route   GET /api/meetings
// @access  Private
exports.getMeetings = async (req, res) => {
  try {
    const userId = req.user._id;
    const { page = 1, limit = 10, type, favorite } = req.query;

    const query = { userId };
    if (type) query.type = type;
    if (favorite === 'true') query.isFavorite = true;

    const meetings = await Meeting.find(query)
      .select('-rawNotes -formattedOutput.html')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await Meeting.countDocuments(query);

    res.json({
      success: true,
      data: {
        meetings,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('GetMeetings error:', error);
    res.status(500).json({
      success: false,
      error: 'Error fetching meetings'
    });
  }
};

// @desc    Get single meeting
// @route   GET /api/meetings/:id
// @access  Private
exports.getMeeting = async (req, res) => {
  try {
    const meeting = await Meeting.findOne({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!meeting) {
      return res.status(404).json({
        success: false,
        error: 'Meeting not found'
      });
    }

    const actionItems = await ActionItem.find({ meetingId: meeting._id });

    res.json({
      success: true,
      data: {
        meeting,
        actionItems
      }
    });
  } catch (error) {
    console.error('GetMeeting error:', error);
    res.status(500).json({
      success: false,
      error: 'Error fetching meeting'
    });
  }
};

// @desc    Delete meeting
// @route   DELETE /api/meetings/:id
// @access  Private
exports.deleteMeeting = async (req, res) => {
  try {
    const meeting = await Meeting.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!meeting) {
      return res.status(404).json({
        success: false,
        error: 'Meeting not found'
      });
    }

    // Delete associated action items
    await ActionItem.deleteMany({ meetingId: meeting._id });

    res.json({
      success: true,
      message: 'Meeting deleted successfully'
    });
  } catch (error) {
    console.error('DeleteMeeting error:', error);
    res.status(500).json({
      success: false,
      error: 'Error deleting meeting'
    });
  }
};

// @desc    Toggle meeting favorite
// @route   PATCH /api/meetings/:id/favorite
// @access  Private
exports.toggleFavorite = async (req, res) => {
  try {
    const meeting = await Meeting.findOne({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!meeting) {
      return res.status(404).json({
        success: false,
        error: 'Meeting not found'
      });
    }

    meeting.isFavorite = !meeting.isFavorite;
    await meeting.save();

    res.json({
      success: true,
      data: { isFavorite: meeting.isFavorite }
    });
  } catch (error) {
    console.error('ToggleFavorite error:', error);
    res.status(500).json({
      success: false,
      error: 'Error updating favorite status'
    });
  }
};

// @desc    Create share link for meeting
// @route   POST /api/meetings/:id/share
// @access  Private
exports.createShareLink = async (req, res) => {
  try {
    const { expiresInDays = 7 } = req.body;

    const meeting = await Meeting.findOne({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!meeting) {
      return res.status(404).json({
        success: false,
        error: 'Meeting not found'
      });
    }

    // Generate unique slug
    const slug = crypto.randomBytes(8).toString('hex');

    meeting.shareLink = {
      enabled: true,
      slug,
      expiresAt: new Date(Date.now() + expiresInDays * 24 * 60 * 60 * 1000)
    };

    await meeting.save();

    res.json({
      success: true,
      data: {
        shareUrl: `/share/${slug}`,
        expiresAt: meeting.shareLink.expiresAt
      }
    });
  } catch (error) {
    console.error('CreateShareLink error:', error);
    res.status(500).json({
      success: false,
      error: 'Error creating share link'
    });
  }
};

// @desc    Get shared meeting (public)
// @route   GET /api/share/:slug
// @access  Public
exports.getSharedMeeting = async (req, res) => {
  try {
    const meeting = await Meeting.findOne({
      'shareLink.slug': req.params.slug,
      'shareLink.enabled': true
    });

    if (!meeting) {
      return res.status(404).json({
        success: false,
        error: 'Shared meeting not found or link expired'
      });
    }

    // Check expiry
    if (meeting.shareLink.expiresAt < new Date()) {
      return res.status(410).json({
        success: false,
        error: 'Share link has expired'
      });
    }

    res.json({
      success: true,
      data: {
        title: meeting.title,
        type: meeting.type,
        parsed: meeting.parsed,
        formattedOutput: meeting.formattedOutput,
        createdAt: meeting.createdAt
      }
    });
  } catch (error) {
    console.error('GetSharedMeeting error:', error);
    res.status(500).json({
      success: false,
      error: 'Error fetching shared meeting'
    });
  }
};

// @desc    Disable share link
// @route   DELETE /api/meetings/:id/share
// @access  Private
exports.disableShareLink = async (req, res) => {
  try {
    const meeting = await Meeting.findOne({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!meeting) {
      return res.status(404).json({
        success: false,
        error: 'Meeting not found'
      });
    }

    meeting.shareLink.enabled = false;
    await meeting.save();

    res.json({
      success: true,
      message: 'Share link disabled'
    });
  } catch (error) {
    console.error('DisableShareLink error:', error);
    res.status(500).json({
      success: false,
      error: 'Error disabling share link'
    });
  }
};
