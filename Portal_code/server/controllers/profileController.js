// controllers/profileController.js

const path = require('path');
const pool = require('../db');

// Constant user ID (can be adapted later for real auth)
const USER_ID = 1;

// GET profile
exports.getProfile = async (req, res) => {
  try {
    const [rows] = await pool.execute(
      `SELECT id, name, email, phone, department, position, role, avatar_url
       FROM hr_user WHERE id = ?`,
      [USER_ID]
    );
    if (!rows.length) return res.status(404).json({ error: 'Not found' });
    res.json(rows[0]);
  } catch (err) {
    console.error('Fetch profile failed:', err);
    res.status(500).json({ error: 'DB error' });
  }
};

// PUT update profile (with optional avatar)
exports.updateProfile = async (req, res) => {
  const { name, email, phone, department, position } = req.body;
  const params = [name, email, phone, department, position];
  let sql = `
    UPDATE hr_user
       SET name = ?, email = ?, phone = ?, department = ?, position = ?
  `;

  if (req.file) {
    const avatarUrl = `/uploads/${req.file.filename}`;
    sql += `, avatar_url = ?`;
    params.push(avatarUrl);
  }

  sql += ` WHERE id = ?`;
  params.push(USER_ID);

  try {
    await pool.execute(sql, params);

    const [rows] = await pool.execute(
      `SELECT id, name, email, phone, department, position, role, avatar_url
       FROM hr_user WHERE id = ?`,
      [USER_ID]
    );
    res.json(rows[0]);
  } catch (err) {
    console.error('Update profile failed:', err);
    res.status(500).json({ error: 'Update failed' });
  }
};
