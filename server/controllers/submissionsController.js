const pool = require('../db'); 

exports.submitForm = async (req, res) => {
  const { id } = req.params; // form_id
  const { employee_name, response } = req.body;

  try {
    await pool.query(
      "INSERT INTO form_submissions (form_id, employee_name, response) VALUES (?, ?, ?)",
      [id, employee_name, JSON.stringify(response)]
    );

    res.json({ success: true, message: "Form submitted successfully!" });
  } catch (err) {
    console.error("Error submitting form:", err);
    res.status(500).json({ error: "Internal server error" });
  }
};

exports.getSubmissions = async (req, res) => {
  const { id } = req.params; // form_id
  try {
    const [rows] = await pool.query(
      "SELECT * FROM form_submissions WHERE form_id = ? ORDER BY submitted_at DESC",
      [id]
    );
    res.json(rows);
  } catch (err) {
    console.error("Error fetching submissions:", err);
    res.status(500).json({ error: "Internal server error" });
  }
};

// controllers/submissionsController.js

exports.getAllSubmissions = async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT 
        fs.id,
        fs.form_id,
        f.name AS form_name,
        fs.employee_name,
        fs.response,
        fs.submitted_at
      FROM form_submissions fs
      JOIN forms f ON fs.form_id = f.id
      ORDER BY fs.submitted_at DESC
    `);

    const parsedRows = rows.map((row) => ({
      ...row,
      response:
        typeof row.response === "string"
          ? JSON.parse(row.response)
          : row.response,
    }));

    res.json(parsedRows);
  } catch (err) {
    console.error("Error fetching all submitted forms:", err);
    res.status(500).json({ error: "Internal server error" });
  }
};

