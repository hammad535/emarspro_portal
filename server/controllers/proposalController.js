// controllers/proposalController.js
const db = require('../db');
const nodemailer = require('nodemailer');

exports.submitProposal = async (req, res) => {
  const {
    fullName, employeeId, department, proposalTitle,
    proposalType, objective, problem, benefits,
    cost, timeline, remarks
  } = req.body;

  const sql = `
    INSERT INTO proposal_forms
    (full_name, employee_id, department, proposal_title, proposal_type, objective, problem, benefits, cost, timeline, remarks)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `;

  db.query(sql, [
    fullName, employeeId, department, proposalTitle,
    proposalType, objective, problem, benefits,
    cost, timeline, remarks
  ], async (err) => {
    if (err) return res.status(500).json({ message: 'Failed to save proposal.' });

    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
      }
    });

    const mailOptions = {
      from: `"eMarspro Portal" <${process.env.EMAIL_USER}>`,
      to: 'sarmadahmad97@gmail.com',
      subject: '📄 New Proposal Form Submission',
      html: `
        <h4>Proposal Details</h4>
        <p><strong>Name:</strong> ${fullName}</p>
        <p><strong>Title:</strong> ${proposalTitle}</p>
        <p><strong>Type:</strong> ${proposalType}</p>
        <p><strong>Cost:</strong> ${cost}</p>
        <p><strong>Timeline:</strong> ${timeline}</p>
        <p><strong>Remarks:</strong> ${remarks}</p>
      `
    };

    try {
      await transporter.sendMail(mailOptions);
      res.status(200).json({ message: 'Proposal submitted and email sent.' });
    } catch (error) {
      res.status(500).json({ message: 'Proposal saved, but email failed.' });
    }
  });
};
