const express = require('express');
const router = express.Router();
const ApiResponse = require('../utils/apiResponse');

// Health Check API
router.get('/health', (req, res) => {
  res.status(200).json(new ApiResponse(200, { uptime: process.uptime() }, 'Server is healthy'));
});

// Feature routers will be mounted here:
router.use('/auth', require('./auth.routes'));
router.use('/users', require('./user.routes'));
router.use('/chats', require('./chat.routes'));
router.use('/messages', require('./message.routes'));
router.use('/notifications', require('./notification.routes'));

module.exports = router;
