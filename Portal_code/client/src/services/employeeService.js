// src/services/employeeService.js
import axios from 'axios';

const API = '/api/employees';

export function fetchEmployees(search = '', department = 'All') {
  const params = {};
  if (search) params.search = search;
  if (department && department !== 'All') params.department = department;
  return axios.get(API, { params }).then(r => r.data);
}

export function fetchEmployeeById(id) {
  return axios.get(`${API}/${id}`).then(r => r.data);
}

export function createEmployee(data) {
  return axios.post(API, data).then(r => r.data);
}

export function updateEmployee(id, data) {
  return axios.put(`${API}/${id}`, data).then(r => r.data);
}

export function deleteEmployee(id) {
  return axios.delete(`${API}/${id}`).then(r => r.data);
}

export function updateEmployeeStatus(id, status) {
  return axios.patch(`${API}/${id}/status`, { status }).then(r => r.data);
}

export function uploadEmployeeDocument(id, file) {
  const form = new FormData();
  form.append('file', file);
  return axios
    .post(`${API}/${id}/documents`, form, {
      headers: { 'Content-Type': 'multipart/form-data' }
    })
    .then(r => r.data);
}

export function deleteEmployeeDocument(id, docId) {
  return axios
    .delete(`${API}/${id}/documents/${docId}`)
    .then(r => r.data);
}

// ── Reviews ─────────────────────────────────────────────────────────────────

export function fetchEmployeeReviews(id) {
  return axios.get(`${API}/${id}/reviews`).then(r => r.data);
}

export async function createEmployeeReview(id, { year, review }) {
  try {
    const r = await axios.post(`${API}/${id}/reviews`, { year, review });
    return r.data;
  } catch (e) {
    if (e.response?.status === 409) {
      // throw a JS error with the backend message
      throw new Error(e.response.data.error);
    }
    throw e;
  }
}

export function updateEmployeeReview(id, reviewId, { year, review }) {
  return axios
    .put(`${API}/${id}/reviews/${reviewId}`, { year, review })
    .then(r => r.data);
}

export function deleteEmployeeReview(id, reviewId) {
  return axios
    .delete(`${API}/${id}/reviews/${reviewId}`)
    .then(r => r.data);
}
