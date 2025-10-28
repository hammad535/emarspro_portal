// src/components/Events/EventsPage.jsx
import React, { useState, useEffect } from 'react';
import {
  fetchEvents,
  createEvent,
  updateEvent,
  deleteEvent,
  syncWithGoogle,
  syncWithOutlook,
} from '../../services/eventsService';
import EventEditorModal from './EventEditorModal';
import { RotateCcw as SyncIcon } from 'lucide-react';

export default function EventsPage() {
  const [events, setEvents]   = useState([]);
  const [filter, setFilter]   = useState('upcoming');
  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState(null);

  // load list
  const load = async () => {
    setLoading(true);
    try {
      const data = await fetchEvents(filter);
      setEvents(data);
    } catch (err) {
      console.error('Failed to load events', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [filter]);

  const handleSave = async ev => {
    // form.event_datetime is "YYYY-MM-DDTHH:mm"
    // Convert to "YYYY-MM-DD HH:mm:00"
    const dt = ev.event_datetime.replace('T', ' ') + ':00';
    const payload = {
      title: ev.title,
      description: ev.description,
      event_datetime: dt,
      push_marketing: ev.push_marketing ? 1 : 0,
    };

    try {
      if (ev.id) await updateEvent(ev.id, payload);
      else       await createEvent(payload);
      setEditing(null);
      await load();
    } catch (err) {
      console.error('Save failed', err);
      alert(err?.response?.data?.error || 'Failed to save event');
    }
  };


  // Delete
  const handleDelete = async id => {
    if (!window.confirm('Delete this event?')) return;
    try {
      await deleteEvent(id);
      await load();
    } catch (err) {
      console.error('Delete failed:', err);
      alert('Failed to delete event');
    }
  };

  // Sync stubs
  const handleGoogleSync = async () => {
    const resp = await syncWithGoogle();
    alert(resp.message);
  };
  const handleOutlookSync = async () => {
    const resp = await syncWithOutlook();
    alert(resp.message);
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Calendar &amp; Events</h1>
        <div className="space-x-2">
          <button
            onClick={() => setEditing({ title: '', description: '', event_datetime: '', push_marketing: 0 })}
            className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
          >
            + New Event
          </button>
          <button
            onClick={handleGoogleSync}
            title="Sync Google Calendar"
            className="p-2 bg-blue-100 rounded hover:bg-blue-200"
          >
            <SyncIcon size={20} /> G-Sync
          </button>
          <button
            onClick={handleOutlookSync}
            title="Sync Outlook Calendar"
            className="p-2 bg-blue-100 rounded hover:bg-blue-200"
          >
            <SyncIcon size={20} /> O-Sync
          </button>
        </div>
      </div>

      {/* filter tabs */}
      <div className="space-x-4">
        {['upcoming', 'past', 'all'].map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3 py-1 rounded ${
              filter === f ? 'bg-gray-800 text-white' : 'bg-gray-200'
            }`}
          >
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      {/* list */}
      {loading ? (
        <p>Loading…</p>
      ) : (
        events.map(ev => (
          <div key={ev.id} className="border rounded p-4 mb-3">
            <div className="flex justify-between items-center">
              <h2 className="text-lg font-semibold">{ev.title}</h2>
              <div className="space-x-2">
                <button
                  onClick={() => setEditing(ev)}
                  className="text-blue-600 hover:underline"
                >
                  Edit
                </button>
                <button
                  onClick={() => handleDelete(ev.id)}
                  className="text-red-600 hover:underline"
                >
                  Delete
                </button>
              </div>
            </div>
            <p className="text-sm text-gray-600 mt-1">
              {new Date(ev.event_datetime).toLocaleString()}
              {ev.push_marketing ? ' • 📣 Marketing' : ''}
            </p>
            <div
              className="prose mt-2"
              dangerouslySetInnerHTML={{ __html: ev.description }}
            />
          </div>
        ))
      )}

      {/* Editor Modal */}
      {editing && (
        <EventEditorModal
          initial={editing}
          onClose={() => setEditing(null)}
          onSave={handleSave}
        />
      )}
    </div>
  );
}
