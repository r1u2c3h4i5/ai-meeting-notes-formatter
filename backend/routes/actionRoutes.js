const express = require('express');
const router = express.Router();
const actionController = require('../controllers/actionController');
const { auth } = require('../middlewares/auth');

// All routes require authentication
router.use(auth);

router.get('/', actionController.getActionItems);
router.get('/overdue', actionController.getOverdueItems);
router.get('/meeting/:meetingId', actionController.getActionsByMeeting);
router.patch('/:id/status', actionController.updateStatus);
router.put('/:id', actionController.updateActionItem);
router.delete('/:id', actionController.deleteActionItem);

module.exports = router;
