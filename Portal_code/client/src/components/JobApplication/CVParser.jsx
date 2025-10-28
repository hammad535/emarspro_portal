// src/components/JobApplication/CVParser.jsx
import React, { useState } from 'react';

export default function CVParser({ onUpload }) {
  const [file, setFile]       = useState(null);
  const [keywords, setKeywords] = useState('');
  const [status, setStatus]   = useState('');

  const handleSubmit = async e => {
    e.preventDefault();
    if (!file || !keywords) {
      setStatus('Please select a file and enter keywords.');
      return;
    }
    setStatus('Uploading & parsing…');
    try {
      const result = await onUpload(file, keywords);
      if (result.irrelevant) {
        setStatus(`Irrelevant CV (no keywords found: ${result.keywords.join(', ')})`);
      } else {
        setStatus(`Applicant ${result.name} created.`);
      }
    } catch {
      setStatus('Failed to upload & parse CV');
    }
  };

  return (
    <div className="bg-white shadow rounded-xl p-6 space-y-4">
      <h2 className="text-xl font-medium">CV Parser</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          type="text"
          placeholder="Enter keywords (comma-separated)"
          value={keywords}
          onChange={e => setKeywords(e.target.value)}
          className="w-full border rounded px-3 py-2"
        />
        <input
          type="file"
          accept=".pdf,.doc,.docx"
          onChange={e => setFile(e.target.files[0])}
          className="w-full border rounded px-3 py-2"
        />
        <button
          type="submit"
          className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
        >
          Upload & Parse
        </button>
      </form>
      {status && <p className="text-sm text-gray-700">{status}</p>}
    </div>
  );
}
