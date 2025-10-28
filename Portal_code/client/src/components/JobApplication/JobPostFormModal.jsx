import React, { useState, useEffect } from 'react';
import { X as CloseIcon } from 'lucide-react';

const TEMPLATES = [
  {
    id: 'frontend',
    name: 'Frontend Engineer',
    title: 'Frontend Engineer',
    location: 'Remote',
    skills: 'React, Tailwind, JavaScript',
    salary: '$60k–80k',
    status: 'Published',
  },
  {
    id: 'backend',
    name: 'Backend Developer',
    title: 'Backend Developer',
    location: 'Karachi',
    skills: 'Node.js, MySQL, Express',
    salary: '$50k–70k',
    status: 'Draft',
  },
];

export default function JobPostFormModal({ initialData, onClose, onSave }) {
  const [form, setForm] = useState({
    title: '',
    location: '',
    skills: '',
    salary: '',
    status: 'Draft',
  });

  const [error, setError] = useState('');

  useEffect(() => {
    if (initialData) setForm(initialData);
  }, [initialData]);

  const handleTemplateChange = e => {
    const tmpl = TEMPLATES.find(t => t.id === e.target.value);
    if (tmpl) {
      setForm({
        title: tmpl.title,
        location: tmpl.location,
        skills: tmpl.skills,
        salary: tmpl.salary,
        status: tmpl.status,
      });
    }
  };

  const handleChange = e => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = e => {
    e.preventDefault();
    setError('');

    // Manual validation
    const requiredFields = ['title', 'location', 'skills', 'salary'];
    for (let field of requiredFields) {
      if (!form[field] || form[field].trim() === '') {
        setError(`Please fill in the ${field} field.`);
        return;
      }
    }

    onSave(form);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-start justify-center z-50 p-4 overflow-auto">
      <div className="bg-white rounded-xl w-full max-w-lg mt-20 shadow-lg">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b">
          <h2 className="text-xl font-semibold">
            {initialData ? 'Edit' : 'New'} Job Post
          </h2>
          <button onClick={onClose}>
            <CloseIcon size={20} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="px-6 py-4 space-y-4">
          {/* Template */}
          <div>
            <label className="block mb-1 font-medium">Use Template</label>
            <select
              onChange={handleTemplateChange}
              className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-green-200"
            >
              <option value="">— Select a template —</option>
              {TEMPLATES.map(t => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block mb-1 font-medium">Job Title</label>
            <input
              name="title"
              value={form.title}
              onChange={handleChange}
              className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-green-200"
            />
          </div>

          <div>
            <label className="block mb-1 font-medium">Location</label>
            <input
              name="location"
              value={form.location}
              onChange={handleChange}
              className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-green-200"
            />
          </div>

          <div>
            <label className="block mb-1 font-medium">Skills (comma-separated)</label>
            <input
              name="skills"
              value={form.skills}
              onChange={handleChange}
              className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-green-200"
            />
          </div>

          <div>
            <label className="block mb-1 font-medium">Salary Range</label>
            <input
              name="salary"
              value={form.salary}
              onChange={handleChange}
              className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-green-200"
            />
          </div>

          <div>
            <label className="block mb-1 font-medium">Status</label>
            <select
              name="status"
              value={form.status}
              onChange={handleChange}
              className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-green-200"
            >
              <option>Draft</option>
              <option>Published</option>
            </select>
          </div>

          {error && (
            <p className="text-red-500 text-sm mt-2">{error}</p>
          )}

          <div className="flex justify-end space-x-4 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-gray-200 hover:bg-gray-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-green-600 text-white hover:bg-green-700"
            >
              Save
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
