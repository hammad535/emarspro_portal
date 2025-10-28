
import axios from 'axios';

const BASE_URL = '/api/jobs/posts';

export const getJobPosts = () =>
  axios.get(BASE_URL).then(res => res.data);

export const createJobPost = post =>
  axios.post(BASE_URL, post).then(res => res.data);

export const updateJobPost = (id, post) =>
  axios.put(`${BASE_URL}/${id}`, post).then(res => res.data);

export const deleteJobPost = id =>
  axios.delete(`${BASE_URL}/${id}`).then(res => res.data);
