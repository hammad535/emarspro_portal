// routes/jobs.js

const express = require('express');
const router = express.Router();
const jobsController = require('../controllers/jobsController');




router.get('/posts', jobsController.listPosts);
router.get('/posts/:id', jobsController.getPostById);
router.post('/posts', jobsController.createPost);
router.put('/posts/:id', jobsController.updatePost);
router.delete('/posts/:id', jobsController.deletePost);


module.exports = router;
