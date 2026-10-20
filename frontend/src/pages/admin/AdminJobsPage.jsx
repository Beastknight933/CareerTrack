import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { jobService } from '../../services/jobService.js';
import { JobStatusBadge } from '../../components/common/Badge.jsx';
import { JobFormModal } from '../../components/admin/JobFormModal.jsx';
import { Pagination } from '../../components/common/Pagination.jsx';
import { LoadingSpinner } from '../../components/common/LoadingSpinner.jsx';
import { EmptyState } from '../../components/common/EmptyState.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import {
  Briefcase,
  Plus,
  Search,
  Filter,
  Edit2,
  Trash2,
  ExternalLink,
  Users,
  CheckCircle,
  XCircle,
  Archive,
} from 'lucide-react';
import { formatSalary, formatDate } from '../../utils/formatters.js';

export const AdminJobsPage = () => {
  const { showToast } = useToast();

  const [jobs, setJobs] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  // Modals
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [jobToEdit, setJobToEdit] = useState(null);

  const fetchJobs = useCallback(async (page = 1) => {
    setLoading(true);
    try {
      const res = await jobService.getAllJobsAdmin({
        search,
        status: statusFilter,
        page,
        limit: 10,
      });
      setJobs(res.data || []);
      setPagination(res.pagination || { page: 1, limit: 10, total: 0, totalPages: 1 });
    } catch (err) {
      showToast('error', err.message || 'Failed to fetch jobs');
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, showToast]);

  useEffect(() => {
    fetchJobs(1);
  }, [fetchJobs]);

  const handleCreateNew = () => {
    setJobToEdit(null);
    setIsModalOpen(true);
  };

  const handleEdit = (job) => {
    setJobToEdit(job);
    setIsModalOpen(true);
  };

  const handleStatusChange = async (jobId, newStatus) => {
    try {
      await jobService.updateJobStatus(jobId, newStatus);
      showToast('success', `Job status changed to '${newStatus}'`);
      fetchJobs(pagination.page);
    } catch (err) {
      showToast('error', err.message || 'Failed to update job status');
    }
  };

  const handleDelete = async (job) => {
    const confirmed = window.confirm(
      `Are you sure you want to remove or archive '${job.title}'? If applications exist, the job will be safely archived to preserve candidate history.`
    );
    if (!confirmed) return;

    try {
      const res = await jobService.deleteJob(job._id);
      showToast('info', res.message || 'Job archived / deleted successfully');
      fetchJobs(pagination.page);
    } catch (err) {
      showToast('error', err.message || 'Failed to delete job');
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Job Openings Management
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Create, edit, publish, close, and monitor job listings.
          </p>
        </div>

        <button
          onClick={handleCreateNew}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs sm:text-sm rounded-xl shadow-sm transition-colors"
        >
          <Plus className="w-4 h-4" />
          Create New Job
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Search title, company, location..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1">
            <Filter className="w-3.5 h-3.5" /> Status:
          </span>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="text-xs font-semibold px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="all">All Statuses</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
            <option value="closed">Closed</option>
            <option value="archived">Archived</option>
          </select>
        </div>
      </div>

      {/* Jobs Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="py-16">
            <LoadingSpinner size="lg" text="Loading job records..." />
          </div>
        ) : jobs.length === 0 ? (
          <div className="py-8">
            <EmptyState
              icon={Briefcase}
              title="No job postings found"
              description="No job records matched your search filters."
              action={
                <button
                  onClick={handleCreateNew}
                  className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-semibold"
                >
                  Create First Job
                </button>
              }
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-slate-50/80 border-b border-slate-200 text-slate-500 font-bold text-[11px] uppercase tracking-wider">
                <tr>
                  <th className="py-3.5 px-4">Title & Company</th>
                  <th className="py-3.5 px-4">Type / Location</th>
                  <th className="py-3.5 px-4">Compensation</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-center">Applications</th>
                  <th className="py-3.5 px-4">Deadline</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {jobs.map((job) => (
                  <tr key={job._id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="py-3.5 px-4">
                      <p className="font-bold text-slate-900 line-clamp-1">{job.title}</p>
                      <p className="text-xs text-indigo-600 font-medium">{job.company}</p>
                    </td>

                    <td className="py-3.5 px-4 text-slate-600">
                      <p className="font-medium text-slate-800">{job.employmentType}</p>
                      <p className="text-xs text-slate-400">{job.location}</p>
                    </td>

                    <td className="py-3.5 px-4 font-semibold text-slate-700">
                      {formatSalary(job.salaryRange)}
                    </td>

                    <td className="py-3.5 px-4">
                      <JobStatusBadge
                        status={job.status}
                        isArchived={job.isArchived}
                        isPastDeadline={job.isPastDeadline}
                      />
                    </td>

                    <td className="py-3.5 px-4 text-center">
                      <Link
                        to={`/admin/applications?jobId=${job._id}`}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-indigo-50 text-indigo-700 hover:bg-indigo-100 border border-indigo-200 transition-colors"
                        title="View applications for this job"
                      >
                        <Users className="w-3.5 h-3.5" />
                        {job.applicationCount || 0}
                      </Link>
                    </td>

                    <td className="py-3.5 px-4 text-xs text-slate-500">
                      {job.deadline ? formatDate(job.deadline) : 'Rolling'}
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {/* Status Switcher quick action */}
                        {job.status === 'published' ? (
                          <button
                            onClick={() => handleStatusChange(job._id, 'closed')}
                            className="p-1.5 rounded-lg text-amber-600 hover:bg-amber-50"
                            title="Close applications"
                          >
                            <XCircle className="w-4 h-4" />
                          </button>
                        ) : job.status === 'closed' || job.status === 'draft' ? (
                          <button
                            onClick={() => handleStatusChange(job._id, 'published')}
                            className="p-1.5 rounded-lg text-emerald-600 hover:bg-emerald-50"
                            title="Publish job opening"
                          >
                            <CheckCircle className="w-4 h-4" />
                          </button>
                        ) : null}

                        {/* View live public page */}
                        {job.status === 'published' && !job.isArchived && (
                          <Link
                            to={`/jobs/${job._id}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-slate-100"
                            title="View Public Page"
                          >
                            <ExternalLink className="w-4 h-4" />
                          </Link>
                        )}

                        {/* Edit Job */}
                        <button
                          onClick={() => handleEdit(job)}
                          className="p-1.5 rounded-lg text-slate-600 hover:text-indigo-600 hover:bg-slate-100"
                          title="Edit Job Details"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>

                        {/* Delete or Archive */}
                        <button
                          onClick={() => handleDelete(job)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                          title="Delete or Archive Job"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {!loading && jobs.length > 0 && (
          <div className="px-4 pb-4">
            <Pagination
              pagination={pagination}
              onPageChange={(page) => fetchJobs(page)}
            />
          </div>
        )}
      </div>

      {/* Create / Edit Modal */}
      {isModalOpen && (
        <JobFormModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          jobToEdit={jobToEdit}
          onJobSaved={() => fetchJobs(pagination.page)}
        />
      )}
    </div>
  );
};
