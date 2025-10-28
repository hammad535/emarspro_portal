// controllers/policiesController.js

const pool = require('../db');

// List all policies
exports.listPolicies = async (req, res) => {
  try {
    const [rows] = await pool.execute(
      `SELECT id, title, category, version, archived, updated_at
       FROM policies ORDER BY updated_at DESC`
    );
    res.json(rows);
  } catch (e) {
    console.error('Fetch policies failed', e);
    res.status(500).json({ error: 'Failed to fetch policies' });
  }
};

// Get a single policy
exports.getPolicy = async (req, res) => {
  try {
    const [rows] = await pool.execute(
      `SELECT id, title, category, content, version, archived, created_at, updated_at
       FROM policies WHERE id = ?`,
      [req.params.id]
    );
    if (!rows.length) return res.status(404).json({ error: 'Policy not found' });
    res.json(rows[0]);
  } catch (e) {
    console.error('Fetch policy failed', e);
    res.status(500).json({ error: 'Failed to fetch policy' });
  }
};

// Create new policy and snapshot
exports.createPolicy = async (req, res) => {
  const { title, category, content } = req.body;
  if (!title || typeof category !== 'string' || !content) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [result] = await conn.execute(
      `INSERT INTO policies (title, category, content) VALUES (?, ?, ?)`,
      [title, category, content]
    );
    const policyId = result.insertId;

    await conn.execute(
      `INSERT INTO policy_history (policy_id, version, content) VALUES (?, 1, ?)`,
      [policyId, content]
    );

    await conn.commit();
    res.status(201).json({ id: policyId, version: 1 });
  } catch (e) {
    await conn.rollback();
    console.error('Create policy failed', e);
    res.status(500).json({ error: 'Failed to create policy' });
  } finally {
    conn.release();
  }
};

// Update policy and version snapshot
exports.updatePolicy = async (req, res) => {
  const { title, category, content } = req.body;
  if (!title || typeof category !== 'string' || !content) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [rows] = await conn.execute(
      `SELECT version FROM policies WHERE id = ? FOR UPDATE`,
      [req.params.id]
    );
    if (!rows.length) {
      await conn.rollback();
      return res.status(404).json({ error: 'Policy not found' });
    }
    const newVersion = rows[0].version + 1;

    await conn.execute(
      `UPDATE policies SET title = ?, category = ?, content = ?, version = ?, updated_at = NOW()
       WHERE id = ?`,
      [title, category, content, newVersion, req.params.id]
    );

    await conn.execute(
      `INSERT INTO policy_history (policy_id, version, content) VALUES (?, ?, ?)`,
      [req.params.id, newVersion, content]
    );

    await conn.commit();
    res.json({ id: req.params.id, version: newVersion });
  } catch (e) {
    await conn.rollback();
    console.error('Update policy failed', e);
    res.status(500).json({ error: 'Failed to update policy' });
  } finally {
    conn.release();
  }
};

// Archive policy
exports.archivePolicy = async (req, res) => {
  try {
    const [result] = await pool.execute(
      `UPDATE policies SET archived = 1, updated_at = NOW() WHERE id = ?`,
      [req.params.id]
    );
    if (!result.affectedRows) return res.status(404).json({ error: 'Policy not found' });
    res.json({ id: req.params.id, archived: true });
  } catch (e) {
    console.error('Archive policy failed', e);
    res.status(500).json({ error: 'Failed to archive policy' });
  }
};

// Unarchive policy
exports.unarchivePolicy = async (req, res) => {
  try {
    const [result] = await pool.execute(
      `UPDATE policies SET archived = 0, updated_at = NOW() WHERE id = ?`,
      [req.params.id]
    );
    if (!result.affectedRows) return res.status(404).json({ error: 'Policy not found' });
    res.json({ id: req.params.id, archived: false });
  } catch (e) {
    console.error('Unarchive policy failed', e);
    res.status(500).json({ error: 'Failed to unarchive policy' });
  }
};

// Delete policy (with FK cascade)
exports.deletePolicy = async (req, res) => {
  try {
    const [result] = await pool.execute(
      `DELETE FROM policies WHERE id = ?`,
      [req.params.id]
    );
    if (!result.affectedRows) return res.status(404).json({ error: 'Policy not found' });
    res.json({ success: true });
  } catch (e) {
    console.error('Delete policy failed', e);
    res.status(500).json({ error: 'Failed to delete policy' });
  }
};

// Get policy version history
exports.getPolicyHistory = async (req, res) => {
  try {
    const [rows] = await pool.execute(
      `SELECT version, content, snapshot_at AS updated_at
       FROM policy_history WHERE policy_id = ? ORDER BY version ASC`,
      [req.params.id]
    );
    res.json(rows);
  } catch (e) {
    console.error('Fetch history failed', e);
    res.status(500).json({ error: 'Failed to fetch history' });
  }
};
