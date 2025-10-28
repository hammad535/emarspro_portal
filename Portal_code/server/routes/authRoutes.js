const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

router.post('/login', authController.login);
router.put('/users/:id/login-time', authController.updateLoginTime);


module.exports = router;
