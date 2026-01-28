const express = require('express');
const router = express.Router();

const authRoutes = require('./authRoutes');
const meetingRoutes = require('./meetingRoutes');
const actionRoutes = require('./actionRoutes');
const shareRoutes = require('./shareRoutes');

router.use('/auth', authRoutes);
router.use('/meetings', meetingRoutes);
router.use('/actions', actionRoutes);
router.use('/share', shareRoutes);

// Health check
router.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

module.exports = router;
