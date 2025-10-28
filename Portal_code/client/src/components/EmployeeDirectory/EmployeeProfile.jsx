// src/components/EmployeeProfile.jsx
import React, { useState, useEffect } from 'react';
import {
  Trash2 as TrashIcon,
  Upload as UploadIcon,
  Edit2 as EditIcon,
  FileText as FileIcon,
} from 'lucide-react';
import {
  fetchEmployeeById,
  updateEmployeeStatus,
  uploadEmployeeDocument,
  deleteEmployeeDocument,
  updateEmployee,
  deleteEmployee,
  fetchEmployeeReviews,
  createEmployeeReview,
  updateEmployeeReview,
  deleteEmployeeReview,
} from '../../services/employeeService';
import AddEditEmployeeModal from './AddEditEmployeeModal';

export default function EmployeeProfile({ employee: initialEmployee, onDeleted, onUpdated }) {
  const [emp, setEmp]           = useState(initialEmployee);
  const [status, setStatus]     = useState(initialEmployee.status);
  const [showEdit, setShowEdit] = useState(false);
  const [docFile, setDocFile]   = useState(null);
  const [reviews, setReviews]   = useState([]);
  const [newYear, setNewYear]   = useState(new Date().getFullYear());
  const [newReview, setNewReview] = useState('');
  const API_BASE = process.env.REACT_APP_API_URL;

  // fetch fresh employee detail
  const loadEmployee = () =>
    fetchEmployeeById(emp.id).then(data => {
      setEmp(data);
      setStatus(data.status);
    });

  // fetch reviews
  const loadReviews = () =>
    fetchEmployeeReviews(emp.id).then(setReviews);

  // on mount or when initialEmployee changes
  useEffect(() => {
    setEmp(initialEmployee);
    setStatus(initialEmployee.status);
  }, [initialEmployee.id]);

  // whenever emp.id changes, load reviews
  useEffect(() => {
    if (emp.id) loadReviews();
  }, [emp.id]);

  const missing = <span className="text-gray-400 italic">Not available</span>;

  // Status change
  const handleStatusChange = async e => {
    const newStatus = e.target.value;
    await updateEmployeeStatus(emp.id, newStatus);
    setStatus(newStatus);
    onUpdated();
  };

  // Document handlers
  const handleDocSelect = e => {
    if (e.target.files.length) setDocFile(e.target.files[0]);
  };
  const handleDocUpload = async () => {
    if (!docFile) return;
    await uploadEmployeeDocument(emp.id, docFile);
    setDocFile(null);
    await loadEmployee();
    onUpdated();
  };
  const handleDocDelete = async docId => {
    await deleteEmployeeDocument(emp.id, docId);
    await loadEmployee();
    onUpdated();
  };

  // Edit employee
  const handleEdit = async data => {
    await updateEmployee(emp.id, data);
    setShowEdit(false);
    await loadEmployee();
    onUpdated();
  };

  // Delete employee
  const handleDelete = async () => {
    if (!window.confirm('Delete this employee?')) return;
    await deleteEmployee(emp.id);
    onDeleted();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold">{emp.name || missing}</h2>
        <div className="space-x-2">
          <button onClick={() => setShowEdit(true)} className="p-2 hover:bg-gray-100 rounded" title="Edit">
            <EditIcon size={20} />
          </button>
          <button onClick={handleDelete} className="p-2 hover:bg-gray-100 rounded text-red-600" title="Delete">
            <TrashIcon size={20} />
          </button>
        </div>
      </div>

      {/* Status */}
      <div className="bg-white shadow rounded-lg p-4">
        <h3 className="text-lg font-semibold mb-2">Status</h3>
        <select value={status} onChange={handleStatusChange} className="border rounded px-3 py-2 w-48">
          <option>Active</option>
          <option>Inactive</option>
        </select>
      </div>

      {/* Personal Info */}
      <div className="bg-white shadow rounded-lg p-4">
        <h3 className="text-lg font-semibold mb-4">Personal Info</h3>
        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3">
          {['email','phone','department','position','hireDate'].map(key => (
            <div key={key}>
              <dt className="font-medium">
                {key === 'hireDate' ? 'Hire Date' : key.charAt(0).toUpperCase() + key.slice(1)}
              </dt>
              <dd>{emp[key] || missing}</dd>
            </div>
          ))}
        </dl>
      </div>

      {/* Hiring Process */}
      <div className="bg-white shadow rounded-lg p-4">
        <h3 className="text-lg font-semibold mb-4">Hiring Process Records</h3>
        <ul className="space-y-3">
          {['jdSummary','interviewFeedback','offerTerms','probationFeedback'].map(key => (
            <li key={key}>
              <span className="font-medium">
                {{
                  jdSummary: 'JD Summary',
                  interviewFeedback: 'Interview Feedback',
                  offerTerms: 'Offer Terms',
                  probationFeedback: 'Probation Feedback'
                }[key]}:
              </span>{' '}
              {emp[key] || missing}
            </li>
          ))}
        </ul>
      </div>

      {/* Compensation */}
      <div className="bg-white shadow rounded-lg p-4">
        <h3 className="text-lg font-semibold mb-4">Compensation & Reviews</h3>
        <ul className="space-y-3">
          {['salary','reviewFrequency'].map(key => (
            <li key={key}>
              <span className="font-medium">
                {key === 'salary' ? 'Current Salary' : 'Review Frequency'}:
              </span>{' '}
              {emp[key] || missing}
            </li>
          ))}
        </ul>
      </div>

      {/* Annual Reviews */}
      <div className="bg-white shadow rounded-lg p-4">
        <h3 className="text-lg font-semibold mb-4">Annual Reviews</h3>

        {reviews.length ? (
          <ul className="space-y-2">
            {reviews.map(r => (
              <li key={r.id} className="flex justify-between items-start">
                <div>
                  <span className="font-medium">{r.year}:</span>{' '}
                  <span>{r.review}</span>
                </div>
                <button
                  onClick={async () => {
                    if (window.confirm('Delete this review?')) {
                      await deleteEmployeeReview(emp.id, r.id);
                      await loadReviews();
                    }
                  }}
                  className="text-red-600 text-sm"
                >
                  Delete
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="italic text-gray-500">No reviews yet.</p>
        )}

        {/* Add New Review (compact) */}
        <div className="mt-4 flex items-center space-x-2">
          <select
            value={newYear}
            onChange={e => setNewYear(Number(e.target.value))}
            className="border rounded px-2 py-1"
          >
            {Array.from({ length: 5 }).map((_, i) => {
              const yr = new Date().getFullYear() - i;
              return <option key={yr}>{yr}</option>;
            })}
          </select>
          <input
            type="text"
            value={newReview}
            onChange={e => setNewReview(e.target.value)}
            placeholder="Review..."
            className="flex-1 border rounded-lg px-3 py-1 focus:ring-2 focus:ring-green-200"
          />
          <button
            onClick={async () => {
              if (!newReview.trim()) return;
              try {
                await createEmployeeReview(emp.id, { year: newYear, review: newReview.trim() });
                setNewReview('');
                await loadReviews();
              } catch (err) {
                alert(err.message);
              }
            }}
            className="px-3 py-1 rounded bg-green-600 text-white hover:bg-green-700"
          >
            Add
          </button>
        </div>
      </div>

      {/* Documents */}
      <section className="bg-gray-50 p-4 rounded-lg">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold">Documents</h3>
          <div className="flex items-center space-x-2">
            <label className="flex items-center space-x-1 bg-blue-600 text-white px-4 py-2 rounded cursor-pointer hover:bg-blue-700">
              <UploadIcon size={16} />
              <span>{docFile ? docFile.name : 'Choose File'}</span>
              <input type="file" className="hidden" onChange={handleDocSelect} />
            </label>
            <button
              onClick={handleDocUpload}
              disabled={!docFile}
              className={`px-4 py-2 rounded text-white ${
                docFile ? 'bg-green-600 hover:bg-green-700' : 'bg-gray-400 cursor-not-allowed'
              }`}
            >
              Upload
            </button>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {emp.documents.length ? (
            emp.documents.map(doc => (
              <div key={doc.id} className="flex justify-between items-center bg-white p-3 rounded shadow">
                <a href={`${API_BASE}${doc.url}`} download={doc.name} className="flex items-center space-x-2">
                  <FileIcon size={20} />
                  <span className="truncate">{doc.name}</span>
                </a>
                <button onClick={() => handleDocDelete(doc.id)} className="text-red-600 hover:text-red-800 p-1">
                  <TrashIcon size={16} />
                </button>
              </div>
            ))
          ) : (
            <p className="italic text-gray-500 col-span-full">No documents uploaded.</p>
          )}
        </div>
      </section>

      {showEdit && (
        <AddEditEmployeeModal initial={emp} onClose={() => setShowEdit(false)} onSave={handleEdit} />
      )}
    </div>
  );
}
