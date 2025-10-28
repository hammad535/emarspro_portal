import React, { useState } from 'react';
import './FormStyle.css';

const EmployeeDetailForm = () => {
  const [formData, setFormData] = useState({
    name: '',
    fatherName: '',
    address: '',
    cnic: '',
    ntn: '',
    landline: '',
    mobile: '',
    birthPlace: '',
    birthDate: '',
    domicile: '',
    nationality: '',
    bloodGroup: '',
    passportNo: '',
    maritalStatus: '',
  });

  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.name) newErrors.name = 'Name is required';
    if (!formData.fatherName) newErrors.fatherName = 'Father name is required';
    if (!formData.address) newErrors.address = 'Address is required';
    if (!/^\d{13}$/.test(formData.cnic)) newErrors.cnic = 'Enter valid 13-digit CNIC';
    if (!formData.mobile || !/^\d{10,15}$/.test(formData.mobile)) newErrors.mobile = 'Valid mobile number required';
    if (!formData.birthPlace) newErrors.birthPlace = 'Place of birth is required';
    if (!formData.birthDate) newErrors.birthDate = 'Date of birth is required';
    if (!formData.domicile) newErrors.domicile = 'Domicile is required';
    if (!formData.nationality) newErrors.nationality = 'Nationality is required';
    if (!formData.bloodGroup) newErrors.bloodGroup = 'Blood group is required';
    if (!formData.maritalStatus) newErrors.maritalStatus = 'Marital status is required';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    alert('Employee Detail Form is ready for backend integration.');
  };

  return (
    <div className="container py-4 form-container">
      <h3 className="mb-4 text-center">👤 Employee Detail Form</h3>
      <form onSubmit={handleSubmit}>
        <div className="row">
          {[
            { label: 'Name', name: 'name' },
            { label: 'S/O', name: 'fatherName' },
            { label: 'Residential Address', name: 'address' },
            { label: 'CNIC', name: 'cnic' },
            { label: 'NTN', name: 'ntn' },
            { label: 'PTCL / Land Line', name: 'landline' },
            { label: 'Mobile No.', name: 'mobile' },
            { label: 'Place of Birth', name: 'birthPlace' },
            { label: 'Date of Birth', name: 'birthDate', type: 'date' },
            { label: 'Domicile', name: 'domicile' },
            { label: 'Nationality', name: 'nationality' },
            { label: 'Blood Group', name: 'bloodGroup' },
            { label: 'Passport No.', name: 'passportNo' },
            { label: 'Marital Status', name: 'maritalStatus' },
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
        </div>
        <div className="text-end">
          <button type="submit" className="btn btn-primary px-4">
            Submit Details
          </button>
        </div>
      </form>
    </div>
  );
};

export default EmployeeDetailForm;
