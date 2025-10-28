// controllers/jobsController.js

const pool = require('../db');

// List all job posts
exports.listPosts = async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM job_posts ORDER BY created_at DESC');
    res.json(rows);
  } catch (e) {
    console.error('Fetch job posts failed:', e);
    res.status(500).json({ error: 'Failed to fetch job posts' });
  }
};

// Get one job post
exports.getPostById = async (req, res) => {
  const { id } = req.params;
  try {
    const [rows] = await pool.query('SELECT * FROM job_posts WHERE id=?', [id]);
    if (!rows.length) return res.status(404).json({ error: 'Job post not found' });
    res.json(rows[0]);
  } catch (e) {
    console.error('Fetch job post failed:', e);
    res.status(500).json({ error: 'Failed to fetch job post' });
  }
};

// Create a new job post
exports.createPost = async (req, res) => {
  const { title, location, skills, salary, status } = req.body;
  try {
    const [result] = await pool.execute(
      `INSERT INTO job_posts (title, location, skills, salary, status)
       VALUES (?, ?, ?, ?, ?)`,
      [title, location, skills, salary, status]
    );
    res.json({ id: result.insertId, ...req.body });
  } catch (e) {
    console.error('Create job post failed:', e);
    res.status(500).json({ error: 'Failed to create job post' });
  }
};

// Update a job post
exports.updatePost = async (req, res) => {
  const { id } = req.params;
  const { title, location, skills, salary, status } = req.body;
  try {
    await pool.execute(
      `UPDATE job_posts SET title=?, location=?, skills=?, salary=?, status=?
       WHERE id=?`,
      [title, location, skills, salary, status, id]
    );
    res.json({ id, ...req.body });
  } catch (e) {
    console.error('Update job post failed:', e);
    res.status(500).json({ error: 'Failed to update job post' });
  }
};

// Delete a job post
exports.deletePost = async (req, res) => {
  try {
    await pool.execute('DELETE FROM job_posts WHERE id=?', [req.params.id]);
    res.json({ success: true });
  } catch (e) {
    console.error('Delete job post failed:', e);
    res.status(500).json({ error: 'Failed to delete job post' });
  }
};
