import { api } from './api.js';

export const jobService = {
  // Public
  getPublishedJobs: (params) => {
    return api.get('/jobs', params);
  },

  getPublishedJobById: (id) => {
    return api.get(`/jobs/${id}`);
  },

  // Admin
  getAllJobsAdmin: (params) => {
    return api.get('/admin/jobs', params);
  },

  getJobByIdAdmin: (id) => {
    return api.get(`/admin/jobs/${id}`);
  },

  createJob: (jobData) => {
    return api.post('/admin/jobs', jobData);
  },

  updateJob: (id, jobData) => {
    return api.put(`/admin/jobs/${id}`, jobData);
  },

  updateJobStatus: (id, status) => {
    return api.patch(`/admin/jobs/${id}/status`, { status });
  },

  deleteJob: (id) => {
    return api.delete(`/admin/jobs/${id}`);
  },
};
