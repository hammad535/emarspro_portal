// controllers/testsController.js

const { v4: uuidv4 } = require('uuid');
const pool = require('../db');

// ───────────────────────────────
// 1. List all tests (shallow)
// ───────────────────────────────
exports.listTests = async (req, res) => {
  try {
    const [rows] = await pool.execute(
      `SELECT id, category, title,
              DATE_FORMAT(created_at, '%Y-%m-%dT%TZ') AS created_at
       FROM tests
       ORDER BY created_at DESC`
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch tests' });
  }
};

// ───────────────────────────────
// 2. Create a test with questions
// ───────────────────────────────
exports.createTest = async (req, res) => {
  const { category, title, questions } = req.body;
  if (!category || !title || !Array.isArray(questions)) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [{ insertId: testId }] = await conn.execute(
      `INSERT INTO tests (category, title) VALUES (?, ?)`,
      [category, title]
    );

    for (let i = 0; i < questions.length; i++) {
      const q = questions[i];
      const [{ insertId: questionId }] = await conn.execute(
        `INSERT INTO test_questions (test_id, type, text, position)
         VALUES (?, ?, ?, ?)`,
        [testId, q.type, q.text, i]
      );
      if (q.type === 'mcq') {
        for (let j = 0; j < q.options.length; j++) {
          await conn.execute(
            `INSERT INTO question_options (question_id, option_text, is_correct, position)
             VALUES (?, ?, ?, ?)`,
            [questionId, q.options[j], q.correctAnswer === j ? 1 : 0, j]
          );
        }
      }
    }

    await conn.commit();
    res.status(201).json({ id: testId });
  } catch (err) {
    await conn.rollback();
    console.error(err);
    res.status(500).json({ error: 'Failed to create test' });
  } finally {
    conn.release();
  }
};


exports.listTestInstances = async (req, res) => {
  const {
    date_from, date_to, category, title,
    jobPost, candidateName, candidateEmail, marked
  } = req.query;

  let sql = `
    SELECT 
      ti.id AS instanceId,
      t.category,
      t.title,
      ti.full_name AS candidateName,
      ti.email AS candidateEmail,
      ti.job_post AS jobPost,
      ti.started_at,
      ti.submitted_at,
      ti.score
    FROM test_instances ti
    JOIN quick_links ql ON ti.token = ql.token
    JOIN tests t ON ql.test_id = t.id
    WHERE 1=1
  `;
  const params = [];

  if (date_from) {
    sql += ' AND ti.started_at >= ?';
    params.push(date_from + ' 00:00:00');
  }
  if (date_to) {
    sql += ' AND ti.started_at <= ?';
    params.push(date_to + ' 23:59:59');
  }
  if (category) {
    sql += ' AND t.category = ?';
    params.push(category);
  }
  if (title) {
    sql += ' AND t.title LIKE ?';
    params.push(`%${title}%`);
  }
  if (jobPost) {
    sql += ' AND ti.job_post LIKE ?';
    params.push(`%${jobPost}%`);
  }
  if (candidateName) {
    sql += ' AND ti.full_name LIKE ?';
    params.push(`%${candidateName}%`);
  }
  if (candidateEmail) {
    sql += ' AND ti.email LIKE ?';
    params.push(`%${candidateEmail}%`);
  }
  if (marked === 'true') sql += ' AND ti.score IS NOT NULL';
  if (marked === 'false') sql += ' AND ti.score IS NULL';

  sql += ' ORDER BY ti.started_at DESC';

  try {
    const [rows] = await pool.execute(sql, params);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch attempts' });
  }
};


exports.getTestAttemptDetails = async (req, res) => {
  const instId = req.params.id;
  try {
    const [[inst]] = await pool.execute(
      `SELECT ti.id, ti.full_name, ti.email, ti.job_post, 
              ti.started_at, ti.submitted_at, ti.score,
              ql.test_id AS testId, t.category, t.title
         FROM test_instances ti
         JOIN quick_links ql ON ti.token = ql.token
         JOIN tests t ON ql.test_id = t.id
        WHERE ti.id = ?`,
      [instId]
    );
    if (!inst) return res.status(404).json({ error: 'Attempt not found' });

    const [questions] = await pool.execute(
      `SELECT q.id AS questionId, q.type, q.text, r.selected_option, r.answer_text
         FROM test_questions q
    LEFT JOIN test_responses r ON r.question_id = q.id AND r.instance_id = ?
        WHERE q.test_id = ?
        ORDER BY q.position`,
      [instId, inst.testId]
    );

    for (let q of questions) {
      if (q.type === 'mcq') {
        const [opts] = await pool.execute(
          `SELECT option_text, is_correct
             FROM question_options
            WHERE question_id = ?
            ORDER BY position`,
          [q.questionId]
        );
        q.options = opts.map(o => o.option_text);
        q.correctAnswer = opts.findIndex(o => o.is_correct === 1);
      } else {
        q.options = [];
        q.correctAnswer = null;
      }
    }

    res.json({ instance: inst, questions });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Failed to fetch attempt details' });
  }
};


