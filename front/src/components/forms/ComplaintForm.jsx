import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './FormStyle.css';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowLeft } from '@fortawesome/free-solid-svg-icons';

const ComplaintForm = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    date: '',
    fullName: '',
    employeeCode: '',
    department: '',
    position: '',
    contactNumber: '',
    email: '',
    complaintDetails: '',
    incidentDateTime: '',
    location: '',
    resolution: '',
    acknowledge: false,
  });

  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [type, setType] = useState('');
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const newErrors = {};
    const nameRegex = /^[A-Za-z\s]+$/;
    const numberRegex = /^[0-9]+$/;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!nameRegex.test(formData.fullName)) newErrors.fullName = 'Only letters allowed';
    if (!numberRegex.test(formData.employeeCode)) newErrors.employeeCode = 'Only numbers allowed';
    if (!nameRegex.test(formData.department)) newErrors.department = 'Only letters allowed';
    if (!nameRegex.test(formData.position)) newErrors.position = 'Only letters allowed';
    if (!numberRegex.test(formData.contactNumber)) newErrors.contactNumber = 'Only numbers allowed';
    if (!emailRegex.test(formData.email)) newErrors.email = 'Invalid email address';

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
    setLoading(true);

    const validationErrors = validate();
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      setLoading(false);
      return;
    }

    try {
      const response = await fetch('http://localhost:5000/api/forms/complaint', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const result = await response.json();
      setLoading(false);

      if (response.ok) {
        setMessage('✅ Complaint submitted successfully!');
        setType('success');
        setFormData({
          date: '',
          fullName: '',
          employeeCode: '',
          department: '',
          position: '',
          contactNumber: '',
          email: '',
          complaintDetails: '',
          incidentDateTime: '',
          location: '',
          resolution: '',
          acknowledge: false,
        });
        setErrors({});
      } else {
        setMessage(result.message || '❌ Submission failed.');
        setType('error');
      }
    } catch (error) {
      setMessage('❌ Network error. Try again later.');
      setType('error');
      setLoading(false);
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="container py-4 form-container">
      <button className="btn btn-outline-secondary mb-4" onClick={() => navigate('/forms')}>
        <FontAwesomeIcon icon={faArrowLeft} /> Back to Forms
      </button>

      <h3 className="mb-4 text-center">📣 Complaint Form</h3>

      {message && (
        <div className={`alert alert-${type === 'success' ? 'success' : 'danger'}`}>{message}</div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="row">
          {[
            { label: 'Date', name: 'date', type: 'date' },
            { label: 'Full Name', name: 'fullName' },
            { label: 'Employee Code', name: 'employeeCode' },
            { label: 'Department/Team', name: 'department' },
            { label: 'Position/Role', name: 'position' },
            { label: 'Contact Number', name: 'contactNumber' },
            { label: 'Email Address', name: 'email', type: 'email' },
            { label: 'Complaint Details', name: 'complaintDetails' },
            { label: 'Date and Time of Incident', name: 'incidentDateTime' },
            { label: 'Location of Incident', name: 'location' },
            { label: 'Requested Resolution', name: 'resolution' },
          ].map((field, idx) => (
            <div className="col-md-6 mb-3" key={idx}>
              <label className="form-label fw-semibold">{field.label} *</label>
              <input
                type={field.type || 'text'}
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
                I confirm the information provided is accurate and truthful.
              </label>
            </div>
          </div>
        </div>

        <div className="text-end">
          <button className="btn btn-danger px-4" type="submit" disabled={loading}>
            {loading ? 'Submitting...' : 'Submit Complaint'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default ComplaintForm;
