// src/services/testService.js
import axios from 'axios';

const API = '/api/tests';

export function fetchTests() {
  return axios
    .get(API)
    .then(res => res.data);
}

export function createTest(data) {
  // data: { category, title, questions: [...] }
  return axios
    .post(API, data)
    .then(res => res.data);
}

export function updateTest(id, data) {
  return axios
    .put(`${API}/${id}`, data)
    .then(res => res.data);
}

export function deleteTest(id) {
  return axios
    .delete(`${API}/${id}`)
    .then(res => res.data);
}

export function getQuickLink(testId) {
  return axios
    .post(`/api/tests/${testId}/link`)
    .then(r => r.data.link);
}



export function fetchTest(id) {
  return axios.get(`${API}/${id}`).then(res => res.data);
}


export function fetchLaunch(token) {
  return axios
    .get(`${API}/launch/${token}`)
    .then(res => res.data);
}

// new: validate before you start
export function validateLaunch(token, info) {
  // info = { email, jobPost? }
  return axios
    .get(`${API}/launch/${token}/validate`, { params: info })
    .then(res => res.data);
}

export function submitLaunchInfo(token, info) {
  // info = { full_name, email, job_post? }
  return axios
    .post(`${API}/launch/${token}/info`, info)
    .then(res => res.data);
}

export function submitAnswers(token, answers) {
  // answers = { [questionId]: selectedOptionIndex or answerText }
  return axios
    .post(`${API}/launch/${token}/submit`, { answers })
    .then(res => res.data);
}


export function fetchInstances(filters) {
  return axios.get(`${API}/instances`, { params: filters }).then(r => r.data);
}
export function fetchInstance(instanceId) {
  return axios.get(`${API}/instances/${instanceId}`).then(r => r.data);
}
export function updateInstanceScore(id, score) {
  return axios.patch(`${API}/instances/${id}/score`, { score }).then(r => r.data);
}