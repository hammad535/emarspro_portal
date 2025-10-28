import React, { useState, useEffect } from 'react';
import {
  fetchInstances,
  fetchInstance,
  updateInstanceScore
} from '../../services/testService';
import { Edit2 } from 'lucide-react';

export default function ResultHandling() {
  const [filters, setFilters] = useState({
    date_from: '',
    date_to: '',
    category: '',
    title: '',
    jobPost: '',
    candidateName: '',
    candidateEmail: '',
    marked: 'all'
  });
  const [instances, setInstances] = useState([]);
  const [selected, setSelected]   = useState(null);

  const load = async (override = filters) => {
    const params = {};
    for (let [k, v] of Object.entries(override)) {
      if (!v || v === 'all') continue;
      if (k === 'marked') {
        params.marked = v === 'marked' ? 'true' : 'false';
      } else {
        params[k] = v;
      }
    }
    setInstances(await fetchInstances(params));
  };

  useEffect(() => {
    load();
  }, []);

  const onFilterChange = e => {
    const { name, value } = e.target;
    setFilters(f => ({ ...f, [name]: value }));
  };

  const clearFilters = () => {
    const empty = {
      date_from: '',
      date_to: '',
      category: '',
      title: '',
      jobPost: '',
      candidateName: '',
      candidateEmail: '',
      marked: 'all'
    };
    setFilters(empty);
    load(empty);
  };

  const openReview = async id => {
    const data = await fetchInstance(id);
    setSelected(data);
  };

  const saveScore = async score => {
    await updateInstanceScore(selected.instance.id, score);
    setSelected(null);
    load();
  };

  return (
    <div className="p-6 space-y-6">
      {/* Filters */}
      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-medium mb-4">Filter Attempts</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 xl:grid-cols-7 gap-4">
          <div className="flex flex-col">
            <label className="text-sm mb-1">From Date</label>
            <input
              type="date"
              name="date_from"
              value={filters.date_from}
              onChange={onFilterChange}
              className="border rounded px-3 py-2"
            />
          </div>

          <div className="flex flex-col">
            <label className="text-sm mb-1">To Date</label>
            <input
              type="date"
              name="date_to"
              value={filters.date_to}
              onChange={onFilterChange}
              className="border rounded px-3 py-2"
            />
          </div>

          <div className="flex flex-col">
            <label className="text-sm mb-1">Category</label>
            <select
              name="category"
              value={filters.category}
              onChange={onFilterChange}
              className="border rounded px-3 py-2"
            >
              <option value="">All Categories</option>
              <option value="job">Job Application</option>
              <option value="promotion">Employee Promotion</option>
            </select>
          </div>

          <div className="flex flex-col">
            <label className="text-sm mb-1">Test Title</label>
            <input
              name="title"
              placeholder="e.g. JS Fundamentals"
              value={filters.title}
              onChange={onFilterChange}
              className="border rounded px-3 py-2"
            />
          </div>

          <div className="flex flex-col">
            <label className="text-sm mb-1">Job Post</label>
            <input
              name="jobPost"
              placeholder="e.g. Frontend Dev"
              value={filters.jobPost}
              onChange={onFilterChange}
              className="border rounded px-3 py-2"
            />
          </div>

          <div className="flex flex-col">
            <label className="text-sm mb-1">Name</label>
            <input
              name="candidateName"
              placeholder="Full name"
              value={filters.candidateName}
              onChange={onFilterChange}
              className="border rounded px-3 py-2"
            />
          </div>

          <div className="flex flex-col">
            <label className="text-sm mb-1">Email</label>
            <input
              name="candidateEmail"
              placeholder="Email address"
              value={filters.candidateEmail}
              onChange={onFilterChange}
              className="border rounded px-3 py-2"
            />
          </div>

          <div className="flex flex-col">
            <label className="text-sm mb-1">Marked Status</label>
            <select
              name="marked"
              value={filters.marked}
              onChange={onFilterChange}
              className="border rounded px-3 py-2"
            >
              <option value="all">All</option>
              <option value="marked">Marked</option>
              <option value="unmarked">Unmarked</option>
            </select>
          </div>
        </div>

        <div className="mt-4 flex space-x-2">
          <button
            onClick={() => load()}
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
          >
            Apply
          </button>
          <button
            onClick={clearFilters}
            className="bg-gray-200 text-gray-700 px-4 py-2 rounded hover:bg-gray-300"
          >
            Clear
          </button>
        </div>
      </div>

      {/* Results Table */}
      <div className="bg-white rounded-lg shadow overflow-auto">
        <table className="min-w-full">
          <thead className="bg-gray-50 sticky top-0">
            <tr>
              {[
                'Date',
                'Category',
                'Title',
                'Candidate',
                'Email',
                'Job Post',
                'Status',
                'Actions'
              ].map(col => (
                <th
                  key={col}
                  className="p-3 text-left text-sm font-medium"
                >
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {instances.length === 0 && (
              <tr>
                <td colSpan="8" className="p-4 text-center text-gray-500">
                  No attempts found.
                </td>
              </tr>
            )}
            {instances.map(inst => (
              <tr
                key={inst.instanceId}
                className="border-t hover:bg-gray-50"
              >
                <td className="p-3 text-sm">
                  {new Date(inst.started_at).toLocaleDateString()}
                </td>
                <td className="p-3 text-sm">{inst.category}</td>
                <td className="p-3 text-sm">{inst.title}</td>
                <td className="p-3 text-sm">{inst.candidateName}</td>
                <td className="p-3 text-sm">{inst.candidateEmail}</td>
                <td className="p-3 text-sm">{inst.jobPost || '—'}</td>
                <td className="p-3 text-sm">
                  {inst.score != null ? `${inst.score}%` : 'Unmarked'}
                </td>
                <td className="p-3 text-sm text-right">
                  <button
                    onClick={() => openReview(inst.instanceId)}
                    className="p-1 hover:bg-gray-100 rounded"
                    title="Review"
                  >
                    <Edit2 size={16} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Review Modal */}
      {selected && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-lg w-full max-w-2xl max-h-[90vh] flex flex-col">
            {/* Header */}
            <div className="flex justify-between items-center p-4 border-b">
              <h2 className="text-xl font-semibold">
                Review: {selected.instance.candidateName}
              </h2>
              <button
                onClick={() => setSelected(null)}
                className="text-gray-600 hover:text-gray-800 text-xl"
              >
                &times;
              </button>
            </div>
            {/* Body */}
            <div className="p-4 overflow-y-auto flex-1 space-y-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <strong>Test:</strong> {selected.instance.title}
                </div>
                <div>
                  <strong>Category:</strong>{' '}
                  {selected.instance.category}
                </div>
                <div>
                  <strong>Started:</strong>{' '}
                  {new Date(
                    selected.instance.started_at
                  ).toLocaleString()}
                </div>
                <div>
                  <strong>Submitted:</strong>{' '}
                  {selected.instance.submitted_at
                    ? new Date(
                        selected.instance.submitted_at
                      ).toLocaleString()
                    : '—'}
                </div>
                <div>
                  <strong>Email:</strong> {selected.instance.email}
                </div>
              </div>
              {/* Questions */}
              <div className="space-y-6">
                {selected.questions.map((q, i) => (
                  <div key={q.questionId}>
                    <p className="font-medium">
                      {i + 1}. {q.text}
                    </p>
                    {q.type === 'mcq' ? (
                      <ul className="list-disc list-inside text-sm space-y-1">
                        {q.options.map((opt, idx) => (
                          <li
                            key={idx}
                            className={`p-1 rounded ${
                              idx === q.correctAnswer
                                ? 'bg-green-50'
                                : ''
                            }`}
                          >
                            {opt}
                            {q.selected_option === idx && (
                              <span className="ml-2 text-blue-600">
                                (Chosen)
                              </span>
                            )}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <div className="bg-gray-50 p-2 rounded text-sm">
                        {q.answer_text}
                      </div>
                    )}
                  </div>
                ))}
              </div>
              {/* Score */}
              <div className="mt-4">
                <label className="block mb-1 font-medium text-sm">
                  Score (%)
                </label>
                <input
                  type="number"
                  value={selected.instance.score ?? ''}
                  onChange={e => {
                    const v = e.target.value;
                    setSelected(s => ({
                      ...s,
                      instance: { ...s.instance, score: v }
                    }));
                  }}
                  className="border rounded px-3 py-2 w-24 text-sm"
                />
              </div>
            </div>
            {/* Footer */}
            <div className="p-4 border-t flex justify-end space-x-2">
              <button
                onClick={() => setSelected(null)}
                className="px-4 py-2 bg-gray-200 rounded hover:bg-gray-300 text-sm"
              >
                Cancel
              </button>
              <button
                onClick={() =>
                  saveScore(Number(selected.instance.score))
                }
                className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 text-sm"
              >
                Save Score
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
