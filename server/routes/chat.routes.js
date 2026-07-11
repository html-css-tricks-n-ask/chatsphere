const express = require('express');
const router = express.Router();
const {
  createDirectChat,
  getUserChats,
  getChatById,
  createGroupChat,
  updateGroupInfo,
  updateGroupParticipants
} = require('../controllers/chat.controller');
const { protect } = require('../middleware/auth.middleware');

// All chat routes require authentication
router.use(protect);

router.post('/', createDirectChat);
router.get('/', getUserChats);
router.post('/group', createGroupChat);
router.get('/:chatId', getChatById);
router.put('/:chatId/group', updateGroupInfo);
router.put('/:chatId/participants', updateGroupParticipants);

module.exports = router;
