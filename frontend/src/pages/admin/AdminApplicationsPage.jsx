import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { applicationService } from '../../services/applicationService.js';
import { jobService } from '../../services/jobService.js';
import { ApplicationStatusBadge } from '../../components/common/Badge.jsx';
import { ApplicationDetailDrawer } from '../../components/admin/ApplicationDetailDrawer.jsx';
import { Pagination } from '../../components/common/Pagination.jsx';
import { LoadingSpinner } from '../../components/common/LoadingSpinner.jsx';
import { EmptyState } from '../../components/common/EmptyState.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { APPLICATION_STATUSES } from '../../utils/constants.js';
import { formatDate, formatRelativeDate } from '../../utils/formatters.js';
import {
  Users,
  Search,
  Filter,
  FileSpreadsheet,
  Calendar,
  Eye,
  RotateCcw,
  Briefcase,
  ChevronDown,
} from 'lucide-react';

export const AdminApplicationsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { showToast } = useToast();

  const [applications, setApplications] = useState([]);
  const [jobsList, setJobsList] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);

  // Filters
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [jobFilter, setJobFilter] = useState(searchParams.get('jobId') || 'all');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  // Selected application for detail review drawer
  const [selectedAppId, setSelectedAppId] = useState(searchParams.get('id') || null);

  // Fetch available jobs for filter dropdown
  useEffect(() => {
    const fetchJobs = async () => {
      try {
        const res = await jobService.getAllJobsAdmin({ limit: 100 });
        setJobsList(res.data || []);
      } catch (err) {
        console.error('Failed to load jobs list for filter:', err);
      }
    };
    fetchJobs();
  }, []);

  const fetchApplications = useCallback(async (page = 1) => {
    setLoading(true);
    try {
      const res = await applicationService.getAllApplications({
        search,
        status: statusFilter !== 'all' ? statusFilter : undefined,
        jobId: jobFilter !== 'all' ? jobFilter : undefined,
        startDate: startDate || undefined,
        endDate: endDate || undefined,
        page,
        limit: 10,
      });
      setApplications(res.data || []);
      setPagination(res.pagination || { page: 1, limit: 10, total: 0, totalPages: 1 });
    } catch (err) {
      showToast('error', err.message || 'Failed to fetch candidate applications');
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, jobFilter, startDate, endDate, showToast]);

  useEffect(() => {
    fetchApplications(1);
  }, [fetchApplications]);

  const handleResetFilters = () => {
    setSearch('');
    setStatusFilter('all');
    setJobFilter('all');
    setStartDate('');
    setEndDate('');
    setSearchParams({});
  };

  const handleExportCsv = async () => {
    setExporting(true);
    try {
      showToast('info', 'Generating CSV export with formula injection sanitization...');
      await applicationService.exportCsv({
        search,
        status: statusFilter !== 'all' ? statusFilter : undefined,
        jobId: jobFilter !== 'all' ? jobFilter : undefined,
        startDate: startDate || undefined,
        endDate: endDate || undefined,
      });
      showToast('success', 'Candidate CSV downloaded successfully.');
    } catch (err) {
      showToast('error', err.message || 'Failed to export CSV');
    } finally {
      setExporting(false);
    }
  };

  const handleStatusUpdated = (appId, newStatus) => {
    setApplications((prev) =>
      prev.map((app) => (app._id === appId ? { ...app, status: newStatus } : app))
    );
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Candidate Applications
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Review applicant submissions, track candidate stages, and manage confidential evaluation notes.
          </p>
        </div>

        <button
          onClick={handleExportCsv}
          disabled={exporting}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold text-xs sm:text-sm rounded-xl shadow-sm transition-colors"
        >
          <FileSpreadsheet className="w-4 h-4" />
          {exporting ? 'Exporting...' : 'Export Filtered CSV'}
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {/* Keyword search */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              placeholder="Search candidate name or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {/* Job Filter */}
          <div>
            <select
              value={jobFilter}
              onChange={(e) => setJobFilter(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="all">All Jobs ({jobsList.length})</option>
              {jobsList.map((j) => (
                <option key={j._id} value={j._id}>
                  {j.title} ({j.company})
                </option>
              ))}
            </select>
          </div>

          {/* Status Filter */}
          <div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="all">All Pipeline Stages</option>
              {APPLICATION_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>

          {/* Reset button */}
          <div className="flex items-center gap-2">
            <button
              onClick={handleResetFilters}
              className="inline-flex items-center gap-1.5 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl transition-colors w-full justify-center"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Filters
            </button>
          </div>
        </div>

        {/* Date Range row */}
        <div className="flex flex-wrap items-center gap-3 pt-3 border-t border-slate-100 text-xs text-slate-600">
          <span className="font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5" /> Date Range:
          </span>
          <div className="flex items-center gap-2">
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="px-2.5 py-1 bg-slate-50 border border-slate-200 rounded-lg text-xs"
              placeholder="From"
            />
            <span>to</span>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="px-2.5 py-1 bg-slate-50 border border-slate-200 rounded-lg text-xs"
              placeholder="To"
            />
          </div>
        </div>
      </div>

      {/* Applications Datatable */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="py-16">
            <LoadingSpinner size="lg" text="Retrieving candidate applications..." />
          </div>
        ) : applications.length === 0 ? (
          <div className="py-8">
            <EmptyState
              icon={Users}
              title="No applications found"
              description="No candidate applications match the selected job, status, or date range filters."
              action={
                <button
                  onClick={handleResetFilters}
                  className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-semibold"
                >
                  Clear Filters
                </button>
              }
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-slate-50/80 border-b border-slate-200 text-slate-500 font-bold text-[11px] uppercase tracking-wider">
                <tr>
                  <th className="py-3.5 px-4">Candidate</th>
                  <th className="py-3.5 px-4">Job Opening</th>
                  <th className="py-3.5 px-4">Education / Experience</th>
                  <th className="py-3.5 px-4">Applied Date</th>
                  <th className="py-3.5 px-4">Current Status</th>
                  <th className="py-3.5 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {applications.map((app) => (
                  <tr key={app._id} className="hover:bg-slate-50/60 transition-colors">
                    {/* Candidate Name, Email, Phone */}
                    <td className="py-3.5 px-4">
                      <p className="font-bold text-slate-900">{app.candidateName}</p>
                      <p className="text-xs text-indigo-600 font-medium">{app.candidateEmail}</p>
                      <p className="text-xs text-slate-400">{app.candidatePhone}</p>
                    </td>

                    {/* Job Details */}
                    <td className="py-3.5 px-4">
                      <p className="font-semibold text-slate-800 line-clamp-1">
                        {app.jobId?.title || 'Unknown Position'}
                      </p>
                      <p className="text-xs text-slate-400">{app.jobId?.company}</p>
                    </td>

                    {/* Education & Experience preview */}
                    <td className="py-3.5 px-4 max-w-xs">
                      <p className="text-xs text-slate-700 font-medium truncate">
                        {app.educationalQualifications}
                      </p>
                      <p className="text-xs text-slate-400 truncate mt-0.5">{app.experience}</p>
                    </td>

                    {/* Applied Date */}
                    <td className="py-3.5 px-4 text-xs text-slate-600 whitespace-nowrap">
                      <p className="font-medium text-slate-800">{formatDate(app.appliedAt)}</p>
                      <p className="text-slate-400 text-[11px]">
                        {formatRelativeDate(app.appliedAt)}
                      </p>
                    </td>

                    {/* Status Badge */}
                    <td className="py-3.5 px-4">
                      <ApplicationStatusBadge status={app.status} />
                    </td>

                    {/* Action: Open Drawer */}
                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={() => setSelectedAppId(app._id)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-semibold text-xs rounded-lg transition-colors border border-indigo-200"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        Review
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {!loading && applications.length > 0 && (
          <div className="px-4 pb-4">
            <Pagination
              pagination={pagination}
              onPageChange={(page) => fetchApplications(page)}
            />
          </div>
        )}
      </div>

      {/* Review Drawer / Modal */}
      {selectedAppId && (
        <ApplicationDetailDrawer
          isOpen={Boolean(selectedAppId)}
          onClose={() => {
            setSelectedAppId(null);
            setSearchParams({});
          }}
          applicationId={selectedAppId}
          onStatusUpdated={handleStatusUpdated}
        />
      )}
    </div>
  );
};
