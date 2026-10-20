import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { jobService } from '../../services/jobService.js';
import { LoadingSpinner } from '../../components/common/LoadingSpinner.jsx';
import { ApplyModal } from './ApplyModal.jsx';
import {
  ArrowLeft,
  Building,
  MapPin,
  Briefcase,
  DollarSign,
  Calendar,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Send,
  Share2,
} from 'lucide-react';
import { formatSalary, formatDate, formatRelativeDate } from '../../utils/formatters.js';
import { useToast } from '../../context/ToastContext.jsx';

export const JobDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isApplyModalOpen, setIsApplyModalOpen] = useState(false);

  useEffect(() => {
    const fetchJob = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await jobService.getPublishedJobById(id);
        setJob(res.data);
      } catch (err) {
        setError(err.message || 'The requested job posting could not be found or has expired.');
      } finally {
        setLoading(false);
      }
    };

    fetchJob();
  }, [id]);

  const handleShare = () => {
    if (navigator.share) {
      navigator
        .share({
          title: `${job.title} at ${job.company}`,
          url: window.location.href,
        })
        .catch(() => {});
    } else {
      navigator.clipboard.writeText(window.location.href);
      showToast('info', 'Link copied to clipboard!');
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <LoadingSpinner size="lg" text="Loading job specifications..." />
      </div>
    );
  }

  if (error || !job) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <div className="w-16 h-16 bg-rose-50 text-rose-600 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-rose-200">
          <AlertTriangle className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-bold text-slate-900 mb-2">Opportunity Not Available</h2>
        <p className="text-slate-500 mb-6">{error || 'Job is no longer accepting applications.'}</p>
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm rounded-xl transition-colors shadow-sm"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to All Jobs
        </Link>
      </div>
    );
  }

  const isExpired = job.deadline && new Date(job.deadline).getTime() < Date.now();
  const isAccepting = job.isAcceptingApplications && !isExpired;

  return (
    <div className="min-h-screen bg-slate-50/60 pb-20 pt-6">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Navigation back */}
        <div className="mb-6">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-slate-600 hover:text-indigo-600 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Job Listings
          </Link>
        </div>

        {/* Header Hero Card */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm mb-8">
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-3 py-1 text-xs font-bold uppercase tracking-wider rounded-md bg-indigo-50 text-indigo-700 border border-indigo-100">
                  {job.company}
                </span>
                <span className="text-xs text-slate-400 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  Posted {formatRelativeDate(job.postedAt || job.createdAt)}
                </span>
              </div>

              <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 leading-tight">
                {job.title}
              </h1>

              {/* Meta details row */}
              <div className="flex flex-wrap items-center gap-y-2 gap-x-6 text-sm text-slate-600 pt-1">
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <MapPin className="w-4 h-4 text-slate-400" />
                  {job.location}
                </span>
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <Briefcase className="w-4 h-4 text-slate-400" />
                  {job.employmentType} • {job.experienceLevel}
                </span>
                <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-md">
                  <DollarSign className="w-4 h-4" />
                  {formatSalary(job.salaryRange)}
                </span>
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex flex-row md:flex-col gap-3 flex-shrink-0">
              {isAccepting ? (
                <button
                  onClick={() => setIsApplyModalOpen(true)}
                  className="flex-1 md:flex-none inline-flex items-center justify-center gap-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm rounded-xl shadow-md shadow-indigo-100 transition-all hover:scale-[1.02]"
                >
                  <Send className="w-4 h-4" />
                  Apply for this Role
                </button>
              ) : (
                <div className="px-5 py-2.5 rounded-xl bg-slate-100 border border-slate-200 text-slate-500 font-semibold text-xs text-center">
                  Applications Closed
                </div>
              )}

              <button
                onClick={handleShare}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 border border-slate-200 rounded-xl text-slate-700 hover:bg-slate-50 text-xs font-semibold transition-colors"
                title="Share this job"
              >
                <Share2 className="w-4 h-4 text-slate-500" />
                Share
              </button>
            </div>
          </div>

          {/* Deadline warning banner */}
          <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            {job.deadline ? (
              <span className={`inline-flex items-center gap-1.5 font-medium ${isExpired ? 'text-rose-600' : 'text-slate-700'}`}>
                <Calendar className="w-4 h-4" />
                Application Deadline: {formatDate(job.deadline)}
                {isExpired && ' (Expired)'}
              </span>
            ) : (
              <span className="text-emerald-700 font-medium flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> Open Position — Applications Reviewed Rolling Basis
              </span>
            )}

            <span className="text-slate-400">Ref ID: {job._id}</span>
          </div>
        </div>

        {/* Content Body Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main 2-column description */}
          <div className="lg:col-span-2 space-y-8">
            {/* Responsibilities */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-7 shadow-sm">
              <h2 className="text-lg font-bold text-slate-900 mb-4 pb-2 border-b border-slate-100 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-indigo-600" />
                Key Responsibilities
              </h2>
              <ul className="space-y-3">
                {job.responsibilities.map((item, index) => (
                  <li key={index} className="flex items-start gap-3 text-sm text-slate-700 leading-relaxed">
                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 mt-2 flex-shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Qualifications */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-7 shadow-sm">
              <h2 className="text-lg font-bold text-slate-900 mb-4 pb-2 border-b border-slate-100 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-indigo-600" />
                Qualifications & Experience
              </h2>
              <ul className="space-y-3">
                {job.qualifications.map((item, index) => (
                  <li key={index} className="flex items-start gap-3 text-sm text-slate-700 leading-relaxed">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 mt-0.5 flex-shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Application Instructions */}
            {job.applicationInstructions && (
              <div className="bg-indigo-50/60 rounded-2xl border border-indigo-100 p-6">
                <h3 className="text-sm font-bold text-indigo-950 mb-2">Submission Guidelines</h3>
                <p className="text-xs sm:text-sm text-indigo-900/80 leading-relaxed">
                  {job.applicationInstructions}
                </p>
              </div>
            )}
          </div>

          {/* Right sidebar */}
          <div className="space-y-6">
            {/* Required Skills Widget */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-3">
                Required Technical Skills
              </h3>
              <div className="flex flex-wrap gap-2">
                {job.requiredSkills.map((skill, index) => (
                  <span
                    key={index}
                    className="px-3 py-1 bg-slate-100 border border-slate-200 text-slate-800 text-xs font-semibold rounded-lg"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            {/* Benefits Widget */}
            {job.benefits && job.benefits.length > 0 && (
              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
                <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-3">
                  Benefits & Perks
                </h3>
                <ul className="space-y-2.5">
                  {job.benefits.map((benefit, index) => (
                    <li key={index} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-600">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 mt-0.5 flex-shrink-0" />
                      <span>{benefit}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Floating Apply Callout */}
            <div className="bg-gradient-to-br from-indigo-900 to-slate-900 text-white rounded-2xl p-6 shadow-md text-center space-y-4">
              <h3 className="text-lg font-bold">Ready to apply?</h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Applications take less than 3 minutes to submit with no registration required.
              </p>
              {isAccepting ? (
                <button
                  onClick={() => setIsApplyModalOpen(true)}
                  className="w-full py-2.5 bg-indigo-500 hover:bg-indigo-600 text-white font-bold text-sm rounded-xl transition-colors shadow-sm"
                >
                  Apply Now
                </button>
              ) : (
                <button
                  disabled
                  className="w-full py-2.5 bg-slate-800 text-slate-400 font-semibold text-xs rounded-xl cursor-not-allowed"
                >
                  Applications Closed
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Apply Modal */}
      {isApplyModalOpen && (
        <ApplyModal
          isOpen={isApplyModalOpen}
          onClose={() => setIsApplyModalOpen(false)}
          job={job}
        />
      )}
    </div>
  );
};
