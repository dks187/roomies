const express = require('express');
const router = express.Router();
const {
  getRequests,
  getRequestById,
  createRequest,
  updateRequest
} = require('../controllers/maintenanceController');
const { protect } = require('../middleware/authMiddleware');

// All routes are protected
router.use(protect);

// GET /api/maintenance
router.get('/', getRequests);

// GET /api/maintenance/:id
router.get('/:id', getRequestById);

// POST /api/maintenance
router.post('/', createRequest);

// PUT /api/maintenance/:id
router.put('/:id', updateRequest);

module.exports = router;
