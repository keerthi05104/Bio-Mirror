const express = require('express');
const router = express.Router();
const aiController = require('../controllers/aiController');
const { authenticateToken } = require('../middleware/authMiddleware');

router.use(authenticateToken);

router.post('/analyze', aiController.analyze);
router.get('/analyses', aiController.getAnalyses);
router.post('/chat', aiController.chat);
router.get('/chat', aiController.getChatHistory);

module.exports = router;
