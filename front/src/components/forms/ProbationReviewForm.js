import React, { useState } from 'react';
import './FormStyle.css';

const ratingOptions = [
  'Unsatisfactory',
  'Needs Improvement',
  'Meets Expectation',
  'Above Average',
  'Superior',
];

const categories = [
  'Client Service Skills/Communication',
  'Job Knowledge',
  'Quality of Work',
  'Quantity of Work',
  'Judgement and Decision Making',
  'Initiative/Creativity',
  'Team Work Skills',
  'Work Ethics',
  'Professional Conduct',
  'Attendance/Reliability',
];

const ProbationReviewForm = () => {
  const [formData, setFormData] = useState({
    name: '',
    employeeId: '',
    jobTitle: '',
    dateOfJoining: '',
    department: '',
    manager: '',
    reviewFrom: '',
    reviewTo: '',
    evaluatorName: '',
    ratings: {},
    remarks: {},
  });

  const [errors, setErrors] = useState({});

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleRatingChange = (category, value) => {
    setFormData((prev) => ({
      ...prev,
      ratings: { ...prev.ratings, [category]: value },
    }));
  };

  const handleRemarksChange = (category, value) => {
    setFormData((prev) => ({
      ...prev,
      remarks: { ...prev.remarks, [category]: value },
    }));
  };

  const validate = () => {
    const newErrors = {};
    const requiredFields = [
      'name',
      'employeeId',
      'jobTitle',
      'dateOfJoining',
      'department',
      'manager',
      'reviewFrom',
      'reviewTo',
      'evaluatorName',
    ];
    requiredFields.forEach((field) => {
      if (!formData[field]) newErrors[field] = 'This field is required';
    });

    categories.forEach((cat) => {
      if (!formData.ratings[cat]) {
        newErrors[`ratings-${cat}`] = 'Rating required';
      }
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    alert('Probation review form ready for backend integration.');
  };

  return (
    <div className="container py-4 form-container">
      <h3 className="mb-4 text-center">📝 Employee Probation Review</h3>
      <form onSubmit={handleSubmit}>
        <div className="row">
          {[
            { label: 'Name', name: 'name' },
            { label: 'Employee ID', name: 'employeeId' },
            { label: 'Job Title', name: 'jobTitle' },
            { label: 'Date of Joining', name: 'dateOfJoining', type: 'date' },
            { label: 'Department', name: 'department' },
            { label: 'Manager', name: 'manager' },
            { label: 'Review From', name: 'reviewFrom', type: 'date' },
            { label: 'Review To', name: 'reviewTo', type: 'date' },
            { label: 'Evaluator Name', name: 'evaluatorName' },
          ].map((field, idx) => (
            <div className="col-md-6 mb-3" key={idx}>
              <label className="form-label fw-semibold">{field.label} *</label>
              <input
                type={field.type || 'text'}
                name={field.name}
                className="form-control"
                value={formData[field.name]}
                onChange={handleInputChange}
              />
              {errors[field.name] && (
                <small className="text-danger">{errors[field.name]}</small>
              )}
            </div>
          ))}
        </div>

        <h5 className="mt-4 mb-3">First Month Review</h5>
        {categories.map((category, idx) => (
          <div className="mb-4" key={idx}>
            <label className="form-label fw-semibold">{category} *</label>
            <div className="d-flex flex-wrap gap-3">
              {ratingOptions.map((option) => (
                <div className="form-check form-check-inline" key={option}>
                  <input
                    className="form-check-input"
                    type="radio"
                    name={`rating-${category}`}
                    value={option}
                    checked={formData.ratings[category] === option}
                    onChange={() => handleRatingChange(category, option)}
                  />
                  <label className="form-check-label">{option}</label>
                </div>
              ))}
            </div>
            {errors[`ratings-${category}`] && (
              <div className="text-danger">{errors[`ratings-${category}`]}</div>
            )}
            <div className="mt-2">
              <input
                type="text"
                className="form-control"
                placeholder="Remarks"
                value={formData.remarks[category] || ''}
                onChange={(e) => handleRemarksChange(category, e.target.value)}
              />
            </div>
          </div>
        ))}

        <div className="text-end">
          <button type="submit" className="btn btn-success px-4">
            Submit Review
          </button>
        </div>
      </form>
    </div>
  );
};

export default ProbationReviewForm;
