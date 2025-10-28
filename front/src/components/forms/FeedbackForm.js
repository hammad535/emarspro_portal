import React, { useState } from 'react';
import './FormStyle.css';

const FeedbackForm = () => {
  const [formData, setFormData] = useState({
    date: '',
    fullName: '',
    employeeId: '',
    department: '',
    position: '',
    contactNumber: '',
    email: '',
    feedbackType: '',
    purpose: '',
    detailedFeedback: '',
    acknowledge: false,
    suggestions: '',
  });

  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.date) newErrors.date = 'Date is required';
    if (!formData.fullName) newErrors.fullName = 'Full Name is required';
    if (!formData.employeeId) newErrors.employeeId = 'Employee ID is required';
    if (!formData.department) newErrors.department = 'Department/Team is required';
    if (!formData.position) newErrors.position = 'Position/Role is required';
    if (!/^\d{10,15}$/.test(formData.contactNumber)) newErrors.contactNumber = 'Valid contact number is required';
    if (!/\S+@\S+\.\S+/.test(formData.email)) newErrors.email = 'Valid email is required';
    if (!formData.feedbackType) newErrors.feedbackType = 'Feedback type is required';
    if (!formData.purpose) newErrors.purpose = 'Purpose is required';
    if (!formData.detailedFeedback) newErrors.detailedFeedback = 'Detailed feedback is required';
    if (!formData.acknowledge) newErrors.acknowledge = 'You must confirm the feedback is truthful';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    alert('Form ready for submission (backend integration pending).');
  };

  return (
    <div className="container py-4 form-container">
      <h3 className="mb-4 text-center">📝 Feedback Form</h3>
      <form onSubmit={handleSubmit}>
        <div className="row">
          {[
            { label: 'Date', name: 'date', type: 'date' },
            { label: 'Full Name', name: 'fullName' },
            { label: 'Employee ID', name: 'employeeId' },
            { label: 'Department/Team', name: 'department' },
            { label: 'Position/Role', name: 'position' },
            { label: 'Contact Number', name: 'contactNumber' },
            { label: 'Email Address', name: 'email', type: 'email' },
            { label: 'Feedback Type (e.g., Departmental, Environmental)', name: 'feedbackType' },
            { label: 'Purpose of your Feedback', name: 'purpose' },
            { label: 'Detailed Feedback (include examples)', name: 'detailedFeedback' },
            { label: 'Suggestions for Improvement (optional)', name: 'suggestions' },
          ].map((field, idx) => (
            <div className="col-md-6 mb-3" key={idx}>
              <label className="form-label fw-semibold">{field.label} {field.name !== 'suggestions' && '*'}</label>
              <input
                type={field.type || 'text'}
                name={field.name}
                className="form-control"
                value={formData[field.name]}
                onChange={handleChange}
                required={field.name !== 'suggestions'}
              />
              {errors[field.name] && <small className="text-danger">{errors[field.name]}</small>}
            </div>
          ))}

          <div className="col-md-12 mb-3">
            <div className="form-check">
              <input
                type="checkbox"
                className="form-check-input"
                name="acknowledge"
                id="acknowledge"
                checked={formData.acknowledge}
                onChange={handleChange}
              />
              <label className="form-check-label fw-semibold" htmlFor="acknowledge">
                I confirm that the feedback provided is truthful and shared with the intention of improving the organization.
              </label>
              {errors.acknowledge && <div className="text-danger">{errors.acknowledge}</div>}
            </div>
          </div>
        </div>

        <div className="text-end">
          <button className="btn btn-success px-4" type="submit">
            Submit Feedback
          </button>
        </div>
      </form>
    </div>
  );
};

export default FeedbackForm;
