// src/components/Events/EventList.jsx
import React from 'react';
import { Edit2, Trash2 } from 'lucide-react';

export default function EventList({ events, loading, onEdit, onDelete }) {
  if (loading) return <p>Loading events…</p>;
  if (!events.length) return <p className="text-gray-500">No events to show.</p>;

  return (
    <div className="bg-white shadow rounded overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-4 py-2 text-left text-sm font-medium text-gray-700">Title</th>
            <th className="px-4 py-2 text-left text-sm font-medium text-gray-700">Date / Time</th>
            <th className="px-4 py-2 text-left text-sm font-medium text-gray-700">Reminder</th>
            <th className="px-4 py-2 text-left text-sm font-medium text-gray-700">Push to Marketing</th>
            <th className="px-4 py-2 text-center text-sm font-medium text-gray-700">Actions</th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {events.map(ev => (
            <tr key={ev.id}>
              <td className="px-4 py-2 text-sm text-gray-800">{ev.title}</td>
              <td className="px-4 py-2 text-sm text-gray-600">
                {new Date(ev.dateTime).toLocaleString()}
              </td>
              <td className="px-4 py-2 text-sm text-gray-600">{ev.reminder || '—'}</td>
              <td className="px-4 py-2 text-sm">
                {ev.pushToMarketing
                  ? <span className="text-green-600 font-medium">Yes</span>
                  : <span className="text-gray-400">No</span>}
              </td>
              <td className="px-4 py-2 text-center space-x-2">
                <button
                  onClick={() => onEdit(ev)}
                  title="Edit"
                  className="p-1 hover:bg-gray-100 rounded"
                >
                  <Edit2 size={16}/>
                </button>
                <button
                  onClick={() => onDelete(ev.id)}
                  title="Delete"
                  className="p-1 hover:bg-gray-100 rounded text-red-600"
                >
                  <Trash2 size={16}/>
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
