
const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');

const {
  getProfile,
  updateProfile,
} = require('../controllers/userController');

const router = express.Router();

// Every user profile route requires authentication.
router.use(authMiddleware);

router.get('/me', getProfile);
router.patch('/me', updateProfile);

module.exports = router;
