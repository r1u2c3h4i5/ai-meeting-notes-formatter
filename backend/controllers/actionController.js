const ActionItem = require('../models/ActionItem');

// @desc    Get all action items for user
// @route   GET /api/actions
// @access  Private
exports.getActionItems = async (req, res) => {
  try {
    const userId = req.user._id;
    const { status, assignee, page = 1, limit = 20 } = req.query;

    const query = { userId };
    if (status) query.status = status;
    if (assignee) query.assignee = new RegExp(assignee, 'i');

    // Update overdue items
    await ActionItem.updateMany(
      {
        userId,
        status: 'pending',
        dueDate: { $lt: new Date() }
      },
      { status: 'overdue' }
    );

    const actionItems = await ActionItem.find(query)
      .populate('meetingId', 'title type createdAt')
      .sort({ dueDate: 1, createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await ActionItem.countDocuments(query);

    // Get stats
    const stats = await ActionItem.aggregate([
      { $match: { userId: userId } },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    const statsObj = {
      pending: 0,
      completed: 0,
      overdue: 0
    };
    stats.forEach(s => {
      statsObj[s._id] = s.count;
    });

    res.json({
      success: true,
      data: {
        actionItems,
        stats: statsObj,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('GetActionItems error:', error);
    res.status(500).json({
      success: false,
      error: 'Error fetching action items'
    });
  }
};

// @desc    Get action items by meeting
// @route   GET /api/actions/meeting/:meetingId
// @access  Private
exports.getActionsByMeeting = async (req, res) => {
  try {
    const actionItems = await ActionItem.find({
      meetingId: req.params.meetingId,
      userId: req.user._id
    }).sort({ createdAt: 1 });

    res.json({
      success: true,
      data: actionItems
    });
  } catch (error) {
    console.error('GetActionsByMeeting error:', error);
    res.status(500).json({
      success: false,
      error: 'Error fetching action items'
    });
  }
};

// @desc    Update action item status
// @route   PATCH /api/actions/:id/status
// @access  Private
exports.updateStatus = async (req, res) => {
  try {
    const { status } = req.body;

    if (!['pending', 'completed', 'overdue'].includes(status)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid status. Must be pending, completed, or overdue'
      });
    }

    const actionItem = await ActionItem.findOne({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!actionItem) {
      return res.status(404).json({
        success: false,
        error: 'Action item not found'
      });
    }

    actionItem.status = status;
    if (status === 'completed') {
      actionItem.completedAt = new Date();
    } else {
      actionItem.completedAt = null;
    }

    await actionItem.save();

    res.json({
      success: true,
      data: actionItem
    });
  } catch (error) {
    console.error('UpdateStatus error:', error);
    res.status(500).json({
      success: false,
      error: 'Error updating action item'
    });
  }
};

// @desc    Update action item
// @route   PUT /api/actions/:id
// @access  Private
exports.updateActionItem = async (req, res) => {
  try {
    const { text, assignee, dueDate, priority } = req.body;

    const actionItem = await ActionItem.findOne({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!actionItem) {
      return res.status(404).json({
        success: false,
        error: 'Action item not found'
      });
    }

    if (text) actionItem.text = text;
    if (assignee) actionItem.assignee = assignee;
    if (dueDate) actionItem.dueDate = new Date(dueDate);
    if (priority) actionItem.priority = priority;

    await actionItem.save();

    res.json({
      success: true,
      data: actionItem
    });
  } catch (error) {
    console.error('UpdateActionItem error:', error);
    res.status(500).json({
      success: false,
      error: 'Error updating action item'
    });
  }
};

// @desc    Delete action item
// @route   DELETE /api/actions/:id
// @access  Private
exports.deleteActionItem = async (req, res) => {
  try {
    const actionItem = await ActionItem.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!actionItem) {
      return res.status(404).json({
        success: false,
        error: 'Action item not found'
      });
    }

    res.json({
      success: true,
      message: 'Action item deleted'
    });
  } catch (error) {
    console.error('DeleteActionItem error:', error);
    res.status(500).json({
      success: false,
      error: 'Error deleting action item'
    });
  }
};

// @desc    Get overdue action items
// @route   GET /api/actions/overdue
// @access  Private
exports.getOverdueItems = async (req, res) => {
  try {
    // Update overdue items first
    await ActionItem.updateMany(
      {
        userId: req.user._id,
        status: 'pending',
        dueDate: { $lt: new Date() }
      },
      { status: 'overdue' }
    );

    const overdueItems = await ActionItem.find({
      userId: req.user._id,
      status: 'overdue'
    })
      .populate('meetingId', 'title type')
      .sort({ dueDate: 1 });

    res.json({
      success: true,
      data: overdueItems
    });
  } catch (error) {
    console.error('GetOverdueItems error:', error);
    res.status(500).json({
      success: false,
      error: 'Error fetching overdue items'
    });
  }
};
