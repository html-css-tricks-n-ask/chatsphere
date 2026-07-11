const Chat = require('../models/Chat');
const User = require('../models/User');
const ApiError = require('../utils/apiError');
const ApiResponse = require('../utils/apiResponse');
const asyncHandler = require('../utils/asyncHandler');

// @desc    Create or access a 1-to-1 direct chat
// @route   POST /api/v1/chats
// @access  Private
const createDirectChat = asyncHandler(async (req, res) => {
  const { recipientId } = req.body;

  if (!recipientId) {
    throw new ApiError(400, 'Recipient User ID is required');
  }

  if (recipientId === req.user._id.toString()) {
    throw new ApiError(400, 'You cannot start a chat with yourself');
  }

  // Verify recipient exists
  const recipient = await User.findById(recipientId);
  if (!recipient) {
    throw new ApiError(404, 'Recipient user not found');
  }

  // Check if a direct chat between the two users already exists
  let chat = await Chat.findOne({
    type: 'DIRECT',
    participants: { $all: [req.user._id, recipientId] }
  })
    .populate('participants', 'username email avatar status isOnline lastSeen')
    .populate('latestMessage');

  // If chat exists, return it
  if (chat) {
    return res.status(200).json(
      new ApiResponse(200, { chat }, 'Accessed existing direct chat')
    );
  }

  // Create new direct chat
  const newChat = await Chat.create({
    type: 'DIRECT',
    participants: [req.user._id, recipientId]
  });

  const fullChat = await Chat.findById(newChat._id)
    .populate('participants', 'username email avatar status isOnline lastSeen');

  res.status(212).json(
    new ApiResponse(201, { chat: fullChat }, 'Direct chat initialized successfully')
  );
});

// @desc    Get all active chats for logged-in user
// @route   GET /api/v1/chats
// @access  Private
const getUserChats = asyncHandler(async (req, res) => {
  const chats = await Chat.find({
    participants: { $elemMatch: { $eq: req.user._id } }
  })
    .populate('participants', 'username email avatar status isOnline lastSeen')
    .populate('groupAdmin', 'username email avatar status')
    .populate({
      path: 'latestMessage',
      populate: {
        path: 'sender',
        select: 'username avatar'
      }
    })
    .sort({ updatedAt: -1 });

  res.status(200).json(
    new ApiResponse(200, { chats }, 'User chats list retrieved successfully')
  );
});

// @desc    Get detailed metadata of a specific chat space
// @route   GET /api/v1/chats/:chatId
// @access  Private
const getChatById = asyncHandler(async (req, res) => {
  const { chatId } = req.params;

  const chat = await Chat.findById(chatId)
    .populate('participants', 'username email avatar status isOnline lastSeen')
    .populate('groupAdmin', 'username email avatar status')
    .populate('latestMessage');

  if (!chat) {
    throw new ApiError(404, 'Chat room not found');
  }

  // Ensure requesting user is a participant of the chat room
  const isParticipant = chat.participants.some(
    (participant) => participant._id.toString() === req.user._id.toString()
  );

  if (!isParticipant) {
    throw new ApiError(403, 'Unauthorized. You are not a member of this chat space.');
  }

  res.status(200).json(
    new ApiResponse(200, { chat }, 'Chat details retrieved successfully')
  );
});

// @desc    Create a new group chat room
// @route   POST /api/v1/chats/group
// @access  Private
const createGroupChat = asyncHandler(async (req, res) => {
  const { groupName, participants } = req.body;

  if (!groupName || !participants) {
    throw new ApiError(400, 'Group name and participants list are required');
  }

  const parsedParticipants = typeof participants === 'string' ? JSON.parse(participants) : participants;

  if (!Array.isArray(parsedParticipants) || parsedParticipants.length < 2) {
    throw new ApiError(400, 'A group chat requires at least 2 other participants');
  }

  const uniqueParticipants = Array.from(new Set([...parsedParticipants, req.user._id.toString()]));

  const usersExist = await User.countDocuments({ _id: { $in: uniqueParticipants } });
  if (usersExist !== uniqueParticipants.length) {
    throw new ApiError(404, 'One or more participant users do not exist');
  }

  const groupChat = await Chat.create({
    type: 'GROUP',
    groupName: groupName.trim(),
    participants: uniqueParticipants,
    groupAdmin: req.user._id
  });

  const fullGroupChat = await Chat.findById(groupChat._id)
    .populate('participants', 'username email avatar status isOnline lastSeen')
    .populate('groupAdmin', 'username email avatar status');

  res.status(201).json(
    new ApiResponse(201, { chat: fullGroupChat }, 'Group chat created successfully')
  );
});

