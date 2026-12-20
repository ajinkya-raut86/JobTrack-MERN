// Single source of truth for allowed values.
// Used by the Job model now, and by validators / dashboard in Batch 3.

const JOB_STATUSES = [
  'Applied',
  'Shortlisted',
  'Interview Scheduled',
  'Selected',
  'Rejected',
  'Withdrawn',
];

const JOB_TYPES = ['Full-time', 'Part-time', 'Internship', 'Contract', 'Freelance'];

const WORK_MODES = ['On-site', 'Remote', 'Hybrid'];

// Applications with these statuses are finished, so they never need a follow-up.
const FOLLOW_UP_CLOSED_STATUSES = ['Selected', 'Rejected', 'Withdrawn'];

module.exports = { JOB_STATUSES, JOB_TYPES, WORK_MODES, FOLLOW_UP_CLOSED_STATUSES };
