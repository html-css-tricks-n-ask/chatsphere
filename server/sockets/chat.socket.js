const Message = require('../models/Message');
const Notification = require('../models/Notification');

const registerChatHandlers = (io, socket) => {
  const userId = socket.user._id.toString();

  // 1. Handle typing indicators
  socket.on('typing', ({ chatId, isTyping }) => {
    if (!chatId) return;

    // Broadcast to everyone else in the chat room
    socket.to(chatId).emit('user_typing', {
      chatId,
      userId,
      isTyping
    });
  });

  // 2. Handle read receipts
  socket.on('mark_read', async ({ chatId, messageId }) => {
    if (!chatId || !messageId) return;

    try {
      const message = await Message.findById(messageId);
      if (!message) return;

      // Find delivery entry for user
      const deliveryIndex = message.deliveries.findIndex(
        (d) => d.user.toString() === userId
      );

      if (deliveryIndex !== -1) {
        if (message.deliveries[deliveryIndex].status === 'SEEN') return; // Already read
        message.deliveries[deliveryIndex].status = 'SEEN';
        message.deliveries[deliveryIndex].updatedAt = new Date();
      } else {
        message.deliveries.push({
          user: userId,
          status: 'SEEN',
          updatedAt: new Date()
        });
      }

      await message.save();

      // Clear notifications for this chat and recipient
      await Notification.deleteMany({
        recipient: userId,
        chat: chatId
      });

      // Broadcast status update in the chat room
      io.to(chatId).emit('message_status_update', {
        chatId,
        messageId,
        userId,
        status: 'SEEN'
      });
    } catch (err) {
      console.error('Socket error in mark_read handler:', err.message);
    }
  });

  // 3. Handle delivery confirmation
  socket.on('message_delivered', async ({ chatId, messageId }) => {
    if (!chatId || !messageId) return;

    try {
      const message = await Message.findById(messageId);
      if (!message) return;

      const deliveryIndex = message.deliveries.findIndex(
        (d) => d.user.toString() === userId
      );

      if (deliveryIndex !== -1) {
        // If status is already SEEN or DELIVERED, ignore
        if (['DELIVERED', 'SEEN'].includes(message.deliveries[deliveryIndex].status)) return;
        message.deliveries[deliveryIndex].status = 'DELIVERED';
        message.deliveries[deliveryIndex].updatedAt = new Date();
      } else {
        message.deliveries.push({
          user: userId,
          status: 'DELIVERED',
          updatedAt: new Date()
        });
      }

      await message.save();

      io.to(chatId).emit('message_status_update', {
        chatId,
        messageId,
        userId,
        status: 'DELIVERED'
      });
    } catch (err) {
      console.error('Socket error in message_delivered handler:', err.message);
    }
  });
};

module.exports = registerChatHandlers;
