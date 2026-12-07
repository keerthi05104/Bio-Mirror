const express = require('express');
const router = express.Router();
const bodySystemController = require('../controllers/bodySystemController');

router.get('/', bodySystemController.getAllSystems);
router.get('/:id', bodySystemController.getSystemById);

module.exports = router;
