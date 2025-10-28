// src/components/Events/EventEditorModal.jsx
import React, { useState, useEffect } from 'react';
import { X as CloseIcon } from 'lucide-react';

export default function EventEditorModal({ initial = {}, onClose, onSave }) {
  const [form, setForm] = useState({
    id: null,
    title: '',
    description: '',
    event_datetime: '',
    push_marketing: 0,
  });
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);

  // Sync form whenever `initial` changes
  useEffect(() => {
    let dtLocal = '';
    if (initial.event_datetime) {
      const d = new Date(initial.event_datetime);
      if (!isNaN(d)) dtLocal = d.toISOString().slice(0, 16);
    }
    setForm({
      id: initial.id || null,
      title: initial.title || '',
      description: initial.description || '',
      event_datetime: dtLocal,
      push_marketing: initial.push_marketing ? 1 : 0,
    });
    setErrors({});
    setSubmitted(false);
  }, [initial]);

  const handleChange = e => {
    const { name, value, type, checked } = e.target;
    setForm(f => ({
      ...f,
      [name]: type === 'checkbox' ? (checked ? 1 : 0) : value,
    }));
    setErrors(errs => ({ ...errs, [name]: null }));
  };

  const validate = () => {
    const errs = {};
    if (!form.title.trim()) errs.title = 'Title is required.';
    if (!form.event_datetime) errs.event_datetime = 'Date & time is required.';
    if (!form.description.trim()) errs.description = 'Description is required.';
    return errs;
  };

  const handleSubmit = e => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      setSubmitted(true);
      return;
    }
    setSubmitted(false); // Prevent error banner from showing on valid submit
    onSave(form);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg p-6 w-full max-w-md shadow-lg">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold">
            {form.id ? 'Edit Event' : 'New Event'}
          </h2>
          <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded">
            <CloseIcon size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Title */}
          <div>
            <label className="block mb-1 font-medium">Title</label>
            <input
              name="title"
              type="text"
              value={form.title}
              onChange={handleChange}
              className={`w-full border rounded px-3 py-2 focus:ring-2 ${
                errors.title
                  ? 'border-red-500 focus:ring-red-200'
                  : 'focus:ring-green-200'
              }`}
            />
            {errors.title && (
              <p className="mt-1 text-sm text-red-600">{errors.title}</p>
            )}
          </div>

          {/* Date & Time */}
          <div>
            <label className="block mb-1 font-medium">Date & Time</label>
            <input
              name="event_datetime"
              type="datetime-local"
              value={form.event_datetime}
              onChange={handleChange}
              min={new Date().toISOString().slice(0, 16)} // ✅ Prevent past dates
              className={`w-full border rounded px-3 py-2 focus:ring-2 ${
                errors.event_datetime
                  ? 'border-red-500 focus:ring-red-200'
                  : 'focus:ring-green-200'
              }`}
            />
            {errors.event_datetime && (
              <p className="mt-1 text-sm text-red-600">
                {errors.event_datetime}
              </p>
            )}
          </div>

          {/* Description */}
          <div>
            <label className="block mb-1 font-medium">Description</label>
            <textarea
              name="description"
              rows={4}
              value={form.description}
              onChange={handleChange}
              className={`w-full border rounded px-3 py-2 focus:ring-2 ${
                errors.description
                  ? 'border-red-500 focus:ring-red-200'
                  : 'focus:ring-green-200'
              }`}
            />
            {errors.description && (
              <p className="mt-1 text-sm text-red-600">{errors.description}</p>
            )}
          </div>

          {/* Push to Marketing */}
          <div className="flex items-center space-x-2">
            <input
              name="push_marketing"
              type="checkbox"
              checked={!!form.push_marketing}
              onChange={handleChange}
              className="h-4 w-4"
            />
            <label className="font-medium">Push to Marketing</label>
          </div>

          {/* Error Banner */}
          {submitted && Object.keys(errors).length > 0 && (
            <p className="text-red-600 text-sm">
              Please fix the errors above before saving.
            </p>
          )}

          {/* Actions */}
          <div className="flex justify-end space-x-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-gray-200 rounded hover:bg-gray-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
            >
              Save
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