// @desc    Update group chat details (name, avatar)
// @route   PUT /api/v1/chats/:chatId/group
// @access  Private
const updateGroupInfo = asyncHandler(async (req, res) => {
  const { chatId } = req.params;
  const { groupName, groupAvatar } = req.body;

  const chat = await Chat.findById(chatId);
  if (!chat) {
    throw new ApiError(404, 'Chat room not found');
  }

  if (chat.type !== 'GROUP') {
    throw new ApiError(400, 'Cannot edit group info for a direct 1-to-1 chat');
  }

  if (chat.groupAdmin.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'Unauthorized. Only the group administrator can update group details.');
  }

  const updateFields = {};
  if (groupName) updateFields.groupName = groupName.trim();
  if (groupAvatar) updateFields.groupAvatar = groupAvatar;

  const updatedChat = await Chat.findByIdAndUpdate(
    chatId,
    { $set: updateFields },
    { new: true, runValidators: true }
  )
    .populate('participants', 'username email avatar status isOnline lastSeen')
    .populate('groupAdmin', 'username email avatar status');

  res.status(200).json(
    new ApiResponse(200, { chat: updatedChat }, 'Group details updated successfully')
  );
});

// @desc    Add or remove participants from a group chat
// @route   PUT /api/v1/chats/:chatId/participants
// @access  Private
const updateGroupParticipants = asyncHandler(async (req, res) => {
  const { chatId } = req.params;
  const { action, userIds } = req.body;

  if (!action || !userIds || !Array.isArray(userIds) || userIds.length === 0) {
    throw new ApiError(400, 'Action (ADD|REMOVE) and userIds list are required');
  }

  const chat = await Chat.findById(chatId);
  if (!chat) {
    throw new ApiError(404, 'Chat room not found');
  }

  if (chat.type !== 'GROUP') {
    throw new ApiError(400, 'Cannot manage participants for a direct 1-to-1 chat');
  }

  if (chat.groupAdmin.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'Unauthorized. Only the group administrator can manage participants.');
  }

  const participantSet = new Set(chat.participants.map(p => p.toString()));

  if (action === 'ADD') {
    const usersExist = await User.countDocuments({ _id: { $in: userIds } });
    if (usersExist !== userIds.length) {
      throw new ApiError(404, 'One or more users being added do not exist');
    }

    userIds.forEach(id => participantSet.add(id.toString()));
  } else if (action === 'REMOVE') {
    userIds.forEach(id => {
      if (id.toString() === chat.groupAdmin.toString()) {
        throw new ApiError(400, 'Cannot remove the group administrator');
      }
      participantSet.delete(id.toString());
    });

    if (participantSet.size < 3) {
      throw new ApiError(400, 'A group chat must have at least 3 participants');
    }
  } else {
    throw new ApiError(400, 'Invalid action. Must be ADD or REMOVE');
  }

  chat.participants = Array.from(participantSet);
  await chat.save();

  const updatedChat = await Chat.findById(chatId)
    .populate('participants', 'username email avatar status isOnline lastSeen')
    .populate('groupAdmin', 'username email avatar status');

  res.status(200).json(
    new ApiResponse(200, { chat: updatedChat }, 'Group participants updated successfully')
  );
});

module.exports = {
  createDirectChat,
  getUserChats,
  getChatById,
  createGroupChat,
  updateGroupInfo,
  updateGroupParticipants
};
