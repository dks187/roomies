const express = require('express');
const router = express.Router();
const { getSavedRooms, saveRoom, unsaveRoom } = require('../controllers/savedRoomController');
const { protect } = require('../middleware/authMiddleware');

// All routes are protected
router.use(protect);

// GET /api/saved-rooms
router.get('/', getSavedRooms);

// POST /api/saved-rooms
router.post('/', saveRoom);

// DELETE /api/saved-rooms/:roomId
router.delete('/:roomId', unsaveRoom);

module.exports = router;
