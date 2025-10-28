import axios from 'axios';
const API = '/api/policies';

export function fetchPolicies() {
  return axios.get(API).then(r => r.data);
}

export function createPolicy(data) {
  return axios.post(API, data).then(r => r.data);
}
export function updatePolicy(id, data) {
  return axios.put(`${API}/${id}`, data).then(r => r.data);
}
export function archivePolicy(id) {
  return axios.patch(`${API}/${id}/archive`).then(r => r.data);
}
export function fetchPolicyHistory(id) {
  return axios.get(`${API}/${id}/history`).then(r => r.data);
}

export function fetchPolicy(id) {
  return axios
    .get(`/api/policies/${id}`)
    .then(r => r.data);
}

export function deletePolicy(id) {
  return axios.delete(`${API}/${id}`).then(r => r.data);
}

export function unarchivePolicy(id) {
  return axios
    .patch(`/api/policies/${id}/unarchive`)
    .then(r => r.data);
}