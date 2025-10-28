const pool = require('../db'); // mysql2/promise connection

exports.createForm = async (req, res) => {
  try {
    const { name, description, schema, status } = req.body;

    if (!name || !schema) {
      return res.status(400).json({ error: 'Name and schema are required' });
    }

    const [result] = await pool.query(
      'INSERT INTO forms (name, description, `schema`, status) VALUES (?, ?, ?, ?)',
      [name, description || '', JSON.stringify(schema), status || 'draft']
    );

    res.status(201).json({ message: 'Form created', formId: result.insertId });
  } catch (err) {
    console.error('Error creating form:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
};
exports.getForms = async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT id, name, description, status, created_at, `schema` FROM forms ORDER BY created_at DESC'
    );

    const forms = rows.map(form => {
      let parsedSchema = {};
      let deadline = null;

      try {
        parsedSchema =
          typeof form.schema === "string"
            ? JSON.parse(form.schema)
            : form.schema;

        // ✅ extract deadline if present
        deadline = parsedSchema.deadline || null;
      } catch (err) {
        console.error("Error parsing schema JSON:", err);
      }

      return { 
        ...form, 
        schema: parsedSchema,
        deadline 
      };
    });

    res.json(forms);
  } catch (err) {
    console.error('Error fetching forms:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
};


exports.getFormById = async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM forms WHERE id=?', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ error: 'Form not found' });

    const form = rows[0];

    // Only parse if schema is a string
    if (typeof form.schema === 'string') {
      form.schema = JSON.parse(form.schema);
    }

    res.json(form);
  } catch (err) {
    console.error('Error fetching form by ID:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
};


exports.updateForm = async (req, res) => {
  try {
    const { name, description, schema, status } = req.body;

    await pool.query(
      'UPDATE forms SET name=?, description=?, `schema`=?, status=? WHERE id=?',
      [name, description || '', JSON.stringify(schema), status || 'draft', req.params.id]
    );

    res.json({ message: 'Form updated' });
  } catch (err) {
    console.error('Error updating form:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
};

exports.deleteForm = async (req, res) => {
  try {
    await pool.query('DELETE FROM forms WHERE id=?', [req.params.id]);
    res.json({ message: 'Form deleted' });
  } catch (err) {
    console.error('Error deleting form:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
};


// Archive a form (set status=archived)
exports.archiveForm = async (req, res) => {
  try {
    const formId = req.params.id;
    await pool.query("UPDATE forms SET status='archived' WHERE id=?", [formId]);
    res.json({ message: "Form archived successfully" });
  } catch (err) {
    console.error("Error archiving form:", err);
    res.status(500).json({ error: "Internal server error" });
  }
};

// Unarchive a form (set status=draft)
exports.unarchiveForm = async (req, res) => {
  try {
    const formId = req.params.id;
    await pool.query("UPDATE forms SET status='published' WHERE id=?", [formId]);
    res.json({ message: "Form unarchived successfully" });
  } catch (err) {
    console.error("Error unarchiving form:", err);
    res.status(500).json({ error: "Internal server error" });
  }
};


// Get all archived forms
exports.getArchivedForms = async (req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT id, name, description, status, created_at FROM forms WHERE status='archived' ORDER BY created_at DESC"
    );
    res.json(rows);
  } catch (err) {
    console.error("Error fetching archived forms:", err);
    res.status(500).json({ error: "Internal server error" });
  }
};

