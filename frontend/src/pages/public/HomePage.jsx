import React, { useState, useEffect, useCallback } from 'react';
import { JobCard } from '../../components/jobs/JobCard.jsx';
import { JobFilters } from '../../components/jobs/JobFilters.jsx';
import { Pagination } from '../../components/common/Pagination.jsx';
import { LoadingSpinner } from '../../components/common/LoadingSpinner.jsx';
import { EmptyState } from '../../components/common/EmptyState.jsx';
import { ApplyModal } from './ApplyModal.jsx';
import { jobService } from '../../services/jobService.js';
import { Briefcase, Sparkles, TrendingUp, Users, CheckCircle, ShieldCheck } from 'lucide-react';

export const HomePage = () => {
  const [jobs, setJobs] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 9, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filter state
  const [filters, setFilters] = useState({
    search: '',
    location: '',
    employmentType: 'all',
    experienceLevel: 'all',
    sort: 'newest',
  });

  // Selected job for apply modal
  const [selectedJobForApply, setSelectedJobForApply] = useState(null);

  const fetchJobs = useCallback(async (pageToFetch = 1) => {
    setLoading(true);
    setError(null);
    try {
      const res = await jobService.getPublishedJobs({
        ...filters,
        page: pageToFetch,
        limit: 9,
      });
      setJobs(res.data || []);
      setPagination(res.pagination || { page: 1, limit: 9, total: 0, totalPages: 1 });
    } catch (err) {
      setError(err.message || 'Failed to load job listings');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchJobs(1);
  }, [fetchJobs]);

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const handleResetFilters = () => {
    setFilters({
      search: '',
      location: '',
      employmentType: 'all',
      experienceLevel: 'all',
      sort: 'newest',
    });
  };

  const handlePageChange = (newPage) => {
    fetchJobs(newPage);
    window.scrollTo({ top: 400, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-slate-50/50 pb-16">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-indigo-950 via-slate-900 to-slate-900 text-white pt-16 pb-20 px-4 sm:px-6 lg:px-8">
        {/* Subtle background glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-indigo-500/20 blur-[120px] pointer-events-none rounded-full" />

        <div className="relative max-w-5xl mx-auto text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-400/20 text-indigo-300 text-xs font-semibold uppercase tracking-wider backdrop-blur">
            <Sparkles className="w-3.5 h-3.5" />
            Verified Recruitment Portal
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-tight">
            Find Your Next Career Move <br className="hidden sm:inline" />
            With <span className="bg-gradient-to-r from-indigo-400 via-sky-300 to-emerald-400 bg-clip-text text-transparent">CareerTrack</span>
          </h1>

          <p className="max-w-2xl mx-auto text-slate-300 text-sm sm:text-base leading-relaxed">
            Browse published opportunities, submit your credentials without an account, and experience transparent 6-stage recruitment tracking.
          </p>

          {/* Quick value badges */}
          <div className="flex flex-wrap items-center justify-center gap-4 pt-4 text-xs text-slate-300">
            <span className="flex items-center gap-1.5 bg-slate-800/80 px-3 py-1 rounded-full border border-slate-700">
              <CheckCircle className="w-3.5 h-3.5 text-emerald-400" /> No Account Signup Required
            </span>
            <span className="flex items-center gap-1.5 bg-slate-800/80 px-3 py-1 rounded-full border border-slate-700">
              <ShieldCheck className="w-3.5 h-3.5 text-indigo-400" /> Direct-to-Recruiter Routing
            </span>
            <span className="flex items-center gap-1.5 bg-slate-800/80 px-3 py-1 rounded-full border border-slate-700">
              <TrendingUp className="w-3.5 h-3.5 text-amber-400" /> Active Verified Positions
            </span>
          </div>
        </div>
      </section>

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8">
        {/* Filter Controls Card */}
        <JobFilters
          filters={filters}
          onFilterChange={handleFilterChange}
          onReset={handleResetFilters}
        />

        {/* Results Counter & Status */}
        <div className="flex items-center justify-between mt-8 mb-4">
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Briefcase className="w-5 h-5 text-indigo-600" />
            Available Positions
            {!loading && (
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-slate-200 text-slate-700">
                {pagination.total} {pagination.total === 1 ? 'Job' : 'Jobs'}
              </span>
            )}
          </h2>
        </div>

        {/* Listings Grid */}
        {loading ? (
          <LoadingSpinner size="lg" text="Searching active job postings..." />
        ) : error ? (
          <div className="p-6 bg-rose-50 border border-rose-200 rounded-xl text-center max-w-lg mx-auto text-rose-700 text-sm">
            <p className="font-semibold mb-2">Error loading jobs</p>
            <p>{error}</p>
            <button
              onClick={() => fetchJobs(pagination.page)}
              className="mt-4 px-4 py-2 bg-rose-600 text-white font-semibold text-xs rounded-lg hover:bg-rose-700 transition-colors"
            >
              Retry
            </button>
          </div>
        ) : jobs.length === 0 ? (
          <EmptyState
            title="No matching job postings found"
            description="We couldn't find any published job listings matching your current filter criteria. Try adjusting your search keywords or clearing active filters."
            action={
              <button
                onClick={handleResetFilters}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs rounded-xl shadow-sm transition-colors"
              >
                Clear All Filters
              </button>
            }
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {jobs.map((job) => (
              <JobCard
                key={job._id}
                job={job}
                onApplyClick={(j) => setSelectedJobForApply(j)}
              />
            ))}
          </div>
        )}

        {/* Pagination */}
        {!loading && jobs.length > 0 && (
          <Pagination pagination={pagination} onPageChange={handlePageChange} />
        )}
      </main>

      {/* Apply Modal */}
      {selectedJobForApply && (
        <ApplyModal
          isOpen={Boolean(selectedJobForApply)}
          onClose={() => setSelectedJobForApply(null)}
          job={selectedJobForApply}
        />
      )}
    </div>
  );
};
