// routes/ats.js

const express = require('express');
const path = require('path');
const multer = require('multer');
const atsController = require('../controllers/atsController');

const router = express.Router();

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '../uploads/cv'));
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `${Date.now()}${ext}`);
  }
});

const upload = multer({ storage });

router.post('/upload-cv', upload.single('cv'), atsController.uploadCV);

router.get('/applicants', atsController.getApplicants);
router.post('/applicants', atsController.createApplicant);
router.put('/applicants/:id/status', atsController.updateStatus);
router.put('/applicants/:id/interview', atsController.scheduleInterview);
router.put('/applicants/:id/feedback', atsController.saveFeedback);
router.delete('/applicants/:id', atsController.deleteApplicant);
router.get('/applicants/:id/download', atsController.downloadCV);

module.exports = router;
