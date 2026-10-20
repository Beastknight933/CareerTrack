import { api } from './api.js';

export const applicationService = {
  // Public candidate submission
  submitApplication: (applicationData) => {
    return api.post('/applications', applicationData);
  },

  // Admin management
  getAllApplications: (params) => {
    return api.get('/admin/applications', params);
  },

  getApplicationById: (id) => {
    return api.get(`/admin/applications/${id}`);
  },

  updateStatus: (id, status) => {
    return api.patch(`/admin/applications/${id}/status`, { status });
  },

  // Notes
  getNotes: (applicationId) => {
    return api.get(`/admin/applications/${applicationId}/notes`);
  },

  addNote: (applicationId, content) => {
    return api.post(`/admin/applications/${applicationId}/notes`, { content });
  },

  updateNote: (noteId, content) => {
    return api.put(`/admin/applications/notes/${noteId}`, { content });
  },

  deleteNote: (noteId) => {
    return api.delete(`/admin/applications/notes/${noteId}`);
  },

  // CSV Export
  exportCsv: async (params) => {
    const blob = await api.downloadBlob('/admin/applications/export/csv', params);
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const dateStr = new Date().toISOString().split('T')[0];
    a.download = `careertrack-applications-${dateStr}.csv`;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
  },
};
