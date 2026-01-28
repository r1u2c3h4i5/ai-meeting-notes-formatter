const express = require('express');
const router = express.Router();
const meetingController = require('../controllers/meetingController');
const { auth } = require('../middlewares/auth');

// Process notes (requires auth)
router.post('/process', auth, meetingController.processNotes);

// CRUD operations (requires auth)
router.get('/', auth, meetingController.getMeetings);
router.get('/:id', auth, meetingController.getMeeting);
router.delete('/:id', auth, meetingController.deleteMeeting);

// Favorite toggle
router.patch('/:id/favorite', auth, meetingController.toggleFavorite);

// Share link management
router.post('/:id/share', auth, meetingController.createShareLink);
router.delete('/:id/share', auth, meetingController.disableShareLink);

module.exports = router;
