// src/components/JobApplication/InterviewScheduler.jsx
import React, { useState } from 'react';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';

export default function InterviewScheduler({ applicants, onSchedule }) {
  const [applicantId, setApplicantId] = useState('');
  const [date, setDate]               = useState(new Date());
  const [time, setTime]               = useState('10:00');
  const [link, setLink]               = useState('');
  const [status, setStatus]           = useState('');

  const handleSchedule = async e => {
    e.preventDefault();
    if (!applicantId) {
      setStatus('Please select a candidate.');
      return;
    }
    try {
      setStatus('Scheduling…');
      // combine date + time into ISO
      const [hours, minutes] = time.split(':');
      const dt = new Date(date);
      dt.setHours(hours, minutes, 0, 0);

      await onSchedule(applicantId, dt.toISOString(), link);
      setStatus('✅ Interview scheduled!');
    } catch (err) {
      console.error(err);
      setStatus('❌ Failed to schedule');
    }
  };

  return (
    <div className="bg-white shadow rounded-xl p-6 space-y-4">
      <h2 className="text-xl font-medium">Schedule Interview</h2>
      <form onSubmit={handleSchedule} className="md:flex space-y-4 md:space-y-0 md:space-x-6">
        {/* Candidate selector */}
        <div className="flex-1">
          <label className="block mb-1">Candidate</label>
          <select
            value={applicantId}
            onChange={e => setApplicantId(e.target.value)}
            className="w-full border rounded px-3 py-2"
          >
            <option value="">— select candidate —</option>
            {applicants.map(a => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </select>
        </div>

        {/* Calendar */}
        <Calendar onChange={setDate} value={date} />

        {/* Time & Link */}
        <div className="flex-1 flex flex-col space-y-4">
          <div>
            <label className="block mb-1">Time</label>
            <input
              type="time"
              value={time}
              onChange={e => setTime(e.target.value)}
              className="border rounded px-3 py-2"
            />
          </div>
          <div>
            <label className="block mb-1">Meeting Link</label>
            <input
              type="url"
              placeholder="https://zoom.us/…"
              value={link}
              onChange={e => setLink(e.target.value)}
              className="border rounded px-3 py-2"
            />
          </div>
          <button className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700">
            Schedule
          </button>
        </div>
      </form>

      {status && <p className="mt-2 text-sm">{status}</p>}
    </div>
  );
}

