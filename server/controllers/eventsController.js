// controllers/eventsController.js

const pool = require('../db');

// ── Events ───────────────────────────────

exports.listEvents = async (req, res) => {
  const { filter } = req.query;
  let sql = `SELECT * FROM events`;
  if (filter === 'upcoming') {
    sql += ` WHERE event_datetime >= NOW()`;
  } else if (filter === 'past') {
    sql += ` WHERE event_datetime < NOW()`;
  }
  sql += ` ORDER BY event_datetime`;
  try {
    const [rows] = await pool.execute(sql);
    res.json(rows);
  } catch (e) {
    console.error('Fetch events failed', e);
    res.status(500).json({ error: 'Failed to fetch events' });
  }
};

exports.getEventById = async (req, res) => {
  try {
    const [[event]] = await pool.execute(
      `SELECT * FROM events WHERE id = ?`,
      [req.params.id]
    );
    if (!event) return res.status(404).json({ error: 'Event not found' });
    res.json(event);
  } catch (e) {
    console.error('Fetch event failed', e);
    res.status(500).json({ error: 'Failed to fetch event' });
  }
};

exports.createEvent = async (req, res) => {
  const { title, description, event_datetime, push_marketing = 0 } = req.body;
  if (!title || !description || !event_datetime) {
    return res.status(400).json({ error: 'Missing required fields' });
  }
  try {
    const [result] = await pool.execute(
      `INSERT INTO events (title, description, event_datetime, push_marketing)
       VALUES (?, ?, ?, ?)`,
      [title, description, event_datetime, push_marketing ? 1 : 0]
    );
    res.status(201).json({ id: result.insertId });
  } catch (e) {
    console.error('Create event failed', e);
    res.status(500).json({ error: 'Failed to create event' });
  }
};

exports.updateEvent = async (req, res) => {
  const { title, description, event_datetime, push_marketing = 0 } = req.body;
  if (!title || !description || !event_datetime) {
    return res.status(400).json({ error: 'Missing required fields' });
  }
  try {
    const [result] = await pool.execute(
      `UPDATE events SET
         title=?, description=?, event_datetime=?, push_marketing=?, updated_at=NOW()
       WHERE id=?`,
      [title, description, event_datetime, push_marketing ? 1 : 0, req.params.id]
    );
    if (!result.affectedRows) {
      return res.status(404).json({ error: 'Event not found' });
    }
    res.json({ id: req.params.id });
  } catch (e) {
    console.error('Update event failed', e);
    res.status(500).json({ error: 'Failed to update event' });
  }
};

exports.deleteEvent = async (req, res) => {
  try {
    const [result] = await pool.execute(
      `DELETE FROM events WHERE id = ?`,
      [req.params.id]
    );
    if (!result.affectedRows) {
      return res.status(404).json({ error: 'Event not found' });
    }
    res.json({ success: true });
  } catch (e) {
    console.error('Delete event failed', e);
    res.status(500).json({ error: 'Failed to delete event' });
  }
};

// ── Reminders ────────────────────────────

exports.listReminders = async (req, res) => {
  try {
    const [rows] = await pool.execute(
      `SELECT * FROM event_reminders WHERE event_id = ? ORDER BY reminder_datetime`,
      [req.params.id]
    );
    res.json(rows);
  } catch (e) {
    console.error('Fetch reminders failed', e);
    res.status(500).json({ error: 'Failed to fetch reminders' });
  }
};

exports.createReminder = async (req, res) => {
  const { reminder_datetime } = req.body;
  if (!reminder_datetime) {
    return res.status(400).json({ error: 'Missing reminder_datetime' });
  }
  try {
    const [result] = await pool.execute(
      `INSERT INTO event_reminders (event_id, reminder_datetime)
       VALUES (?, ?)`,
      [req.params.id, reminder_datetime]
    );
    res.status(201).json({ id: result.insertId });
  } catch (e) {
    console.error('Create reminder failed', e);
    res.status(500).json({ error: 'Failed to create reminder' });
  }
};

exports.deleteReminder = async (req, res) => {
  try {
    const [result] = await pool.execute(
      `DELETE FROM event_reminders WHERE id = ? AND event_id = ?`,
      [req.params.rid, req.params.id]
    );
    if (!result.affectedRows) {
      return res.status(404).json({ error: 'Reminder not found' });
    }
    res.json({ success: true });
  } catch (e) {
    console.error('Delete reminder failed', e);
    res.status(500).json({ error: 'Failed to delete reminder' });
  }
};


exports.getNewEventsSince = async (req, res) => {
  const { userId } = req.query;
  if (!userId) return res.status(400).json({ error: 'Missing userId' });

  try {
    // 1. Get user's last login
    const [[user]] = await pool.execute(`SELECT last_login FROM users WHERE id = ?`, [userId]);
    if (!user?.last_login) return res.json([]); // If never logged in before, skip

    // 2. Get events added after last login
    const [events] = await pool.execute(
      `SELECT * FROM events WHERE created_at > ? ORDER BY event_datetime DESC`,
      [user.last_login]
    );

    res.json(events);
  } catch (e) {
    console.error('Fetch new events failed:', e);
    res.status(500).json({ error: 'Failed to fetch new events' });
  }
};
