import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './FormStyle.css';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowLeft } from '@fortawesome/free-solid-svg-icons';

const ITRequestForm = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    fullName: '',
    employeeId: '',
    lineManager: '',
    department: '',
    requestType: '',
    details: '',
    hardwareSoftwareDetails: '',
    urgency: '',
    requestCategory: '',
    reason: '',
    acknowledge: false,
  });

  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [type, setType] = useState('');
  const [loading, setLoading] = useState(false);

  const nameRegex = /^[A-Za-z\s]+$/;
  const numberRegex = /^[0-9]+$/;

  const validate = () => {
    const newErrors = {};
    if (!nameRegex.test(formData.fullName)) newErrors.fullName = 'Only letters allowed';
    if (!numberRegex.test(formData.employeeId)) newErrors.employeeId = 'Only numbers allowed';
    if (!nameRegex.test(formData.lineManager)) newErrors.lineManager = 'Only letters allowed';
    if (!nameRegex.test(formData.department)) newErrors.department = 'Only letters allowed';
    if (!formData.details.trim()) newErrors.details = 'Details are required';
    if (!formData.hardwareSoftwareDetails.trim()) newErrors.hardwareSoftwareDetails = 'Required';
    if (!formData.reason.trim()) newErrors.reason = 'Reason is required';
    return newErrors;
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    setType('');
    setErrors({});
    setLoading(true);

    const validationErrors = validate();
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      setLoading(false);
      return;
    }

    try {
      const response = await fetch('http://localhost:5000/api/forms/it-request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const result = await response.json();
      setLoading(false);

      if (response.ok) {
        setMessage('✅ IT request submitted successfully!');
        setType('success');
        setFormData({
          fullName: '',
          employeeId: '',
          lineManager: '',
          department: '',
          requestType: '',
          details: '',
          hardwareSoftwareDetails: '',
          urgency: '',
          requestCategory: '',
          reason: '',
          acknowledge: false,
        });
      } else {
        setMessage(result.message || '❌ Submission failed.');
        setType('error');
      }
    } catch (error) {
      setLoading(false);
      setMessage('❌ Network error. Try again later.');
      setType('error');
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="container py-4 form-container">
      <button className="btn btn-outline-secondary mb-4" onClick={() => navigate('/forms')}>
        <FontAwesomeIcon icon={faArrowLeft} /> Back to Forms
      </button>

      <h3 className="mb-4 text-center">💻 IT Equipment Request Form</h3>

      {message && (
        <div className={`alert alert-${type === 'success' ? 'success' : 'danger'}`}>{message}</div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="row">
          {[
            { label: 'Full Name', name: 'fullName' },
            { label: 'Employee ID', name: 'employeeId' },
            { label: 'Line Manager\'s Name', name: 'lineManager' },
            { label: 'Department', name: 'department' },
            { label: 'Details of the Request', name: 'details' },
            { label: 'Hardware/Software Details', name: 'hardwareSoftwareDetails' },
            { label: 'Reason for Request', name: 'reason' }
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
              {errors[field.name] && <div className="invalid-feedback">{errors[field.name]}</div>}
            </div>
          ))}

          <div className="col-md-6 mb-3">
            <label className="form-label fw-semibold">Type of Request *</label>
            <select
              className="form-select"
              name="requestType"
              value={formData.requestType}
              onChange={handleChange}
              required
            >
              <option value="">Select</option>
              <option>Hardware Request</option>
              <option>Software Request</option>
              <option>Technical Support</option>
            </select>
          </div>

          <div className="col-md-6 mb-3">
            <label className="form-label fw-semibold">Urgency *</label>
            <select
              className="form-select"
              name="urgency"
              value={formData.urgency}
              onChange={handleChange}
              required
            >
              <option value="">Select</option>
              <option>Yes</option>
              <option>No</option>
            </select>
          </div>

          <div className="col-md-6 mb-4">
            <label className="form-label fw-semibold">Request Category *</label>
            <select
              className="form-select"
              name="requestCategory"
              value={formData.requestCategory}
              onChange={handleChange}
              required
            >
              <option value="">Select</option>
              <option>New Item</option>
              <option>Replacement</option>
            </select>
          </div>

          <div className="col-md-12 mb-3">
            <div className="form-check">
              <input
                type="checkbox"
                className="form-check-input"
                name="acknowledge"
                id="acknowledge"
                checked={formData.acknowledge}
                onChange={handleChange}
                required
              />
              <label className="form-check-label fw-semibold" htmlFor="acknowledge">
                I confirm the information provided is accurate and will be processed by IT based on policy and resource availability.
              </label>
            </div>
          </div>
        </div>

        <div className="text-end">
          <button className="btn btn-info px-4" type="submit" disabled={loading}>
            {loading ? 'Submitting...' : 'Submit IT Request'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default ITRequestForm;
