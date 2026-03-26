const express = require('express');
const router = express.Router();
const { getProfile, updateProfile, updatePassword, getRoommateCandidates } = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');

// All routes are protected
router.use(protect);

// GET /api/users/profile
router.get('/profile', getProfile);

// GET /api/users/roommates
router.get('/roommates', getRoommateCandidates);

// PUT /api/users/profile
router.put('/profile', updateProfile);

// PUT /api/users/password
router.put('/password', updatePassword);

module.exports = router;
