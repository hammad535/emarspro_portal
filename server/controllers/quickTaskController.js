// controllers/quickTaskController.js

const pool = require('../db');
const registry = require('../quickTaskRegistry');

// GET /api/quick-tasks/registry
exports.getRegistry = (req, res) => {
  res.json(registry);
};

// GET /api/quick-tasks
exports.getQuickTasks = async (req, res) => {
  try {
    const [rows] = await pool.execute(
      `SELECT id, registry_key, sort_order FROM quick_tasks ORDER BY sort_order`
    );
    const tasks = rows.map(r => {
      const meta = registry.find(e => e.key === r.registry_key) || {};
      return { id: r.id, sort_order: r.sort_order, ...meta };
    });
    res.json(tasks);
  } catch (e) {
    console.error('Fetch quick tasks failed:', e);
    res.status(500).json({ error: 'Failed to fetch quick tasks' });
  }
};

// POST /api/quick-tasks
exports.createQuickTask = async (req, res) => {
  const { registry_key } = req.body;
  if (!registry.find(e => e.key === registry_key)) {
    return res.status(400).json({ error: 'Invalid task selected' });
  }
  try {
    const [[{ maxOrder }]] = await pool.execute(
      `SELECT COALESCE(MAX(sort_order), 0) AS maxOrder FROM quick_tasks`
    );
    const order = maxOrder + 1;
    const [r] = await pool.execute(
      `INSERT INTO quick_tasks (registry_key, sort_order) VALUES (?, ?)`,
      [registry_key, order]
    );
    res.status(201).json({ id: r.insertId, registry_key, sort_order: order });
  } catch (e) {
    console.error('Create quick task failed:', e);
    res.status(500).json({ error: 'Failed to create quick task' });
  }
};

// PUT /api/quick-tasks/:id
exports.updateSortOrder = async (req, res) => {
  const id = req.params.id;
  const { sort_order } = req.body;
  if (sort_order == null) {
    return res.status(400).json({ error: 'Missing sort_order' });
  }
  try {
    await pool.execute(
      `UPDATE quick_tasks SET sort_order = ?, updated_at = NOW() WHERE id = ?`,
      [sort_order, id]
    );
    res.json({ success: true });
  } catch (e) {
    console.error('Reorder quick task failed:', e);
    res.status(500).json({ error: 'Failed to reorder quick task' });
  }
};

// DELETE /api/quick-tasks/:id
exports.deleteQuickTask = async (req, res) => {
  try {
    await pool.execute(`DELETE FROM quick_tasks WHERE id = ?`, [req.params.id]);
    res.json({ success: true });
  } catch (e) {
    console.error('Delete quick task failed:', e);
    res.status(500).json({ error: 'Failed to delete quick task' });
  }
};
