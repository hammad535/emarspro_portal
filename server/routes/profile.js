// routes/profile.js

const express = require('express');
const multer = require('multer');
const path = require('path');
const router = express.Router();
const profileController = require('../controllers/profileController');

// Configure multer for avatar upload
const upload = multer({
  dest: path.join(__dirname, '..', 'uploads'),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
});

router.get('/', profileController.getProfile);
router.put('/', upload.single('avatar'), profileController.updateProfile);

module.exports = router;
