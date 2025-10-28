// src/services/profileService.js
import axios from 'axios';
const API = '/api/profile';

export function getProfile() {
  return axios.get(API).then(res => res.data);
}

export function updateProfile({ name, email, phone, department, position, avatarFile }) {
  const form = new FormData();
  form.append('name', name);
  form.append('email', email);
  form.append('phone', phone);
  form.append('department', department);
  form.append('position', position);
  if (avatarFile) form.append('avatar', avatarFile);

  return axios.put(API, form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }).then(res => res.data);
}
