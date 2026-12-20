// Must match backend/utils/constants.js exactly.
export const JOB_STATUSES = [
  'Applied',
  'Shortlisted',
  'Interview Scheduled',
  'Selected',
  'Rejected',
  'Withdrawn',
];

export const JOB_TYPES = ['Full-time', 'Part-time', 'Internship', 'Contract', 'Freelance'];

export const WORK_MODES = ['On-site', 'Remote', 'Hybrid'];

export const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest first' },
  { value: 'oldest', label: 'Oldest first' },
  { value: 'company', label: 'Company A-Z' },
  { value: 'interview', label: 'Interview date' },
];

export const DEFAULT_FILTERS = {
  search: '',
  status: '',
  jobType: '',
  workMode: '',
  sort: 'newest',
  followUp: '', // 'due' = only follow-ups due today or overdue
};

export const PAGE_SIZE = 10;
export const BOARD_LIMIT = 200; // the Kanban board shows many applications at once

// Finished applications never need a follow-up (matches the backend).
export const CLOSED_STATUSES = ['Selected', 'Rejected', 'Withdrawn'];

// Tailwind classes must be written in full so the compiler can find them.
export const STATUS_BADGE = {
  Applied: 'bg-blue-50 text-blue-700 ring-blue-600/20',
  Shortlisted: 'bg-violet-50 text-violet-700 ring-violet-600/20',
  'Interview Scheduled': 'bg-amber-50 text-amber-700 ring-amber-600/20',
  Selected: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  Rejected: 'bg-rose-50 text-rose-700 ring-rose-600/20',
  Withdrawn: 'bg-slate-100 text-slate-600 ring-slate-500/20',
};

export const STATUS_COLORS = {
  Applied: '#3b82f6',
  Shortlisted: '#8b5cf6',
  'Interview Scheduled': '#f59e0b',
  Selected: '#10b981',
  Rejected: '#f43f5e',
  Withdrawn: '#94a3b8',
};
