const express = require('express');
const router = express.Router();
const {
  getAllRooms,
  getRoomById,
  createRoom,
  updateRoom,
  deleteRoom,
  getMyListings
} = require('../controllers/roomController');
const { protect, authorize } = require('../middleware/authMiddleware');

// Public routes
router.get('/', getAllRooms);

// Owner's listings (must come before /:id to avoid route conflict)
router.get('/owner/my-listings', protect, authorize('owner'), getMyListings);

// Public: single room
router.get('/:id', getRoomById);

// Protected routes (owner only)
router.post('/', protect, authorize('owner'), createRoom);
router.put('/:id', protect, authorize('owner'), updateRoom);
router.delete('/:id', protect, authorize('owner'), deleteRoom);

module.exports = router;
