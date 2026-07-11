const Message = require('../models/Message');
const Chat = require('../models/Chat');
const Notification = require('../models/Notification');
const ApiError = require('../utils/apiError');
const ApiResponse = require('../utils/apiResponse');
const asyncHandler = require('../utils/asyncHandler');
const { uploadToCloudinary } = require('../services/upload.service');

// @desc    Send a text message / file attachment
// @route   POST /api/v1/messages/:chatId
// @access  Private
const sendMessage = asyncHandler(async (req, res) => {
  const { chatId } = req.params;
  const { content, repliesTo } = req.body;

  if (!content && !req.file) {
    throw new ApiError(400, 'Message content or file attachment is required');
  }

  const chat = await Chat.findById(chatId);
  if (!chat || !chat.participants.some(id => id.toString() === req.user._id.toString())) {
    throw new ApiError(403, 'Chat room not found or access denied');
  }

  let fileData;
  if (req.file) {
    const uploadResult = await uploadToCloudinary(req.file.buffer, 'chatsphere/messages', req.file.mimetype);
    let fileType = 'PDF';
    if (req.file.mimetype.startsWith('image/')) fileType = 'IMAGE';
    else if (req.file.mimetype.startsWith('video/')) fileType = 'VIDEO';
    else if (req.file.mimetype.startsWith('audio/')) fileType = 'AUDIO';

    fileData = { url: uploadResult.secure_url, name: req.file.originalname, type: fileType };
  }

  const deliveries = chat.participants.map(id => ({
    user: id,
    status: id.toString() === req.user._id.toString() ? 'SEEN' : 'SENT',
    updatedAt: new Date()
  }));

  const message = await Message.create({
    chat: chatId,
    sender: req.user._id,
    content: content || '',
    file: fileData,
    repliesTo: repliesTo || null,
    deliveries
  });

  chat.latestMessage = message._id;
  await chat.save();

  // Offline notifications for other participants
  chat.participants
    .filter(id => id.toString() !== req.user._id.toString())
    .forEach(id => {
      Notification.create({ recipient: id, sender: req.user._id, chat: chatId, message: message._id })
        .catch(err => console.error('Notification creation failed:', err.message));
    });

  const fullMessage = await Message.findById(message._id)
    .populate('sender', 'username email avatar status isOnline')
    .populate({ path: 'repliesTo', select: 'content sender file', populate: { path: 'sender', select: 'username' } });

  if (global.io) global.io.to(chatId).emit('receive_message', fullMessage);

  res.status(201).json(new ApiResponse(201, { message: fullMessage }, 'Message sent successfully'));
});

// @desc    Fetch paginated chat messages using Cursor Pagination
// @route   GET /api/v1/messages/:chatId
// @access  Private
const getChatMessages = asyncHandler(async (req, res) => {
  const { chatId } = req.params;
  const limit = parseInt(req.query.limit, 10) || 30;
  const { cursor } = req.query;

  const chat = await Chat.findById(chatId);
  if (!chat || !chat.participants.some(id => id.toString() === req.user._id.toString())) {
    throw new ApiError(403, 'Chat room not found or access denied');
  }

  const query = { chat: chatId };
  if (cursor) query.createdAt = { $lt: new Date(cursor) };

  const messages = await Message.find(query)
    .sort({ createdAt: -1 })
    .limit(limit + 1)
    .populate('sender', 'username email avatar status isOnline')
    .populate({ path: 'repliesTo', select: 'content sender file', populate: { path: 'sender', select: 'username' } });

  let hasMore = false, nextCursor = null, responseMessages = [...messages];
  if (responseMessages.length > limit) {
    hasMore = true;
    responseMessages.pop();
    nextCursor = responseMessages[responseMessages.length - 1].createdAt;
  }

  res.status(200).json(new ApiResponse(200, { messages: responseMessages, hasMore, nextCursor }, 'Messages retrieved'));
});

// @desc    Edit a sent text message
// @route   PUT /api/v1/messages/:messageId
// @access  Private
const editMessage = asyncHandler(async (req, res) => {
  const { messageId } = req.params;
  const { content } = req.body;

  if (!content) throw new ApiError(400, 'Updated content is required');

  const message = await Message.findById(messageId);
  if (!message || message.sender.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'Message not found or unauthorized');
  }
  if (message.isDeleted) throw new ApiError(400, 'Cannot edit a deleted message');

  message.content = content;
  message.isEdited = true;
  await message.save();

  const updatedMessage = await Message.findById(messageId)
    .populate('sender', 'username email avatar status isOnline')
    .populate({ path: 'repliesTo', select: 'content sender file', populate: { path: 'sender', select: 'username' } });

  if (global.io) global.io.to(message.chat.toString()).emit('message_updated', updatedMessage);

  res.status(200).json(new ApiResponse(200, { message: updatedMessage }, 'Message edited successfully'));
});

