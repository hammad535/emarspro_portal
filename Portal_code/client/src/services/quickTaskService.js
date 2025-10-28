import axios from 'axios';
const API = '/api/quick-tasks';

export function fetchRegistry() {
  return axios.get(`${API}/registry`).then(r => r.data);
}
export function fetchQuickTasks() {
  return axios.get(API).then(r => r.data);
}
export function createQuickTask(key) {
  return axios.post(API, { registry_key: key }).then(r => r.data);
}
export function reorderQuickTask(id, sort_order) {
  return axios.put(`${API}/${id}`, { sort_order });
}
export function deleteQuickTask(id) {
  return axios.delete(`${API}/${id}`);
}