exports.assignScoreToAttempt = async (req, res) => {
  const instId = req.params.id;
  const { score } = req.body;
  try {
    await pool.execute(
      `UPDATE test_instances SET score = ?, submitted_at = NOW() WHERE id = ?`,
      [score, instId]
    );
    res.json({ success: true });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Failed to save score' });
  }
};


exports.getTestForEditing = async (req, res) => {
  const testId = req.params.id;
  try {
    const [[test]] = await pool.execute(
      `SELECT id, category, title FROM tests WHERE id = ?`,
      [testId]
    );
    if (!test) return res.status(404).json({ error: 'Not found' });

    const [questions] = await pool.execute(
      `SELECT id, type, text FROM test_questions WHERE test_id = ? ORDER BY position`,
      [testId]
    );

    for (let q of questions) {
      if (q.type === 'mcq') {
        const [opts] = await pool.execute(
          `SELECT option_text, is_correct FROM question_options WHERE question_id = ? ORDER BY position`,
          [q.id]
        );
        q.options = opts.map(o => o.option_text);
        q.correctAnswer = opts.findIndex(o => o.is_correct === 1);
      } else {
        q.options = [];
        q.correctAnswer = null;
      }
    }

    res.json({ ...test, questions });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch test' });
  }
};



exports.updateTest = async (req, res) => {
  const testId = req.params.id;
  const { category, title, questions } = req.body;
  const conn = await pool.getConnection();

  try {
    await conn.beginTransaction();

    await conn.execute(
      `UPDATE tests SET category = ?, title = ?, updated_at = NOW() WHERE id = ?`,
      [category, title, testId]
    );

    await conn.execute(
      `DELETE o FROM question_options o JOIN test_questions q ON q.id = o.question_id WHERE q.test_id = ?`,
      [testId]
    );
    await conn.execute(`DELETE FROM test_questions WHERE test_id = ?`, [testId]);

    for (let i = 0; i < questions.length; i++) {
      const q = questions[i];
      const [{ insertId: qId }] = await conn.execute(
        `INSERT INTO test_questions (test_id, type, text, position) VALUES (?, ?, ?, ?)`,
        [testId, q.type, q.text, i]
      );
      if (q.type === 'mcq') {
        for (let j = 0; j < q.options.length; j++) {
          await conn.execute(
            `INSERT INTO question_options (question_id, option_text, is_correct, position)
             VALUES (?, ?, ?, ?)`,
            [qId, q.options[j], q.correctAnswer === j ? 1 : 0, j]
          );
        }
      }
    }

    await conn.commit();
    res.json({ id: testId });
  } catch (err) {
    await conn.rollback();
    console.error(err);
    res.status(500).json({ error: 'Failed to update test' });
  } finally {
    conn.release();
  }
};


exports.deleteTest = async (req, res) => {
  try {
    const [{ affectedRows }] = await pool.execute(
      `DELETE FROM tests WHERE id = ?`,
      [req.params.id]
    );
    if (!affectedRows) return res.status(404).json({ error: 'Not found' });
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to delete test' });
  }
};


exports.generateQuickLink = async (req, res) => {
  const testId = req.params.id;
  try {
    const [rows] = await pool.execute(
      `SELECT token FROM quick_links WHERE test_id = ? LIMIT 1`,
      [testId]
    );

    let token = rows.length ? rows[0].token : uuidv4();
    if (!rows.length) {
      await pool.execute(
        `INSERT INTO quick_links (token, test_id, created_at) VALUES (?, ?, NOW())`,
        [token, testId]
      );
    }

    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
    res.json({ link: `${frontendUrl}/tests/launch/${token}` });
  } catch (err) {
    console.error('Quick-link error', err);
    res.status(500).json({ error: 'Failed to generate or fetch quick-link' });
  }
};


