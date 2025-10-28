// src/components/Tests/TestLibrary.jsx
import React, { useState, useEffect } from 'react';
import { Edit2, Trash2, Link2, Plus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import {
  fetchTests,
  deleteTest,
  getQuickLink,
} from '../../services/testService';

export default function TestLibrary() {
  const [tests, setTests] = useState([]);
  const navigate = useNavigate();

  const load = async () => {
    setTests(await fetchTests());
  };

  useEffect(() => {
    load();
  }, []);

  const handleDelete = async id => {
    if (!window.confirm('Delete this test?')) return;
    await deleteTest(id);
    load();
  };

  const handleQuickLink = async id => {
    try {
      const  link  = await getQuickLink(id);
      prompt('Copy this quick-link:', link);
    } catch {
      alert('Failed to generate link');
    }
  };

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-2xl font-semibold">Test Library</h2>
        <button
          onClick={() => navigate('/tests/create')}
          className="inline-flex items-center bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
        >
          <Plus size={16} className="mr-2" />
          New Test
        </button>
      </div>

      <div className="bg-white shadow rounded overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-2 text-left">Category</th>
                <th className="px-4 py-2 text-left">Title</th>
                <th className="px-4 py-2 text-left">Created</th>
                <th className="px-4 py-2 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {tests.map(test => (
                <tr key={test.id} className="border-t">
                  <td className="px-4 py-2">{test.category}</td>
                  <td className="px-4 py-2">{test.title}</td>
                  <td className="px-4 py-2">
                    {new Date(test.created_at).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-2 text-right space-x-2">
                    <button
                      onClick={() => navigate('/tests/create', { state: { test } })}
                      title="Edit"
                      className="p-1 hover:bg-gray-100 rounded"
                    >
                      <Edit2 size={16} />
                    </button>
                    <button
                      onClick={() => handleDelete(test.id)}
                      title="Delete"
                      className="p-1 hover:bg-gray-100 rounded text-red-600"
                    >
                      <Trash2 size={16} />
                    </button>
                    <button
                      onClick={() => handleQuickLink(test.id)}
                      title="Quick Link"
                      className="p-1 hover:bg-gray-100 rounded text-indigo-600"
                    >
                      <Link2 size={16} />
                    </button>
                  </td>
                </tr>
              ))}
              {tests.length === 0 && (
                <tr>
                  <td colSpan="4" className="px-4 py-6 text-center text-gray-500">
                    No tests found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
