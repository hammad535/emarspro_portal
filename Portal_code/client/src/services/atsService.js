// src/services/atsService.js
import axios from 'axios';

const API = '/api/ats';

export const uploadCV = (file, job_id, keywords) => {
  const form = new FormData();
  form.append('cv', file);
  form.append('job_id', job_id);
  form.append('keywords', keywords);
  return axios
    .post(`${API}/upload-cv`, form, {
      headers: { 'Content-Type': 'multipart/form-data' }
    })
    .then(res => res.data); 
};

export const fetchApplicants = jobId =>
  axios
    .get(`${API}/applicants`, { params: jobId ? { job_id: jobId } : {} })
    .then(r => r.data);


export const createApplicant = data =>
  axios.post(`${API}/applicants`, data).then(r => r.data);


export const updateApplicantStatus = (id, status) =>
  axios.put(`${API}/applicants/${id}/status`, { status }).then(r => r.data);

export const scheduleInterview = (id, interview_time, meeting_link) =>
  axios.put(`${API}/applicants/${id}/interview`, { interview_time, meeting_link })
       .then(r => r.data);

export const submitFeedback = (id, feedback) =>
  axios.put(`${API}/applicants/${id}/feedback`, feedback).then(r => r.data);

// src/services/atsService.js
export function deleteApplicant(id) {
  return axios.delete(`/api/ats/applicants/${id}`);
}
