import { api } from './api.js';

export const authService = {
  login: async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    if (res.data?.token) {
      localStorage.setItem('careertrack_token', res.data.token);
      localStorage.setItem('careertrack_admin', JSON.stringify(res.data.admin));
    }
    return res;
  },

  getMe: async () => {
    return api.get('/auth/me');
  },

  logout: async () => {
    try {
      await api.post('/auth/logout', {});
    } finally {
      localStorage.removeItem('careertrack_token');
      localStorage.removeItem('careertrack_admin');
    }
  },

  getStoredAdmin: () => {
    const data = localStorage.getItem('careertrack_admin');
    try {
      return data ? JSON.parse(data) : null;
    } catch {
      return null;
    }
  },

  hasToken: () => {
    return Boolean(localStorage.getItem('careertrack_token'));
  },
};
