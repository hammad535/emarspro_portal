const db = require('../db'); // mysql2/promise pool
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

exports.login = async (req, res) => {
  try {
    const { fullName, password } = req.body;

    console.log('🟡 Incoming login attempt');
    console.log('➡ fullName:', fullName);
    console.log('➡ password:', password);

    if (!fullName || !password) {
      console.log('❌ Missing fields');
      return res.status(400).json({ message: 'Full name and password are required' });
    }

    // 🔍 Fetch user by full name
    const [results] = await db.execute(
      'SELECT * FROM users WHERE full_name = ?',
      [fullName]
    );

    if (results.length === 0) {
      console.log('❌ User not found');
      return res.status(401).json({ message: 'User not found' });
    }

    const user = results[0];

    // 🔐 Compare password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid password' });
    }

    // 🎟️ Generate token (DO NOT update last_login here)
    const token = jwt.sign(
      { id: user.id },
      process.env.JWT_SECRET || 'secret',
      { expiresIn: '1h' }
    );

    return res.status(200).json({
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        fullName: user.full_name,
        last_login: user.last_login, // Send current (not updated) value
      },
    });

  } catch (error) {
    console.error('❌ Login error:', error);
    return res.status(500).json({ message: 'Server error' });
  }
};

// ✅ New endpoint to update last_login after fetching events
exports.updateLoginTime = async (req, res) => {
  const userId = req.params.id;

  try {
    await db.execute('UPDATE users SET last_login = NOW() WHERE id = ?', [userId]);
    console.log(`🕒 last_login updated for user ID: ${userId}`);
    res.json({ message: 'Login time updated' });
  } catch (err) {
    console.error('❌ Failed to update login time:', err);
    res.status(500).json({ error: 'Failed to update login time' });
  }
};
