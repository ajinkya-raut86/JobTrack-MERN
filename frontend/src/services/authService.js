import api from './api';

export const registerUser = (payload) => api.post('/auth/register', payload).then((res) => res.data);

export const loginUser = (payload) => api.post('/auth/login', payload).then((res) => res.data);

export const getMe = () => api.get('/auth/me').then((res) => res.data);

export const updateProfile = (payload) => api.put('/users/profile', payload).then((res) => res.data);

export const changePassword = (payload) =>
  api.put('/users/change-password', payload).then((res) => res.data);
