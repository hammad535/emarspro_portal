const express = require('express');
const router = express.Router();
const pool = require('../db');

router.post('/login', async (req, res) => {
  const { username, password } = req.body;

  try {
    const [rows] = await pool.execute(
      'SELECT id, name, password, email, role, avatar_url FROM hr_user WHERE name = ?',
      [username]
    );

    if (!rows.length || rows[0].password !== password) {
      return res.status(401).json({ message: 'Invalid username or password' });
    }

    const user = rows[0];

    res.json({
      token: 'dummy-auth-token', // replace with real JWT if needed
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar_url
      }
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
