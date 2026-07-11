const express = require('express');
const router = express.Router();
const {
  getMe,
  updateProfile,
  searchUsers,
  getUserById
} = require('../controllers/user.controller');
const { protect } = require('../middleware/auth.middleware');
const upload = require('../middleware/upload.middleware');

// All user routes require authentication
router.use(protect);

router.get('/me', getMe);
router.put('/profile', upload.single('avatar'), updateProfile);
router.get('/search', searchUsers);
router.get('/:userId', getUserById);

module.exports = router;
