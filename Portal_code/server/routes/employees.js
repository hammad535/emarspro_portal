// routes/employees.js

const express = require('express');
const path = require('path');
const multer = require('multer');
const router = express.Router();
const employeesController = require('../controllers/employeesController');

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '../uploads/employees'));
  },
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}${path.extname(file.originalname)}`);
  }
});
const upload = multer({ storage });

router.get('/', employeesController.listEmployees);
router.get('/:id', employeesController.getEmployeeById);
router.post('/', employeesController.createEmployee);
router.put('/:id', employeesController.updateEmployee);
router.delete('/:id', employeesController.deleteEmployee);
router.patch('/:id/status', employeesController.updateStatus);

router.post('/:id/documents', upload.single('file'), employeesController.uploadDocument);
router.delete('/:id/documents/:docId', employeesController.deleteDocument);

router.get('/:id/reviews', employeesController.getReviews);
router.post('/:id/reviews', employeesController.addReview);
router.put('/:id/reviews/:rid', employeesController.updateReview);
router.delete('/:id/reviews/:rid', employeesController.deleteReview);

module.exports = router;
