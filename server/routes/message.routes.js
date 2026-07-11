const express = require('express');
const router = express.Router();
const {
  sendMessage,
  getChatMessages,
  editMessage,
  deleteMessage,
  markMessageAsRead,
  searchMessages,
  togglePinMessage
} = require('../controllers/message.controller');
const { protect } = require('../middleware/auth.middleware');
const upload = require('../middleware/upload.middleware');

// All message routes require authentication
router.use(protect);

router.get('/search', searchMessages);
router.post('/:chatId', upload.single('file'), sendMessage);
router.get('/:chatId', getChatMessages);
router.put('/:messageId', editMessage);
router.delete('/:messageId', deleteMessage);
router.put('/:messageId/read', markMessageAsRead);
router.put('/:messageId/pin', togglePinMessage);

module.exports = router;
