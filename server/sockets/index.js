const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const registerChatHandlers = require('./chat.socket');

// Global map to track online users (userId -> socketId)
global.onlineUsers = new Map();

const initSockets = (server) => {
  const io = new Server(server, {
    cors: {
      origin: function (origin, callback) {
        if (!origin) return callback(null, true);
        if (/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) {
          return callback(null, true);
        }
        if (/^https:\/\/.*\.vercel\.app$/.test(origin)) {
          return callback(null, true);
        }
        if (process.env.CORS_ORIGIN && process.env.CORS_ORIGIN === origin) {
          return callback(null, true);
        }
        callback(new Error('Not allowed by CORS'));
      },
      credentials: true
    },
    pingTimeout: 60000
  });

  // Authentication middleware for Socket.IO
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token || socket.handshake.headers['authorization'];
      
      if (!token) {
        return next(new Error('Authentication error: Token missing'));
      }

      // Check if token starts with Bearer
      const tokenStr = token.startsWith('Bearer ') ? token.split(' ')[1] : token;
      
      const decoded = jwt.verify(tokenStr, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id).select('-password');

      if (!user) {
        return next(new Error('Authentication error: User not found'));
      }

      socket.user = user;
      next();
    } catch (err) {
      return next(new Error('Authentication error: Invalid token'));
    }
  });

  io.on('connection', (socket) => {
    const userId = socket.user._id.toString();

    // Prevent duplicate active connections for the same user account
    if (global.onlineUsers.has(userId)) {
      const oldSocketId = global.onlineUsers.get(userId);
      const oldSocket = io.sockets.sockets.get(oldSocketId);
      if (oldSocket) {
        oldSocket.disconnect(true);
      }
    }
    
    global.onlineUsers.set(userId, socket.id);
    
    // Broadcast user online status
    io.emit('user_status_change', {
      userId,
      isOnline: true
    });

    console.log(`User connected: ${socket.user.username} (Socket: ${socket.id})`);

    // Register real-time messaging event handlers
    registerChatHandlers(io, socket);

    // Handle joining chat room channels
    socket.on('join_chat', (chatId) => {
      socket.join(chatId);
      console.log(`Socket ${socket.id} joined room: ${chatId}`);
    });

    // Handle leaving chat room channels
    socket.on('leave_chat', (chatId) => {
      socket.leave(chatId);
      console.log(`Socket ${socket.id} left room: ${chatId}`);
    });

    // Handle disconnect
    socket.on('disconnect', () => {
      global.onlineUsers.delete(userId);
      // Broadcast user offline status
      io.emit('user_status_change', {
        userId,
        isOnline: false,
        lastSeen: new Date()
      });
      console.log(`User disconnected: ${socket.user.username} (Socket: ${socket.id})`);
    });
  });

  // Attach io instance to global so controllers/services can send socket events
  global.io = io;

  return io;
};

module.exports = { initSockets };
