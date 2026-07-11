const express = require('express');
const router = express.Router();
const {
  getUserNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead
} = require('../controllers/notification.controller');
const { protect } = require('../middleware/auth.middleware');

// All notification routes require authentication
router.use(protect);

router.get('/', getUserNotifications);
router.put('/read-all', markAllNotificationsAsRead);
router.put('/:notificationId/read', markNotificationAsRead);

module.exports = router;
