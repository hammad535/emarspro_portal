import React, { useState, useEffect } from 'react';
import { X as Close } from 'lucide-react';
import { useQuill } from 'react-quilljs';
import 'quill/dist/quill.snow.css';

const ALL_CATEGORIES = ['HR', 'Operations', 'IT', 'Finance', 'Legal'];

export default function PolicyEditorModal({ initial, onClose, onSave }) {
  const [form, setForm] = useState({
    title: '',
    category: '', // ✅ now a string, not array
    ...initial,
  });

  const { quill, quillRef } = useQuill({
    theme: 'snow',
    modules: {
      toolbar: [
        [{ header: [1, 2, 3, false] }],
        ['bold', 'italic', 'underline', 'strike'],
        [{ list: 'ordered' }, { list: 'bullet' }],
        ['link', 'image'],
        ['clean'],
      ],
    },
  });

  useEffect(() => {
    if (quill && initial.content) {
      quill.clipboard.dangerouslyPasteHTML(initial.content);
    }
  }, [quill, initial.content]);

  useEffect(() => {
    setForm(f => ({
      ...f,
      title: initial.title || '',
      category: initial.category || '',
    }));
  }, [initial.title, initial.category]);

  const selectCategory = cat => {
    setForm(f => ({
      ...f,
      category: f.category === cat ? '' : cat, // toggle if clicked again
    }));
  };

  const handleSubmit = e => {
    e.preventDefault();
    const content = quill ? quill.root.innerHTML : '';
    onSave({ ...form, content });
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-start justify-center z-50 p-4">
      <div className="bg-white rounded-lg w-full max-w-3xl mt-12 shadow-lg overflow-auto max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b">
          <h2 className="text-xl font-semibold">
            {initial.id ? 'Edit Policy' : 'New Policy'}
          </h2>
          <button onClick={onClose}><Close size={20} /></button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 space-y-4">
          {/* Title */}
          <div>
            <label className="font-medium">Title</label>
            <input
              type="text"
              className="w-full border rounded px-3 py-2"
              value={form.title}
              onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
              required
            />
          </div>

          {/* Category */}
          <div>
            <label className="font-medium block mb-1">Category</label>
            <div className="flex flex-wrap gap-2">
              {ALL_CATEGORIES.map(cat => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => selectCategory(cat)}
                  className={`px-3 py-1 rounded-full border ${
                    form.category === cat
                      ? 'bg-blue-600 text-white'
                      : 'bg-white text-gray-700'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Rich Text Editor */}
          <div>
            <label className="font-medium block mb-1">Content</label>
            <div
              ref={quillRef}
              style={{ height: '300px', marginBottom: '2rem' }}
            />
          </div>

          {/* Actions */}
          <div className="flex justify-end space-x-4">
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
              Save
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
