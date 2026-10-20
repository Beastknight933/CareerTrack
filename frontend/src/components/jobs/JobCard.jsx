import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Briefcase, DollarSign, Calendar, Clock, ArrowRight } from 'lucide-react';
import { formatSalary, formatRelativeDate, formatDate } from '../../utils/formatters.js';

export const JobCard = ({ job, onApplyClick }) => {
  const isExpired = job.deadline && new Date(job.deadline).getTime() < Date.now();
  const isAccepting = job.isAcceptingApplications && !isExpired;

  return (
    <div className="bg-white rounded-xl border border-slate-200/80 p-5 sm:p-6 shadow-sm hover:shadow-md hover:border-indigo-200 transition-all duration-200 flex flex-col justify-between group">
      <div>
        {/* Top bar: Company and status/posted */}
        <div className="flex items-center justify-between gap-2 mb-2">
          <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-2.5 py-0.5 rounded-full border border-indigo-100">
            {job.company}
          </span>
          <div className="flex items-center text-xs text-slate-400 gap-1">
            <Clock className="w-3.5 h-3.5" />
            <span>{formatRelativeDate(job.postedAt || job.createdAt)}</span>
          </div>
        </div>

        {/* Job Title */}
        <Link
          to={`/jobs/${job._id}`}
          className="block text-lg font-bold text-slate-900 group-hover:text-indigo-600 transition-colors mb-3 line-clamp-1"
        >
          {job.title}
        </Link>

        {/* Key Meta row */}
        <div className="flex flex-wrap items-center gap-y-2 gap-x-4 text-xs sm:text-sm text-slate-600 mb-4">
          <span className="inline-flex items-center gap-1.5 font-medium">
            <MapPin className="w-4 h-4 text-slate-400 flex-shrink-0" />
            {job.location}
          </span>
          <span className="inline-flex items-center gap-1.5 font-medium">
            <Briefcase className="w-4 h-4 text-slate-400 flex-shrink-0" />
            {job.employmentType} • {job.experienceLevel}
          </span>
          <span className="inline-flex items-center gap-1 font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
            <DollarSign className="w-3.5 h-3.5" />
            {formatSalary(job.salaryRange)}
          </span>
        </div>

        {/* Skills preview */}
        {job.requiredSkills && job.requiredSkills.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-5">
            {job.requiredSkills.slice(0, 4).map((skill, idx) => (
              <span
                key={idx}
                className="px-2 py-0.5 text-xs bg-slate-100 text-slate-600 font-medium rounded-md border border-slate-200/60"
              >
                {skill}
              </span>
            ))}
            {job.requiredSkills.length > 4 && (
              <span className="px-2 py-0.5 text-xs bg-slate-50 text-slate-400 font-medium rounded-md">
                +{job.requiredSkills.length - 4} more
              </span>
            )}
          </div>
        )}
      </div>

      {/* Card Footer: Deadline and Action buttons */}
      <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
        <div className="text-xs text-slate-500">
          {job.deadline ? (
            <span className="inline-flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-slate-400" />
              Deadline: <span className="font-medium text-slate-700">{formatDate(job.deadline)}</span>
            </span>
          ) : (
            <span className="text-emerald-600 font-medium">Accepting Applications</span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <Link
            to={`/jobs/${job._id}`}
            className="px-3 py-1.5 text-xs font-semibold text-slate-700 hover:text-indigo-600 hover:bg-slate-50 rounded-lg transition-colors border border-slate-200"
          >
            Details
          </Link>
          {isAccepting ? (
            <button
              onClick={() => onApplyClick(job)}
              className="inline-flex items-center gap-1 px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm transition-colors"
            >
              Apply Now
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          ) : (
            <span className="px-3 py-1.5 text-xs font-medium rounded-lg bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed">
              Closed
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
