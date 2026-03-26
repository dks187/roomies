const express = require('express');
const router = express.Router();
const {
  getChoreAssignments, getChoreList, createChoreAssignment,
  updateChoreStatus, requestChoreSwap, getSwapRequests
} = require('../controllers/choreController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.get('/list', getChoreList);
router.get('/swaps', getSwapRequests);
router.get('/', getChoreAssignments);
router.post('/', createChoreAssignment);
router.put('/:id', updateChoreStatus);
router.post('/swap', requestChoreSwap);

module.exports = router;
