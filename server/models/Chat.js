const mongoose = require('mongoose');

const ChatSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ['DIRECT', 'GROUP'],
    required: true
  },
  participants: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  groupName: {
    type: String,
    trim: true,
    maxlength: [50, 'Group name cannot exceed 50 characters']
  },
  groupAvatar: {
    type: String,
    default: 'https://res.cloudinary.com/default-group-avatar.png'
  },
  groupAdmin: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  latestMessage: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Message'
  }
}, {
  timestamps: true
});

// Dynamic compound indexing to find direct chats quickly
ChatSchema.index({ type: 1, participants: 1 });

module.exports = mongoose.model('Chat', ChatSchema);
