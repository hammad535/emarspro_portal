import React from 'react';
import { useNavigate } from 'react-router-dom';
import './FormsPage.css';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faFileAlt,
  faMoneyBillWave,
  faExclamationTriangle,
  faLaptop,
  faArrowLeft
} from '@fortawesome/free-solid-svg-icons';

const FormsPage = () => {
  const navigate = useNavigate();

  const forms = [
    {
      title: 'Proposal Form',
      description: 'Share innovative ideas to improve the company.',
      route: '/forms/proposal',
      icon: faFileAlt,
      color: 'primary',
    },
    {
      title: 'Personal Loan Request Form',
      description: 'Apply for a personal loan request.',
      route: '/forms/loan',
      icon: faMoneyBillWave,
      color: 'success',
    },
    {
      title: 'Complaint Form',
      description: 'Formally report workplace complaints.',
      route: '/forms/complaint',
      icon: faExclamationTriangle,
      color: 'danger',
    },
    {
      title: 'IT Equipment Request Form',
      description: 'Request hardware/software/tech support.',
      route: '/forms/it-request',
      icon: faLaptop,
      color: 'info',
    },
  ];

  return (
    <div className="container py-4">
      {/* Go Back Button */}
      <button
        className="btn btn-outline-secondary mb-4"
        onClick={() => navigate('/dashboard')}
      >
        <FontAwesomeIcon icon={faArrowLeft} /> Go Back to Dashboard
      </button>

      <h2 className="mb-4 text-center">📄 Company Forms</h2>

      <div className="row">
        {forms.map((form, index) => (
          <div className="col-md-6 mb-4" key={index}>
            <div className={`card form-card border-${form.color} shadow-sm`}>
              <div className="card-body">
                <div className="d-flex align-items-center mb-3">
                  <FontAwesomeIcon
                    icon={form.icon}
                    size="2x"
                    className={`text-${form.color} me-3`}
                  />
                  <h5 className="card-title mb-0">{form.title}</h5>
                </div>
                <p className="card-text">{form.description}</p>
                <button
                  className={`btn btn-${form.color} w-100`}
                  onClick={() => navigate(form.route)}
                >
                  Fill Out Form
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default FormsPage;
