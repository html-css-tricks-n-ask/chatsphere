const Notification = require('../models/Notification');
const ApiError = require('../utils/apiError');
const ApiResponse = require('../utils/apiResponse');
const asyncHandler = require('../utils/asyncHandler');

// @desc    Get all unread notifications for logged-in user
// @route   GET /api/v1/notifications
// @access  Private
const getUserNotifications = asyncHandler(async (req, res) => {
  const notifications = await Notification.find({
    recipient: req.user._id,
    isRead: false
  })
    .populate('sender', 'username avatar')
    .populate('chat', 'type groupName groupAvatar')
    .populate('message', 'content file createdAt')
    .sort({ createdAt: -1 });

  res.status(200).json(
    new ApiResponse(200, { notifications }, 'Notifications retrieved successfully')
  );
});

// @desc    Mark a specific notification as read
// @route   PUT /api/v1/notifications/:notificationId/read
// @access  Private
const markNotificationAsRead = asyncHandler(async (req, res) => {
  const { notificationId } = req.params;

  const notification = await Notification.findById(notificationId);
  if (!notification) {
    throw new ApiError(404, 'Notification not found');
  }

  // Ensure notification belongs to the logged-in user
  if (notification.recipient.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'Unauthorized. You cannot mark other users\' notifications as read.');
  }

  notification.isRead = true;
  await notification.save();

  res.status(200).json(
    new ApiResponse(200, { notification }, 'Notification marked as read')
  );
});

// @desc    Mark all unread notifications of logged-in user as read
// @route   PUT /api/v1/notifications/read-all
// @access  Private
const markAllNotificationsAsRead = asyncHandler(async (req, res) => {
  await Notification.updateMany(
    { recipient: req.user._id, isRead: false },
    { $set: { isRead: true } }
  );

  res.status(200).json(
    new ApiResponse(200, null, 'All notifications marked as read')
  );
});

module.exports = {
  getUserNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead
};