exports.launchTestByToken = async (req, res) => {
  const token = req.params.token;
  try {
    const [[link]] = await pool.execute(
      `SELECT test_id FROM quick_links WHERE token = ?`,
      [token]
    );
    if (!link) return res.status(404).json({ error: 'Invalid link' });
    const testId = link.test_id;

    const [[test]] = await pool.execute(
      `SELECT id, category, title FROM tests WHERE id = ?`,
      [testId]
    );
    const [questions] = await pool.execute(
      `SELECT id, type, text FROM test_questions WHERE test_id = ? ORDER BY position`,
      [testId]
    );
    for (let q of questions) {
      if (q.type === 'mcq') {
        const [opts] = await pool.execute(
          `SELECT option_text FROM question_options WHERE question_id = ? ORDER BY position`,
          [q.id]
        );
        q.options = opts.map(o => o.option_text);
      } else {
        q.options = [];
      }
    }

    res.json({ ...test, questions });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch launch data' });
  }
};


exports.validateLaunchInfo = async (req, res) => {
  const token = req.params.token;
  const { email, jobPost } = req.query;

  try {
    const [[link]] = await pool.execute(
      `SELECT test_id FROM quick_links WHERE token = ?`,
      [token]
    );
    if (!link) return res.status(404).json({ error: 'Invalid link' });

    const [[test]] = await pool.execute(
      `SELECT category FROM tests WHERE id = ?`,
      [link.test_id]
    );

    if (test.category === 'promotion') {
      const [emps] = await pool.execute(
        `SELECT id FROM employees WHERE email = ?`,
        [email]
      );
      if (!emps.length) return res.status(404).json({ error: 'Employee not found' });
    } else {
      if (!jobPost) return res.status(400).json({ error: 'jobPost required' });
      const [[job]] = await pool.execute(
        `SELECT id FROM job_posts WHERE title = ?`,
        [jobPost]
      );
      if (!job) return res.status(404).json({ error: 'Job post not found' });

      const [apps] = await pool.execute(
        `SELECT id FROM applicants WHERE email = ? AND job_id = ?`,
        [email, job.id]
      );
      if (!apps.length) return res.status(404).json({ error: 'Application not found' });
    }

    const [done] = await pool.execute(
      `SELECT id FROM test_instances WHERE token = ? AND email = ?`,
      [token, email]
    );
    if (done.length) return res.status(409).json({ error: 'Already attempted' });

    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Validation failed' });
  }
};



exports.startTestSession = async (req, res) => {
  const token = req.params.token;
  const { full_name, email, job_post } = req.body;

  try {
    const [result] = await pool.execute(
      `INSERT INTO test_instances
         (token, full_name, email, job_post, started_at)
       VALUES (?, ?, ?, ?, NOW())`,
      [token, full_name, email, job_post || null]
    );

    res.json({ id: result.insertId });
  } catch (err) {
    console.error('Failed to start test:', err);
    res.status(500).json({ error: 'Failed to start test' });
  }
};

exports.submitAnswers = async (req, res) => {
  const token = req.params.token;
  const { answers } = req.body;
  const conn = await pool.getConnection();

  try {
    await conn.beginTransaction();

    // Get the latest instance for this token
    const [[instance]] = await conn.execute(
      `SELECT id FROM test_instances
         WHERE token = ?
        ORDER BY started_at DESC
        LIMIT 1`,
      [token]
    );

    if (!instance) {
      await conn.rollback();
      return res.status(404).json({ error: 'Session not found' });
    }

    const instanceId = instance.id;

    // Insert each answer
    for (const [questionId, val] of Object.entries(answers)) {
      if (typeof val === 'number') {
        // Multiple-choice answer (index)
        await conn.execute(
          `INSERT INTO test_responses (instance_id, question_id, selected_option)
           VALUES (?, ?, ?)`,
          [instanceId, questionId, val]
        );
      } else {
        // Text answer
        await conn.execute(
          `INSERT INTO test_responses (instance_id, question_id, answer_text)
           VALUES (?, ?, ?)`,
          [instanceId, questionId, val]
        );
      }
    }

    // Mark the test as submitted
    await conn.execute(
      `UPDATE test_instances SET submitted_at = NOW() WHERE id = ?`,
      [instanceId]
    );

    await conn.commit();
    res.json({ success: true });
  } catch (err) {
    await conn.rollback();
    console.error('Failed to submit answers:', err);
    res.status(500).json({ error: 'Failed to submit answers' });
  } finally {
    conn.release();
  }
};


