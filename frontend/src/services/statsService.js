import { api } from './api.js';

export const statsService = {
  getDashboardStats: () => {
    return api.get('/admin/stats');
  },
};
