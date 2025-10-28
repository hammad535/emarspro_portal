// routes/quickTasks.js

const express = require('express');
const router = express.Router();
const quickTaskController = require('../controllers/quickTaskController');

router.get('/registry', quickTaskController.getRegistry);
router.get('/', quickTaskController.getQuickTasks);
router.post('/', quickTaskController.createQuickTask);
router.put('/:id', quickTaskController.updateSortOrder);
router.delete('/:id', quickTaskController.deleteQuickTask);

module.exports = router;
