import React, { useState } from 'react';
import './FormStyle.css';

const InterviewForm = () => {
  const [formData, setFormData] = useState({
    name: '',
    designation: '',
    employeeCode: '',
    department: '',
    reportingManager: '',
    joiningDate: '',
    leavingDate: '',
    startingPosition: '',
    startingSalary: '',
    endingSalary: '',
    formFilledOn: '',
    reasonLeaving: '',
    likedMost: '',
    likedLeast: '',
    payFeedback: '',
    cultureFeedback: '',
    newJobRole: '',
    newJobOffer: '',
    improvementSuggestion: '',
    careerProgression: '',
    managerFeedback: '',
    policyIssues: '',
    supervisorRelation: '',
    supervisorImprovement: '',
    jobContribution: '',
    finalSuggestions: '',
    otherComments: '',
  });

  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const validate = () => {
    const requiredFields = [
      'name', 'designation', 'employeeCode', 'department', 'reportingManager',
      'joiningDate', 'leavingDate', 'startingPosition', 'startingSalary',
      'endingSalary', 'formFilledOn', 'reasonLeaving', 'likedMost',
      'likedLeast', 'payFeedback', 'cultureFeedback', 'newJobRole',
      'newJobOffer', 'improvementSuggestion', 'careerProgression',
      'managerFeedback', 'policyIssues', 'supervisorRelation',
      'supervisorImprovement', 'jobContribution', 'finalSuggestions',
      'otherComments',
    ];

    const newErrors = {};
    requiredFields.forEach((field) => {
      if (!formData[field]) newErrors[field] = 'This field is required';
    });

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
      <h3 className="mb-4 text-center">📄 Exit Interview Form (Confidential)</h3>
      <form onSubmit={handleSubmit}>
        <div className="row">
          {[
            { label: 'Name', name: 'name' },
            { label: 'Designation', name: 'designation' },
            { label: 'Employee Code', name: 'employeeCode' },
            { label: 'Department', name: 'department' },
            { label: 'Reporting Manager', name: 'reportingManager' },
            { label: 'Joining Date', name: 'joiningDate', type: 'date' },
            { label: 'Leaving Date', name: 'leavingDate', type: 'date' },
            { label: 'Starting Position', name: 'startingPosition' },
            { label: 'Starting Salary', name: 'startingSalary' },
            { label: 'Ending Salary', name: 'endingSalary' },
            { label: 'Form Filled On', name: 'formFilledOn', type: 'date' },
            { label: 'Reason for Leaving', name: 'reasonLeaving' },
            { label: 'What did you like most about the job?', name: 'likedMost' },
            { label: 'What did you like least about the job?', name: 'likedLeast' },
            { label: 'If you are taking another job, what kind of work will you be doing?', name: 'newJobRole' },
            { label: 'What has your new job offered that is more attractive?', name: 'newJobOffer' },
            { label: 'What improvements might have influenced you to stay?', name: 'improvementSuggestion' },
            { label: 'Career progression satisfaction?', name: 'careerProgression' },
            { label: 'Feedback on Reporting Manager?', name: 'managerFeedback' },
            { label: 'Company policies hindrance?', name: 'policyIssues' },
            { label: 'Working relationship with supervisor?', name: 'supervisorRelation' },
            { label: 'How could supervisor improve?', name: 'supervisorImprovement' },
            { label: 'Was your job contributory to company success?', name: 'jobContribution' },
            { label: 'Suggestions for improvement', name: 'finalSuggestions' },
            { label: 'Other comments', name: 'otherComments' },
          ].map((field, idx) => (
            <div className="col-md-6 mb-3" key={idx}>
              <label className="form-label fw-semibold">{field.label} *</label>
              <input
                type={field.type || 'text'}
                name={field.name}
                className="form-control"
                value={formData[field.name]}
                onChange={handleChange}
              />
              {errors[field.name] && <small className="text-danger">{errors[field.name]}</small>}
            </div>
          ))}

          {/* Select fields for pay and culture feedback */}
          <div className="col-md-6 mb-3">
            <label className="form-label fw-semibold">Pay and Benefits Feedback *</label>
            <select
              className="form-select"
              name="payFeedback"
              value={formData.payFeedback}
              onChange={handleChange}
            >
              <option value="">Select</option>
              <option>Excellent</option>
              <option>Good</option>
              <option>Fair</option>
              <option>Poor</option>
            </select>
            {errors.payFeedback && <small className="text-danger">{errors.payFeedback}</small>}
          </div>

          <div className="col-md-6 mb-3">
            <label className="form-label fw-semibold">Company Culture Feedback *</label>
            <select
              className="form-select"
              name="cultureFeedback"
              value={formData.cultureFeedback}
              onChange={handleChange}
            >
              <option value="">Select</option>
              <option>Very Satisfied</option>
              <option>Slightly Satisfied</option>
              <option>Neutral</option>
              <option>Slightly Dissatisfied</option>
              <option>Very Dissatisfied</option>
              <option>Other</option>
            </select>
            {errors.cultureFeedback && <small className="text-danger">{errors.cultureFeedback}</small>}
          </div>
        </div>

        <div className="text-end">
          <button className="btn btn-primary px-4" type="submit">
            Submit Exit Interview
          </button>
        </div>
      </form>
    </div>
  );
};

export default InterviewForm;
