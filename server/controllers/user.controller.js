const User = require('../models/User');
const ApiError = require('../utils/apiError');
const ApiResponse = require('../utils/apiResponse');
const asyncHandler = require('../utils/asyncHandler');
const { uploadToCloudinary } = require('../services/upload.service');

// @desc    Get current logged in user profile
// @route   GET /api/v1/users/me
// @access  Private
const getMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  res.status(200).json(
    new ApiResponse(200, { user }, 'User profile retrieved successfully')
  );
});

// @desc    Update user profile details
// @route   PUT /api/v1/users/profile
// @access  Private
const updateProfile = asyncHandler(async (req, res) => {
  const { username, status } = req.body;
  const userId = req.user._id;

  const updateFields = {};

  if (username) {
    const usernameExists = await User.findOne({ username, _id: { $ne: userId } });
    if (usernameExists) {
      throw new ApiError(400, 'Username is already taken');
    }
    updateFields.username = username.trim();
  }

  if (status !== undefined) {
    updateFields.status = status.trim();
  }

  if (req.file) {
    try {
      const uploadResult = await uploadToCloudinary(
        req.file.buffer,
        'chatsphere/avatars',
        req.file.mimetype
      );
      updateFields.avatar = uploadResult.secure_url;
    } catch (uploadError) {
      throw new ApiError(500, `Avatar upload failed: ${uploadError.message}`);
    }
  }

  const updatedUser = await User.findByIdAndUpdate(
    userId,
    { $set: updateFields },
    { new: true, runValidators: true }
  );

  if (!updatedUser) {
    throw new ApiError(404, 'User not found');
  }

  res.status(200).json(
    new ApiResponse(200, { user: updatedUser }, 'Profile updated successfully')
  );
});

// @desc    Search for users to start a chat with
// @route   GET /api/v1/users/search
// @access  Private
const searchUsers = asyncHandler(async (req, res) => {
  const { query } = req.query;

  if (!query) {
    throw new ApiError(400, 'Search query is required');
  }

  // Find users whose username or email matches query, excluding the current logged-in user
  const users = await User.find({
    _id: { $ne: req.user._id },
    $or: [
      { username: { $regex: query, $options: 'i' } },
      { email: { $regex: query, $options: 'i' } }
    ]
  }).select('username email avatar status isOnline lastSeen');

  res.status(200).json(
    new ApiResponse(200, { users }, 'Users search executed successfully')
  );
});

// @desc    Get user by ID
// @route   GET /api/v1/users/:userId
// @access  Private
const getUserById = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.userId).select('username email avatar status isOnline lastSeen');
  
  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  res.status(200).json(
    new ApiResponse(200, { user }, 'User retrieved successfully')
  );
});

module.exports = {
  getMe,
  updateProfile,
  searchUsers,
  getUserById
};
