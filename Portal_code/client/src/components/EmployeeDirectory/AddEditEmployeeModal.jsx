// src/components/AddEditEmployeeModal.jsx
import React, { useState } from 'react';
import { X as CloseIcon } from 'lucide-react';

// ↳ Define once, outside the component so it doesn’t get recreated each render
function FieldWrapper({ label, children, error }) {
  return (
    <div>
      <label className="block mb-1 font-medium">{label}</label>
      {children}
      {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
    </div>
  );
}

export default function AddEditEmployeeModal({
  initial = {},
  onClose,
  onSave
}) {
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    department: '',
    position: '',
    hireDate: '',
    jdSummary: '',
    interviewFeedback: '',
    offerTerms: '',
    salary: '',
    reviewFrequency: '',
    probationFeedback: '',
    status: 'Active',
    ...initial
  });
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');

  const departmentOptions = [
    'Engineering',
    'Human Resources',
    'Sales',
    'Marketing',
    'Finance',
    'Customer Support'
  ];
  const today = new Date().toISOString().split('T')[0];

  const validate = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = 'Name is required.';
    if (!form.email.trim()) errs.email = 'Email is required.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
      errs.email = 'Enter a valid email.';
    if (!form.phone.trim()) errs.phone = 'Phone is required.';
    else if (!/^\d+$/.test(form.phone.trim()))
      errs.phone = 'Phone must be numeric.';
    if (!form.department) errs.department = 'Please select department.';
    if (!form.position.trim()) errs.position = 'Position is required.';
    if (!form.hireDate) errs.hireDate = 'Hire date is required.';
    if (!form.salary.trim()) errs.salary = 'Salary is required.';
    else if (isNaN(Number(form.salary)))
      errs.salary = 'Salary must be a number.';
    if (!form.reviewFrequency.trim())
      errs.reviewFrequency = 'Review frequency is required.';
    return errs;
  };

  const handleChange = e => {
    const { name, value } = e.target;
    setForm(f => ({ ...f, [name]: value }));
    setErrors(errs => ({ ...errs, [name]: null }));
    setSubmitError('');
  };

  const handleSubmit = e => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) {
      setErrors(errs);
      setSubmitError('Please review the form; validation failed.');
      return;
    }
    setSubmitError('');
    onSave(form);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex justify-center items-start overflow-y-auto z-50">
      <div className="bg-white rounded-xl w-full max-w-2xl mt-8 mx-4 shadow-lg p-6 max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold">
            {initial.id ? 'Edit' : 'Add'} Employee
          </h2>
          <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded">
            <CloseIcon size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FieldWrapper label="Name" error={errors.name}>
              <input
                name="name"
                type="text"
                value={form.name}
                onChange={handleChange}
                className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-green-200"
              />
            </FieldWrapper>

            <FieldWrapper label="Email" error={errors.email}>
              <input
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-green-200"
              />
            </FieldWrapper>

            <FieldWrapper label="Phone" error={errors.phone}>
              <input
                name="phone"
                type="text"
                value={form.phone}
                onChange={handleChange}
                className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-green-200"
              />
            </FieldWrapper>

            <FieldWrapper label="Department" error={errors.department}>
              <select
                name="department"
                value={form.department}
                onChange={handleChange}
                className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-green-200"
              >
                <option value="">— Select department —</option>
                {departmentOptions.map(d => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </FieldWrapper>

            <FieldWrapper label="Position" error={errors.position}>
              <input
                name="position"
                type="text"
                value={form.position}
                onChange={handleChange}
                className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-green-200"
              />
            </FieldWrapper>

            <FieldWrapper label="Hire Date" error={errors.hireDate}>
              <input
                name="hireDate"
                type="date"
                max={today}
                value={form.hireDate}
                onChange={handleChange}
                className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-green-200"
              />
            </FieldWrapper>

            <FieldWrapper label="Salary" error={errors.salary}>
              <input
                name="salary"
                type="text"
                value={form.salary}
                onChange={handleChange}
                className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-green-200"
              />
            </FieldWrapper>

            <FieldWrapper label="Review Frequency" error={errors.reviewFrequency}>
              <input
                name="reviewFrequency"
                type="text"
                value={form.reviewFrequency}
                onChange={handleChange}
                className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-green-200"
              />
            </FieldWrapper>
          </div>

          {[
            { label: 'JD Summary', name: 'jdSummary' },
            { label: 'Interview Feedback', name: 'interviewFeedback' },
            { label: 'Offer Terms', name: 'offerTerms' },
            { label: 'Probation Feedback', name: 'probationFeedback' },
          ].map(f => (
            <FieldWrapper key={f.name} label={f.label}>
              <textarea
                name={f.name}
                rows={3}
                value={form[f.name]}
                onChange={handleChange}
                className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-green-200"
              />
            </FieldWrapper>
          ))}

          <FieldWrapper label="Status">
            <select
              name="status"
              value={form.status}
              onChange={handleChange}
              className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-green-200"
            >
              <option>Active</option>
              <option>Inactive</option>
            </select>
          </FieldWrapper>

          <div className="flex flex-col items-end space-y-2 pt-2">
            {submitError && (
              <p className="text-sm text-red-600">{submitError}</p>
            )}
            <div className="flex space-x-4">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded bg-gray-200 hover:bg-gray-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded bg-green-600 text-white hover:bg-green-700"
              >
                {initial.id ? 'Save Changes' : 'Add Employee'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
