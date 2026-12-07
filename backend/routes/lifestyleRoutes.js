const express = require('express');
const router = express.Router();
const lifestyleController = require('../controllers/lifestyleController');
const { authenticateToken } = require('../middleware/authMiddleware');

router.use(authenticateToken);

router.post('/', lifestyleController.createRecord);
router.get('/', lifestyleController.getRecords);
router.get('/today', lifestyleController.getTodaySummary);
router.put('/:id', lifestyleController.updateRecord);
router.delete('/:id', lifestyleController.deleteRecord);

module.exports = router;
