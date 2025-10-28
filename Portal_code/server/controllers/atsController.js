// controllers/atsController.js

require('dotenv').config();
const fs = require('fs');
const path = require('path');
const pdfParse = require('pdf-parse');
const mammoth = require('mammoth');
const axios = require('axios');
const pool = require('../db');

// Utility to extract text from file
const extractTextFromFile = async (filePath, ext) => {
  if (ext === '.pdf') {
    const data = await pdfParse(fs.readFileSync(filePath));
    return data.text;
  } else if (ext === '.docx') {
    const { value } = await mammoth.extractRawText({ path: filePath });
    return value;
  } else {
    throw new Error('Unsupported file format');
  }
};

// Upload CV
exports.uploadCV = async (req, res) => {
  const { job_id, keywords } = req.body;
  if (!job_id || !keywords) return res.status(400).json({ error: 'Missing job_id or keywords' });

  const keywordList = keywords.split(',').map(k => k.trim().toLowerCase()).filter(Boolean);
  const { filename, originalname, path: filePath } = req.file;
  const ext = path.extname(originalname).toLowerCase();

  let rawText;
  try {
    rawText = await extractTextFromFile(filePath, ext);
  } catch (e) {
    console.error('Text extraction failed:', e);
    return res.status(500).json({ error: 'Failed to extract text' });
  }

  const lower = rawText.toLowerCase();
  const matches = keywordList.some(k => lower.includes(k));
  const resume_url = `/uploads/cv/${filename}`;

  let parsed;
  try {
    const groqResp = await axios.post(
      'https://api.groq.com/openai/v1/chat/completions',
      {
        model: 'llama-3.3-70b-versatile',
        messages: [
          {
            role: 'system',
            content: 'You are a JSON extractor. Extract only the JSON object—no fences— with fields: name,email,phone,experience,skills.'
          },
          { role: 'user', content: rawText }
        ],
        temperature: 0
      },
      {
        headers: {
          'Authorization': `Bearer ${process.env.GROQ_API_KEY}`,
          'Content-Type': 'application/json'
        }
      }
    );
    parsed = JSON.parse(groqResp.data.choices[0].message.content.trim());
  } catch (e) {
    console.error('Groq parsing failed:', e.response?.data || e.message);
    return res.status(500).json({ error: 'Failed to parse CV via Groq' });
  }

  const { name, email, phone, experience, skills } = parsed;
  const status = matches ? 'On-Hold' : 'Rejected';

  try {
    const [result] = await pool.execute(
      `INSERT INTO applicants (name, email, phone, experience, skills, job_id, resume_url, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [name, email, phone, experience, skills, job_id, resume_url, status]
    );

    return res.json({
      id: result.insertId, name, email, phone, experience, skills, job_id, resume_url,
      status, irrelevant: !matches, ...(matches ? {} : { keywords: keywordList })
    });
  } catch (e) {
    console.error('DB insert failed:', e);
    return res.status(500).json({ error: 'Failed to create applicant' });
  }
};

// Get all applicants
exports.getApplicants = async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM applicants ORDER BY created_at DESC');
  res.json(rows);
};

// Create applicant (manual)
exports.createApplicant = async (req, res) => {
  const { name, email, phone, experience, skills, job_id, resume_url } = req.body;
  const [result] = await pool.execute(
    `INSERT INTO applicants (name, email, phone, experience, skills, job_id, resume_url)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [name, email, phone, experience, skills, job_id, resume_url]
  );
  res.json({ id: result.insertId, ...req.body });
};

// Update applicant status
exports.updateStatus = async (req, res) => {
  const { status } = req.body;
  await pool.execute(
    `UPDATE applicants SET status = ?, updated_at = NOW() WHERE id = ?`,
    [status, req.params.id]
  );
  res.json({ id: req.params.id, status });
};

// Schedule interview
exports.scheduleInterview = async (req, res) => {
  let { interview_time, meeting_link } = req.body;
  const dt = new Date(interview_time);
  if (isNaN(dt)) return res.status(400).json({ error: 'Invalid interview_time' });

  const pad = n => n.toString().padStart(2, '0');
  const mysqlDatetime =
    `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())} ` +
    `${pad(dt.getHours())}:${pad(dt.getMinutes())}:${pad(dt.getSeconds())}`;

  try {
    await pool.execute(
      `UPDATE applicants SET interview_time=?, meeting_link=?, updated_at=NOW() WHERE id=?`,
      [mysqlDatetime, meeting_link, req.params.id]
    );
    res.json({ id: req.params.id, interview_time: mysqlDatetime, meeting_link });
  } catch (e) {
    console.error('Interview update failed', e);
    res.status(500).json({ error: 'Database error' });
  }
};

// Save feedback/decision
exports.saveFeedback = async (req, res) => {
  const {
    hr_comments, interviewer_comments,
    final_decision, rejection_reason, offer_details
  } = req.body;

  await pool.execute(
    `UPDATE applicants SET
       hr_comments=?, interviewer_comments=?,
       final_decision=?, rejection_reason=?, offer_details=?,
       updated_at=NOW()
     WHERE id=?`,
    [hr_comments, interviewer_comments, final_decision, rejection_reason, offer_details, req.params.id]
  );
  res.json({ id: req.params.id, ...req.body });
};

// Delete applicant and CV
exports.deleteApplicant = async (req, res) => {
  const id = req.params.id;
  try {
    const [rows] = await pool.execute(
      'SELECT resume_url FROM applicants WHERE id = ?',
      [id]
    );
    if (!rows.length) return res.status(404).json({ error: 'Applicant not found' });

    const filePath = path.join(__dirname, '../uploads/cv', path.basename(rows[0].resume_url));
    try {
      await fs.promises.unlink(filePath);
    } catch (fsErr) {
      if (fsErr.code !== 'ENOENT') console.error('Error deleting CV file:', fsErr);
    }

    await pool.execute('DELETE FROM applicants WHERE id = ?', [id]);
    res.json({ success: true });
  } catch (e) {
    console.error('Failed to delete applicant:', e);
    res.status(500).json({ error: 'Failed to delete applicant' });
  }
};

// Download CV
exports.downloadCV = async (req, res) => {
  const id = req.params.id;
  try {
    const [rows] = await pool.execute(
      'SELECT resume_url, name FROM applicants WHERE id = ?',
      [id]
    );
    if (!rows.length) return res.status(404).json({ error: 'Applicant not found' });

    const { resume_url, name } = rows[0];
    const filePath = path.join(__dirname, '../uploads/cv', path.basename(resume_url));
    const stat = await fs.promises.stat(filePath);

    res.writeHead(200, {
      'Content-Type': 'application/pdf',
      'Content-Length': stat.size,
      'Content-Disposition': `inline; filename="${name.trim().replace(/\s+/g, '_')}-cv.pdf"`,
    });

    fs.createReadStream(filePath).pipe(res).on('error', err => {
      console.error('Stream error:', err);
      if (!res.headersSent) res.status(500).end('Server error');
    });
  } catch (e) {
    console.error('Error in download route:', e);
    if (!res.headersSent) res.status(500).json({ error: 'Server error' });
  }
};
