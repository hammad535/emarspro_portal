// src/components/JobApplication/ApplicantTable.jsx
import React from 'react';
import { Trash2 as TrashIcon } from 'lucide-react';
import { deleteApplicant } from '../../services/atsService';

export default function ApplicantTable({
  applicants,
  loading,
  onRefresh
}) {
  const API_BASE = process.env.REACT_APP_API_URL;

  const handleDelete = async id => {
    if (!window.confirm('Delete this applicant?')) return;
    try {
      await deleteApplicant(id);
      onRefresh();
    } catch (err) {
      console.error(err);
      alert('Failed to delete applicant');
    }
  };

  return (
    <div className="bg-white rounded-xl shadow p-6 overflow-x-auto">
      <h2 className="text-lg font-semibold mb-4">All Applicants</h2>

      {loading ? (
        <p>Loading applicants…</p>
      ) : applicants.length === 0 ? (
        <p className="text-gray-500">No applicants yet.</p>
      ) : (
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-2 text-left text-sm font-medium text-gray-700">Name</th>
              <th className="px-4 py-2 text-left text-sm font-medium text-gray-700">Status</th>
              <th className="px-4 py-2 text-left text-sm font-medium text-gray-700">CV</th>
              <th className="px-4 py-2 text-center text-sm font-medium text-gray-700">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {applicants.map(app => (
              <tr key={app.id}>
                <td className="px-4 py-2 text-sm text-gray-800">{app.name || '—'}</td>
                <td className="px-4 py-2 text-sm">{app.status}</td>
                <td className="px-4 py-2 text-sm">
                  <a
                    href={`${API_BASE}/api/ats/applicants/${app.id}/download`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:underline"
                    >
                    View CV
                  </a>
                </td>
                <td className="px-4 py-2 text-center">
                  <button
                    onClick={() => handleDelete(app.id)}
                    className="p-1 hover:bg-gray-100 rounded text-red-600"
                  >
                    <TrashIcon size={16} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
