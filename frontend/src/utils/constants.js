export const APPLICATION_STATUSES = [
  'Submitted',
  'Under Review',
  'Shortlisted',
  'Interview Scheduled',
  'Selected',
  'Rejected',
];

export const JOB_STATUSES = [
  'draft',
  'published',
  'closed',
  'archived',
];

export const STATUS_COLORS = {
  Submitted: {
    bg: 'bg-blue-50',
    text: 'text-blue-700',
    border: 'border-blue-200',
    badge: 'bg-blue-100 text-blue-800 border-blue-200',
    dot: 'bg-blue-500',
  },
  'Under Review': {
    bg: 'bg-amber-50',
    text: 'text-amber-700',
    border: 'border-amber-200',
    badge: 'bg-amber-100 text-amber-800 border-amber-200',
    dot: 'bg-amber-500',
  },
  Shortlisted: {
    bg: 'bg-purple-50',
    text: 'text-purple-700',
    border: 'border-purple-200',
    badge: 'bg-purple-100 text-purple-800 border-purple-200',
    dot: 'bg-purple-500',
  },
  'Interview Scheduled': {
    bg: 'bg-indigo-50',
    text: 'text-indigo-700',
    border: 'border-indigo-200',
    badge: 'bg-indigo-100 text-indigo-800 border-indigo-200',
    dot: 'bg-indigo-500',
  },
  Selected: {
    bg: 'bg-emerald-50',
    text: 'text-emerald-700',
    border: 'border-emerald-200',
    badge: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    dot: 'bg-emerald-500',
  },
  Rejected: {
    bg: 'bg-rose-50',
    text: 'text-rose-700',
    border: 'border-rose-200',
    badge: 'bg-rose-100 text-rose-800 border-rose-200',
    dot: 'bg-rose-500',
  },
};

export const JOB_STATUS_COLORS = {
  published: {
    badge: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    label: 'Published',
    dot: 'bg-emerald-500',
  },
  draft: {
    badge: 'bg-slate-100 text-slate-700 border-slate-200',
    label: 'Draft',
    dot: 'bg-slate-400',
  },
  closed: {
    badge: 'bg-amber-100 text-amber-800 border-amber-200',
    label: 'Closed',
    dot: 'bg-amber-500',
  },
  archived: {
    badge: 'bg-rose-100 text-rose-800 border-rose-200',
    label: 'Archived',
    dot: 'bg-rose-500',
  },
};

export const EMPLOYMENT_TYPES = [
  'Full-time',
  'Part-time',
  'Contract',
  'Internship',
  'Remote',
];

export const EXPERIENCE_LEVELS = [
  'Entry Level',
  'Mid Level',
  'Senior Level',
  'Lead / Executive',
];
