import api from './api';
import { todayInput } from '../utils/format';

export const getJobs = (params = {}) => api.get('/jobs', { params }).then((res) => res.data);

export const getJob = (id) => api.get(`/jobs/${id}`).then((res) => res.data);

export const createJob = (payload) => api.post('/jobs', payload).then((res) => res.data);

export const updateJob = (id, payload) => api.put(`/jobs/${id}`, payload).then((res) => res.data);

export const deleteJob = (id) => api.delete(`/jobs/${id}`).then((res) => res.data);

// We send today's local date so "due today" is correct in the user's timezone.
export const getDashboardStats = () =>
  api.get('/dashboard/stats', { params: { today: todayInput() } }).then((res) => res.data);
