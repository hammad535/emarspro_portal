import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './FormStyle.css';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowLeft } from '@fortawesome/free-solid-svg-icons';

const ProposalForm = () => {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        fullName: '',
        employeeId: '',
        department: '',
        proposalTitle: '',
        proposalType: '',
        objective: '',
        problem: '',
        benefits: '',
        cost: '',
        timeline: '',
        remarks: '',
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
        if (!formData.proposalTitle.trim()) newErrors.proposalTitle = 'Required';
        if (!formData.proposalType) newErrors.proposalType = 'Please select a type';
        if (!formData.objective.trim()) newErrors.objective = 'Required';
        if (!formData.problem.trim()) newErrors.problem = 'Required';
        if (!formData.benefits.trim()) newErrors.benefits = 'Required';
        if (!numberRegex.test(formData.cost)) newErrors.cost = 'Only numbers allowed';
        if (!numberRegex.test(formData.timeline)) newErrors.timeline = 'Only numbers allowed';
        if (!formData.remarks.trim()) newErrors.remarks = 'Required';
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
            const response = await fetch('http://localhost:5000/api/forms/proposal', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });

            const result = await response.json();
            setLoading(false);

            if (response.ok) {
                setMessage('✅ Proposal submitted successfully! Thank you for your contribution.');
                setMessageType('success');
                setFormData({
                    fullName: '',
                    employeeId: '',
                    department: '',
                    proposalTitle: '',
                    proposalType: '',
                    objective: '',
                    problem: '',
                    benefits: '',
                    cost: '',
                    timeline: '',
                    remarks: '',
                });
            } else {
                setMessage(result.message || '❌ Submission failed. Please check your input.');
                setMessageType('error');
            }
        } catch (error) {
            setLoading(false);
            setMessage('❌ Network error: Unable to submit the form. Please try again later.');
            setMessageType('error');
        }

        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    return (
        <div className="container py-4 form-container">
            <button
                className="btn btn-outline-secondary mb-4"
                onClick={() => navigate('/forms')}
            >
                <FontAwesomeIcon icon={faArrowLeft} /> Back to Forms
            </button>

            <h3 className="mb-4 text-center">📝 Proposal Form - Together We Grow</h3>

            {message && (
                <div className={`alert alert-${messageType === 'success' ? 'success' : 'danger'}`} role="alert">
                    {message}
                </div>
            )}

            <form onSubmit={handleSubmit}>
                <div className="row">
                    {[
                        { label: 'Full Name', name: 'fullName' },
                        { label: 'Employee ID', name: 'employeeId' },
                        { label: 'Department', name: 'department' },
                        { label: 'Title of the Proposal', name: 'proposalTitle' },
                        { label: 'Objective of the Proposal', name: 'objective' },
                        { label: 'What problem does this address?', name: 'problem' },
                        { label: 'Key benefits?', name: 'benefits' },
                        { label: 'Estimated Costs', name: 'cost' },
                        { label: 'Timeline for Completion', name: 'timeline' },
                        { label: 'Remarks', name: 'remarks' },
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

                    <div className="col-md-12 mb-4">
                        <label className="form-label fw-semibold">
                            Type of Proposal/Initiative *
                        </label>
                        <select
                            name="proposalType"
                            className={`form-select ${errors.proposalType ? 'is-invalid' : ''}`}
                            value={formData.proposalType}
                            onChange={handleChange}
                            required
                        >
                            <option value="">Select Type</option>
                            <option>Cost-Saving</option>
                            <option>Workplace Improvement</option>
                            <option>Operational Efficiency</option>
                            <option>Employee Engagement</option>
                            <option>Other</option>
                        </select>
                        {errors.proposalType && (
                            <div className="invalid-feedback">{errors.proposalType}</div>
                        )}
                    </div>
                </div>

                <div className="text-end">
                    <button type="submit" className="btn btn-success px-4" disabled={loading}>
                        {loading ? 'Submitting...' : 'Submit Proposal'}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default ProposalForm;
