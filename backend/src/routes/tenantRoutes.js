const express = require('express');
const router = express.Router();
const { getTenants, addTenant, removeTenant } = require('../controllers/tenantController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.use(protect);
router.use(authorize('landlord'));

router.get('/', getTenants);
router.post('/', addTenant);
router.delete('/:tenantId/room/:roomId', removeTenant);

module.exports = router;
