import axios from 'axios';

const API = '/api/events';

// Fetch events, optional filter: 'upcoming' | 'past' | undefined
export function fetchEvents(filter) {
  const params = {};
  if (filter) params.filter = filter;
  return axios.get(API, { params }).then(res => res.data);
}

export function fetchEventById(id) {
  return axios.get(`${API}/${id}`).then(res => res.data);
}

export function createEvent(event) {
  // event: { title, description, event_datetime, push_marketing }
  return axios.post(API, event).then(res => res.data);
}

export function updateEvent(id, event) {
  return axios.put(`${API}/${id}`, event).then(res => res.data);
}

export function deleteEvent(id) {
  return axios.delete(`${API}/${id}`).then(res => res.data);
}

// Reminders
export function fetchEventReminders(eventId) {
  return axios.get(`${API}/${eventId}/reminders`).then(res => res.data);
}

export function createEventReminder(eventId, reminder_datetime) {
  return axios
    .post(`${API}/${eventId}/reminders`, { reminder_datetime })
    .then(res => res.data);
}

export function deleteEventReminder(eventId, reminderId) {
  return axios
    .delete(`${API}/${eventId}/reminders/${reminderId}`)
    .then(res => res.data);
}

export function syncWithGoogle() {
  // TODO: wire up real Google Calendar integration
  return Promise.resolve({ message: 'Google sync not yet implemented' });
}
export function syncWithOutlook() {
  // TODO: wire up real Outlook Calendar integration
  return Promise.resolve({ message: 'Outlook sync not yet implemented' });
}