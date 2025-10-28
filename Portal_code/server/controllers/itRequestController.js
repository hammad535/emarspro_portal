const db = require('../db');
const nodemailer = require('nodemailer');

exports.submitITRequest = async (req, res) => {
    const {
        fullName, employeeId, lineManager, department,
        requestType, details, hardwareSoftwareDetails,
        urgency, requestCategory, reason, acknowledge
    } = req.body;

    const sql = `
    INSERT INTO it_requests
    (full_name, employee_id, line_manager, department, request_type,
     details, hardware_software_details, urgency, request_category, reason, acknowledge)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `;

    db.query(sql, [
        fullName, employeeId, lineManager, department, requestType,
        details, hardwareSoftwareDetails, urgency, requestCategory, reason, acknowledge
    ], async (err) => {
        if (err) return res.status(500).json({ message: 'Failed to save IT request.' });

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
            subject: '💻 New IT Equipment Request Submitted',
            html: `
        <h4>New IT Request</h4>
        <p><strong>Name:</strong> ${fullName}</p>
        <p><strong>Type:</strong> ${requestType}</p>
        <p><strong>Urgency:</strong> ${urgency}</p>
        <p><strong>Reason:</strong> ${reason}</p>
      `
        };

        try {
            await transporter.sendMail(mailOptions);
            res.status(200).json({ message: 'IT request submitted and email sent.' });
        } catch (error) {
            res.status(500).json({ message: 'Request saved, but email failed.' });
        }
    });
};