// @desc    Soft delete a sent message
// @route   DELETE /api/v1/messages/:messageId
// @access  Private
const deleteMessage = asyncHandler(async (req, res) => {
  const { messageId } = req.params;

  const message = await Message.findById(messageId);
  if (!message || message.sender.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'Message not found or unauthorized');
  }

  message.isDeleted = true;
  message.content = 'This message was deleted';
  message.file = undefined;
  await message.save();

  if (global.io) global.io.to(message.chat.toString()).emit('message_deleted', { chatId: message.chat, messageId });

  res.status(200).json(new ApiResponse(200, { message }, 'Message deleted successfully'));
});

// @desc    Mark a message as seen
// @route   PUT /api/v1/messages/:messageId/read
// @access  Private
const markMessageAsRead = asyncHandler(async (req, res) => {
  const { messageId } = req.params;
  const userId = req.user._id.toString();

  const message = await Message.findById(messageId);
  if (!message) throw new ApiError(404, 'Message not found');

  const deliveryIndex = message.deliveries.findIndex(d => d.user.toString() === userId);
  if (deliveryIndex !== -1) {
    if (message.deliveries[deliveryIndex].status === 'SEEN') {
      return res.status(200).json(new ApiResponse(200, { message }, 'Already read'));
    }
    message.deliveries[deliveryIndex].status = 'SEEN';
    message.deliveries[deliveryIndex].updatedAt = new Date();
  } else {
    message.deliveries.push({ user: userId, status: 'SEEN', updatedAt: new Date() });
  }

  await message.save();
  await Notification.deleteMany({ recipient: userId, chat: message.chat });

  if (global.io) {
    global.io.to(message.chat.toString()).emit('message_status_update', {
      chatId: message.chat, messageId, userId, status: 'SEEN'
    });
  }

  res.status(200).json(new ApiResponse(200, { message }, 'Status updated to seen'));
});

// @desc    Search for messages within a specific conversation or across all chats
// @route   GET /api/v1/messages/search
// @access  Private
const searchMessages = asyncHandler(async (req, res) => {
  const { query, chatId } = req.query;
  if (!query) throw new ApiError(400, 'Search query is required');

  const filter = { content: { $regex: query, $options: 'i' }, isDeleted: false };

  if (chatId) {
    const chat = await Chat.findById(chatId);
    if (!chat || !chat.participants.some(id => id.toString() === req.user._id.toString())) {
      throw new ApiError(403, 'Chat room not found or access denied');
    }
    filter.chat = chatId;
  } else {
    const userChats = await Chat.find({ participants: req.user._id }).select('_id');
    filter.chat = { $in: userChats.map(c => c._id) };
  }

  const messages = await Message.find(filter)
    .sort({ createdAt: -1 })
    .populate('sender', 'username avatar')
    .populate('chat', 'groupName type');

  res.status(200).json(new ApiResponse(200, { messages }, 'Messages search executed'));
});

// @desc    Toggle pinning a message
// @route   PUT /api/v1/messages/:messageId/pin
// @access  Private
const togglePinMessage = asyncHandler(async (req, res) => {
  const { messageId } = req.params;

  const message = await Message.findById(messageId);
  if (!message) throw new ApiError(404, 'Message not found');

  const chat = await Chat.findById(message.chat);
  if (!chat || !chat.participants.some(id => id.toString() === req.user._id.toString())) {
    throw new ApiError(403, 'Access denied');
  }

  message.isPinned = !message.isPinned;
  await message.save();

  if (global.io) {
    global.io.to(message.chat.toString()).emit('message_pinned_toggle', {
      chatId: message.chat,
      messageId: message._id,
      isPinned: message.isPinned
    });
  }

  res.status(200).json(new ApiResponse(200, { message }, `Message successfully ${message.isPinned ? 'pinned' : 'unpinned'}`));
});

module.exports = {
  sendMessage,
  getChatMessages,
  editMessage,
  deleteMessage,
  markMessageAsRead,
  searchMessages,
  togglePinMessage
};
