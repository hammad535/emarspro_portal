// controllers/employeesController.js

const path = require('path');
const fs = require('fs');
const pool = require('../db');

// ── 1) List employees with optional filters ──
exports.listEmployees = async (req, res) => {
  const { search = '', department = '' } = req.query;
  let sql = `SELECT id, name, position, department, status FROM employees WHERE 1=1`;
  const params = [];
  if (search) {
    sql += ` AND name LIKE ?`;
    params.push(`%${search}%`);
  }
  if (department && department !== 'All') {
    sql += ` AND department = ?`;
    params.push(department);
  }
  sql += ` ORDER BY name`;
  try {
    const [rows] = await pool.execute(sql, params);
    res.json(rows);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Database error' });
  }
};

// ── 2) Get employee by ID ──
exports.getEmployeeById = async (req, res) => {
  const id = req.params.id;
  try {
    const [emps] = await pool.execute(
      `SELECT id, name, email, phone, department, position,
              DATE_FORMAT(hire_date, '%Y-%m-%d') AS hireDate,
              jd_summary AS jdSummary, interview_feedback AS interviewFeedback,
              offer_terms AS offerTerms, salary, review_frequency AS reviewFrequency,
              probation_feedback AS probationFeedback, status
         FROM employees WHERE id = ?`,
      [id]
    );
    if (!emps.length) return res.status(404).json({ error: 'Not found' });
    const emp = emps[0];

    const [docs] = await pool.execute(
      `SELECT id, name, url FROM employee_documents WHERE employee_id = ?`,
      [id]
    );
    emp.documents = docs;

    const [reviews] = await pool.execute(
      `SELECT id, year, review FROM employee_reviews WHERE employee_id = ? ORDER BY year DESC`,
      [id]
    );
    emp.reviews = reviews;

    res.json(emp);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Database error' });
  }
};

// ── 3) Create employee ──
exports.createEmployee = async (req, res) => {
  const {
    name, email, phone, department, position, hireDate,
    jdSummary, interviewFeedback, offerTerms, salary,
    reviewFrequency, probationFeedback, status = 'Active'
  } = req.body;

  try {
    const [r] = await pool.execute(
      `INSERT INTO employees (name, email, phone, department, position, hire_date,
                              jd_summary, interview_feedback, offer_terms,
                              salary, review_frequency, probation_feedback, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [name, email, phone, department, position, hireDate,
       jdSummary, interviewFeedback, offerTerms, salary,
       reviewFrequency, probationFeedback, status]
    );
    res.json({ id: r.insertId });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Failed to create employee' });
  }
};

// ── 4) Update employee ──
exports.updateEmployee = async (req, res) => {
  const id = req.params.id;
  const {
    name, email, phone, department, position, hireDate,
    jdSummary, interviewFeedback, offerTerms, salary,
    reviewFrequency, probationFeedback, status
  } = req.body;

  try {
    await pool.execute(
      `UPDATE employees SET name=?, email=?, phone=?, department=?, position=?, hire_date=?,
                            jd_summary=?, interview_feedback=?, offer_terms=?,
                            salary=?, review_frequency=?, probation_feedback=?,
                            status=?, updated_at=NOW()
       WHERE id=?`,
      [name, email, phone, department, position, hireDate,
       jdSummary, interviewFeedback, offerTerms, salary,
       reviewFrequency, probationFeedback, status, id]
    );
    res.json({ id });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Failed to update employee' });
  }
};

// ── 5) Delete employee ──
exports.deleteEmployee = async (req, res) => {
  const id = req.params.id;
  try {
    await pool.execute(`DELETE FROM employees WHERE id=?`, [id]);
    res.json({ success: true });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Failed to delete employee' });
  }
};

// ── 6) Upload document ──
exports.uploadDocument = async (req, res) => {
  const empId = req.params.id;
  const filename = req.file.filename;
  const original = req.file.originalname;
  const url = `/uploads/employees/${filename}`;

  try {
    const [r] = await pool.execute(
      `INSERT INTO employee_documents (employee_id, name, url) VALUES (?, ?, ?)`,
      [empId, original, url]
    );
    res.json({ id: r.insertId, name: original, url });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Failed to save document' });
  }
};

// ── 7) Delete document ──
exports.deleteDocument = async (req, res) => {
  const { id: empId, docId } = req.params;
  try {
    await pool.execute(
      `DELETE FROM employee_documents WHERE id = ? AND employee_id = ?`,
      [docId, empId]
    );
    res.json({ success: true });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Failed to delete document' });
  }
};

// ── 8) Patch employee status ──
exports.updateStatus = async (req, res) => {
  const id = req.params.id;
  const status = req.body.status;
  try {
    await pool.execute(
      `UPDATE employees SET status = ?, updated_at = NOW() WHERE id = ?`,
      [status, id]
    );
    res.json({ id, status });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Failed to update status' });
  }
};

// ── 9) Review CRUD ──
exports.getReviews = async (req, res) => {
  const empId = req.params.id;
  try {
    const [rows] = await pool.execute(
      `SELECT id, year, review FROM employee_reviews WHERE employee_id = ? ORDER BY year DESC`,
      [empId]
    );
    res.json(rows);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Failed to fetch reviews' });
  }
};

exports.addReview = async (req, res) => {
  const empId = req.params.id;
  const { year, review } = req.body;
  try {
    const [r] = await pool.execute(
      `INSERT INTO employee_reviews (employee_id, year, review) VALUES (?, ?, ?)`,
      [empId, year, review]
    );
    res.json({ id: r.insertId, year, review });
  } catch (e) {
    if (e.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'A review for that year already exists.' });
    }
    console.error(e);
    res.status(500).json({ error: 'Failed to add review' });
  }
};

exports.updateReview = async (req, res) => {
  const { id: empId, rid: revId } = req.params;
  const { year, review } = req.body;
  try {
    await pool.execute(
      `UPDATE employee_reviews SET year = ?, review = ?, updated_at = NOW()
       WHERE id = ? AND employee_id = ?`,
      [year, review, revId, empId]
    );
    res.json({ id: revId, year, review });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Failed to update review' });
  }
};

exports.deleteReview = async (req, res) => {
  const { id: empId, rid: revId } = req.params;
  try {
    await pool.execute(
      `DELETE FROM employee_reviews WHERE id = ? AND employee_id = ?`,
      [revId, empId]
    );
    res.json({ success: true });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Failed to delete review' });
  }
};
