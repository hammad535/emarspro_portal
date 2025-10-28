const express = require('express');
const router = express.Router();

const formsController = require('../controllers/formsController');
const proposalController = require('../controllers/proposalController');
const loanController = require('../controllers/loanController');
const complaintController = require('../controllers/complaintController');
const itRequestController = require('../controllers/itRequestController');
const submissionsController = require("../controllers/submissionsController");

// ==========================================================
// 🧩 FORM SUBMISSION ROUTES (must be defined FIRST)
// ==========================================================

// Employee submits a form
router.post("/:id/submit", submissionsController.submitForm);

// HR fetches all submissions for a specific form
router.get("/:id/submissions", submissionsController.getSubmissions);

// HR fetches all submitted forms (across all employees)
router.get("/submitted", submissionsController.getAllSubmissions);

// ==========================================================
// 🗃️ FORM ARCHIVE & UNARCHIVE ROUTES
// ==========================================================

// Archive or unarchive a form
router.put("/:id/archive", formsController.archiveForm);
router.put("/:id/unarchive", formsController.unarchiveForm);

// View all archived forms
router.get("/status/archived", formsController.getArchivedForms);

// ==========================================================
// 🧱 CORE FORM BUILDER ROUTES (keep these AFTER specific ones)
// ==========================================================

// Create a new HR form
router.post('/', formsController.createForm);

// Get all available forms
router.get('/', formsController.getForms);

// Get single form by ID
router.get('/:id', formsController.getFormById);

// Update or delete a form
router.put('/:id', formsController.updateForm);
router.delete('/:id', formsController.deleteForm);

// ==========================================================
// 🧾 OTHER HR REQUEST ROUTES (Proposal, Loan, Complaint, IT)
// ==========================================================

// Submit various HR-related requests
router.post('/proposal', proposalController.submitProposal);
router.post('/loan', loanController.submitLoanRequest);
router.post('/complaint', complaintController.submitComplaint);
router.post('/it-request', itRequestController.submitITRequest);

// ==========================================================
// ✅ EXPORT ROUTER
// ==========================================================
module.exports = router;
