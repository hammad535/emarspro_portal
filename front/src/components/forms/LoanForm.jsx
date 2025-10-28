import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowLeft } from '@fortawesome/free-solid-svg-icons';
import './FormStyle.css';

const LoanForm = () => {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        oneYearCompleted: '',
        fullName: '',
        employeeId: '',
        department: '',
        managerName: '',
        loanAmount: '',
        reason: '',
        repaymentPlan: '',
    });

    const [errors, setErrors] = useState({});
    const [message, setMessage] = useState('');
    const [messageType, setMessageType] = useState('');
    const [loading, setLoading] = useState(false);

    const nameRegex = /^[A-Za-z\s]+$/;
    const numberRegex = /^[0-9]+$/;

    const validate = () => {
        const newErrors = {};
        if (!nameRegex.test(formData.fullName)) newErrors.fullName = 'Only letters allowed';
        if (!numberRegex.test(formData.employeeId)) newErrors.employeeId = 'Only numbers allowed';
        if (!nameRegex.test(formData.department)) newErrors.department = 'Only letters allowed';
        if (!nameRegex.test(formData.managerName)) newErrors.managerName = 'Only letters allowed';
        if (!numberRegex.test(formData.loanAmount)) newErrors.loanAmount = 'Only numbers allowed';
        if (!formData.reason.trim()) newErrors.reason = 'Required';
        if (!formData.repaymentPlan.trim()) newErrors.repaymentPlan = 'Required';
        return newErrors;
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage('');
        setMessageType('');
        setErrors({});
        setLoading(true);

        const validationErrors = validate();
        setErrors(validationErrors);
        if (Object.keys(validationErrors).length > 0) {
            setLoading(false);
            return;
        }

        try {
            const response = await fetch('http://localhost:5000/api/forms/loan', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });

            const result = await response.json();
            setLoading(false);

            if (response.ok) {
                setMessage('✅ Loan request submitted successfully!');
                setMessageType('success');
                setFormData({
                    oneYearCompleted: '',
                    fullName: '',
                    employeeId: '',
                    department: '',
                    managerName: '',
                    loanAmount: '',
                    reason: '',
                    repaymentPlan: '',
                });
            } else {
                setMessage(result.message || '❌ Submission failed.');
                setMessageType('error');
            }
        } catch (error) {
            setLoading(false);
            setMessage('❌ Network error: Please try again later.');
            setMessageType('error');
        }

        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    return (
        <div className="container py-4 form-container">
            <button className="btn btn-outline-secondary mb-4" onClick={() => navigate('/forms')}>
                <FontAwesomeIcon icon={faArrowLeft} /> Back to Forms
            </button>

            <h3 className="mb-4 text-center">🏦 Personal Loan Request Form</h3>

            {message && (
                <div className={`alert alert-${messageType === 'success' ? 'success' : 'danger'}`} role="alert">
                    {message}
                </div>
            )}

            <form onSubmit={handleSubmit}>
                <div className="row">
                    {/* One Year Completed */}
                    <div className="col-md-12 mb-3">
                        <label className="form-label fw-semibold">Have You Completed 1 Year in the Company? *</label>
                        <select
                            name="oneYearCompleted"
                            className="form-select"
                            value={formData.oneYearCompleted}
                            onChange={handleChange}
                            required
                        >
                            <option value="">Select</option>
                            <option>Yes</option>
                            <option>No</option>
                        </select>
                    </div>

                    {[
                        { label: 'Full Name', name: 'fullName' },
                        { label: 'Employee ID', name: 'employeeId' },
                        { label: 'Department', name: 'department' },
                        { label: 'Reporting Manager\'s Name', name: 'managerName' },
                        { label: 'Loan Request Amount', name: 'loanAmount' },
                        { label: 'Reason for the Loan', name: 'reason' },
                        { label: 'Preferred Repayment Plan', name: 'repaymentPlan' },
                    ].map((field, idx) => (
                        <div className="col-md-6 mb-3" key={idx}>
                            <label className="form-label fw-semibold">{field.label} *</label>
                            <input
                                type="text"
                                name={field.name}
                                className={`form-control ${errors[field.name] ? 'is-invalid' : ''}`}
                                value={formData[field.name]}
                                onChange={handleChange}
                                required
                            />
                            {errors[field.name] && (
                                <div className="invalid-feedback">{errors[field.name]}</div>
                            )}
                        </div>
                    ))}
                </div>

                <div className="text-end">
                    <button type="submit" className="btn btn-success px-4" disabled={loading}>
                        {loading ? 'Submitting...' : 'Submit Request'}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default LoanForm;
