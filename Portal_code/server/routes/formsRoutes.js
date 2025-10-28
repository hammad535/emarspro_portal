const express = require('express');
const router = express.Router();

const proposalController = require('../controllers/proposalController');
const loanController = require('../controllers/loanController');
const complaintController = require('../controllers/complaintController');
const itRequestController = require('../controllers/itRequestController');

// 📄 Form routes
router.post('/proposal', proposalController.submitProposal);
router.post('/loan', loanController.submitLoanRequest);
router.post('/complaint', complaintController.submitComplaint);
router.post('/it-request', itRequestController.submitITRequest);

module.exports = router;
