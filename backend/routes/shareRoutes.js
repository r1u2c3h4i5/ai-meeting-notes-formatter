const express = require('express');
const router = express.Router();
const meetingController = require('../controllers/meetingController');

// Public route - no auth required
router.get('/:slug', meetingController.getSharedMeeting);

module.exports = router;
