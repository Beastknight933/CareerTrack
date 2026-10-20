import React from 'react';
import { STATUS_COLORS, JOB_STATUS_COLORS } from '../../utils/constants.js';

export const ApplicationStatusBadge = ({ status }) => {
  const config = STATUS_COLORS[status] || {
    badge: 'bg-slate-100 text-slate-700 border-slate-200',
    dot: 'bg-slate-400',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${config.badge}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${config.dot}`}></span>
      {status}
    </span>
  );
};

export const JobStatusBadge = ({ status, isArchived, isPastDeadline }) => {
  if (isArchived) {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border bg-rose-100 text-rose-800 border-rose-200">
        <span className="w-1.5 h-1.5 rounded-full bg-rose-500"></span>
        Archived
      </span>
    );
  }

  if (status === 'published' && isPastDeadline) {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border bg-orange-100 text-orange-800 border-orange-200">
        <span className="w-1.5 h-1.5 rounded-full bg-orange-500"></span>
        Expired
      </span>
    );
  }

  const config = JOB_STATUS_COLORS[status] || JOB_STATUS_COLORS.draft;

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${config.badge}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${config.dot}`}></span>
      {config.label}
    </span>
  );
};
