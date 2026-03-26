const express = require('express');
const router = express.Router();
const { getDocuments, createDocument, deleteDocument } = require('../controllers/documentController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.get('/', getDocuments);
router.post('/', createDocument);
router.delete('/:id', deleteDocument);

module.exports = router;
