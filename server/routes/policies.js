// routes/policies.js

const express = require('express');
const router = express.Router();
const policiesController = require('../controllers/policiesController');

router.get('/', policiesController.listPolicies);
router.get('/:id', policiesController.getPolicy);
router.post('/', policiesController.createPolicy);
router.put('/:id', policiesController.updatePolicy);
router.patch('/:id/archive', policiesController.archivePolicy);
router.patch('/:id/unarchive', policiesController.unarchivePolicy);
router.delete('/:id', policiesController.deletePolicy);
router.get('/:id/history', policiesController.getPolicyHistory);

module.exports = router;
