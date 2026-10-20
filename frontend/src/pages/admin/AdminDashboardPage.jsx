import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { statsService } from '../../services/statsService.js';
import { StatCard } from '../../components/admin/StatCard.jsx';
import { ApplicationStatusBadge } from '../../components/common/Badge.jsx';
import { LoadingSpinner } from '../../components/common/LoadingSpinner.jsx';
import {
  Briefcase,
  CheckCircle,
  Clock,
  Archive,
  Users,
  AlertCircle,
  ArrowRight,
  TrendingUp,
  FileSpreadsheet,
} from 'lucide-react';
import { formatRelativeDate } from '../../utils/formatters.js';
import { APPLICATION_STATUSES, STATUS_COLORS } from '../../utils/constants.js';

export const AdminDashboardPage = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await statsService.getDashboardStats();
        setStats(res.data);
      } catch (err) {
        setError(err.message || 'Failed to fetch recruitment analytics');
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  if (loading) {
    return <LoadingSpinner size="lg" text="Compiling recruitment analytics..." />;
  }

  if (error || !stats) {
    return (
      <div className="p-6 bg-rose-50 border border-rose-200 rounded-2xl text-rose-700 text-center max-w-lg mx-auto">
        <AlertCircle className="w-8 h-8 mx-auto mb-2 text-rose-500" />
        <h3 className="font-bold text-lg mb-1">Error Loading Dashboard</h3>
        <p className="text-sm mb-4">{error}</p>
        <button
          onClick={() => window.location.reload()}
          className="px-4 py-2 bg-rose-600 text-white rounded-lg text-xs font-semibold"
        >
          Retry
        </button>
      </div>
    );
  }

  const { jobs, applications, recentApplications } = stats;

  return (
    <div className="space-y-8">
      {/* Header title & quick actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Recruitment Overview
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Real-time pipeline metrics and recruitment statistics from persistent MongoDB records.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            to="/admin/jobs"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-semibold rounded-xl transition-colors shadow-sm"
          >
            <Briefcase className="w-4 h-4 text-indigo-500" />
            Manage Jobs
          </Link>
          <Link
            to="/admin/applications"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-xl transition-colors shadow-sm"
          >
            <Users className="w-4 h-4" />
            View All Applications
          </Link>
        </div>
      </div>

      {/* Top Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        <StatCard
          title="Total Applications"
          value={applications.total}
          subtitle="All candidates received"
          icon={Users}
          color="blue"
        />
        <StatCard
          title="Active Openings"
          value={jobs.active}
          subtitle="Currently accepting candidates"
          icon={CheckCircle}
          color="emerald"
        />
        <StatCard
          title="Total Job Postings"
          value={jobs.total}
          subtitle={`${jobs.draft} draft, ${jobs.closed} closed`}
          icon={Briefcase}
          color="indigo"
        />
        <StatCard
          title="Expired / Closed"
          value={jobs.expired + jobs.closed}
          subtitle={`${jobs.expired} expired, ${jobs.closed} manual`}
          icon={Archive}
          color="amber"
        />
      </div>

      {/* 6-Stage Application Pipeline Section */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-7 shadow-sm">
        <div className="flex items-center justify-between mb-6 pb-3 border-b border-slate-100">
          <div>
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-indigo-600" />
              6-Stage Recruitment Pipeline
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Breakdown across official guideline candidate stages.
            </p>
          </div>
          <Link
            to="/admin/applications"
            className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 inline-flex items-center gap-1"
          >
            Manage Pipeline <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Status Cards Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
          {APPLICATION_STATUSES.map((statusName) => {
            const count = applications.statusBreakdown[statusName] || 0;
            const percentage =
              applications.total > 0 ? Math.round((count / applications.total) * 100) : 0;
            const style = STATUS_COLORS[statusName];

            return (
              <div
                key={statusName}
                className={`p-4 rounded-xl border ${style.border} ${style.bg} flex flex-col justify-between`}
              >
                <div>
                  <span className={`text-[11px] font-bold block ${style.text} truncate`}>
                    {statusName}
                  </span>
                  <span className="text-2xl font-black text-slate-900 mt-1 block">
                    {count}
                  </span>
                </div>
                <div className="mt-3 pt-2 border-t border-slate-200/50 flex items-center justify-between text-[11px] text-slate-500 font-medium">
                  <span>{percentage}%</span>
                  <span className={`w-2 h-2 rounded-full ${style.dot}`} />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Recent Applications Activity Table */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-7 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-base font-bold text-slate-900">Recent Candidate Activity</h2>
            <p className="text-xs text-slate-500">Most recent submissions across all jobs.</p>
          </div>
          <Link
            to="/admin/applications"
            className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 inline-flex items-center gap-1"
          >
            View All ({applications.total}) <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {recentApplications.length === 0 ? (
          <p className="text-xs text-slate-400 py-6 text-center">No applications recorded yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-slate-400 font-semibold text-[11px] uppercase tracking-wider">
                  <th className="py-3 px-3">Candidate</th>
                  <th className="py-3 px-3">Job Applied For</th>
                  <th className="py-3 px-3">Applied</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentApplications.map((app) => (
                  <tr key={app._id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3.5 px-3">
                      <p className="font-bold text-slate-900">{app.candidateName}</p>
                      <p className="text-xs text-slate-400">{app.candidateEmail}</p>
                    </td>
                    <td className="py-3.5 px-3">
                      <p className="font-medium text-slate-800">
                        {app.jobId?.title || 'Unknown Position'}
                      </p>
                      <p className="text-xs text-slate-400">{app.jobId?.company}</p>
                    </td>
                    <td className="py-3.5 px-3 text-xs text-slate-500">
                      {formatRelativeDate(app.appliedAt)}
                    </td>
                    <td className="py-3.5 px-3">
                      <ApplicationStatusBadge status={app.status} />
                    </td>
                    <td className="py-3.5 px-3 text-right">
                      <Link
                        to={`/admin/applications?id=${app._id}`}
                        className="text-xs font-semibold text-indigo-600 hover:text-indigo-800"
                      >
                        Review →
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
