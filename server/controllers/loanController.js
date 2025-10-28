const db = require('../db');
const nodemailer = require('nodemailer');

exports.submitLoanRequest = async (req, res) => {
    const {
        oneYearCompleted,
        fullName,
        employeeId,
        department,
        managerName,
        loanAmount,
        reason,
        repaymentPlan
    } = req.body;

    const sql = `
    INSERT INTO loan_requests
    (one_year_completed, full_name, employee_id, department, manager_name, loan_amount, reason, repayment_plan)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `;

    db.query(sql, [
        oneYearCompleted, fullName, employeeId, department,
        managerName, loanAmount, reason, repaymentPlan
    ], async (err) => {
        if (err) return res.status(500).json({ message: 'Failed to save loan request.' });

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
            subject: '📨 New Personal Loan Request',
            html: `<p><strong>Name:</strong> ${fullName}<br/><strong>Amount:</strong> ${loanAmount}</p>`
        };

        try {
            await transporter.sendMail(mailOptions);
            res.status(200).json({ message: 'Loan request submitted and email sent.' });
        } catch (error) {
            res.status(500).json({ message: 'Loan saved, but email failed.' });
        }
    });
};
