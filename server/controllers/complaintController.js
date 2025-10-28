// controllers/complaintController.js
const db = require('../db');
const nodemailer = require('nodemailer');

exports.submitComplaint = async (req, res) => {
    const {
        date, fullName, employeeCode, department, position,
        contactNumber, email, complaintDetails, incidentDateTime,
        location, resolution, acknowledge
    } = req.body;

    const sql = `
    INSERT INTO complaints
    (date, full_name, employee_code, department, position,
    contact_number, email, complaint_details, incident_date_time,
    location, resolution, acknowledge)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `;

    db.query(sql, [
        date, fullName, employeeCode, department, position,
        contactNumber, email, complaintDetails, incidentDateTime,
        location, resolution, acknowledge
    ], async (err) => {
        if (err) return res.status(500).json({ message: 'Failed to save complaint.' });

        const transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASS
            }
        });

        const mailOptions = {
            from: `"eMarspro Portal" <${process.env.EMAIL_USER}>`,
            to: 'hammadabbasi637@gmail.com',
            subject: '📣 New Complaint Form Submitted',
            html: `
        <h4>Complaint from ${fullName}</h4>
        <p><strong>Department:</strong> ${department}</p>
        <p><strong>Issue:</strong> ${complaintDetails}</p>
        <p><strong>Requested Resolution:</strong> ${resolution}</p>
      `
        };

        try {
            await transporter.sendMail(mailOptions);
            res.status(200).json({ message: 'Complaint submitted and email sent.' });
        } catch (error) {
            res.status(500).json({ message: 'Complaint saved, but email failed.' });
        }
    });
};
