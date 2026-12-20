const { body } = require('express-validator');
const Job = require('../models/Job');
const asyncHandler = require('../utils/asyncHandler');
const { checkValidation } = require('./authController');
const { JOB_STATUSES, JOB_TYPES, WORK_MODES, FOLLOW_UP_CLOSED_STATUSES } = require('../utils/constants');
const { endOfDayFromParam } = require('../utils/dates');

// Statuses that should not appear in "upcoming interviews"
const INACTIVE_STATUSES = ['Rejected', 'Withdrawn'];

// Only these fields can be set by the client (blocks mass-assignment, e.g. "user").
const ALLOWED_FIELDS = [
  'companyName',
  'jobTitle',
  'jobDescription',
  'location',
  'jobType',
  'workMode',
  'applicationDate',
  'status',
  'salary',
  'companyWebsite',
  'applicationUrl',
  'recruiterName',
  'recruiterEmail',
  'interviewDate',
  'followUpDate',
  'notes',
];

const SORT_OPTIONS = {
  newest: { applicationDate: -1, createdAt: -1 },
  oldest: { applicationDate: 1, createdAt: 1 },
  company: { companyName: 1 },
  interview: { interviewDate: 1 },
};

// Used by the "needs follow-up" filter (all matches have a follow-up date).
const FOLLOW_UP_SORT = { followUpDate: 1, applicationDate: -1 };

const MAX_LIMIT = 200; // the Kanban board loads many applications at once

// ---------- Validation rules ----------
const jobRules = (isUpdate) => {
  const requiredText = (field, label, max) => {
    let chain = body(field);
    if (isUpdate) chain = chain.optional();
    return chain
      .trim()
      .notEmpty().withMessage(`${label} is required`)
      .isLength({ max }).withMessage(`${label} cannot exceed ${max} characters`);
  };

  const optionalText = (field, label, max) =>
    body(field)
      .optional()
      .trim()
      .isLength({ max }).withMessage(`${label} cannot exceed ${max} characters`);

  const optionalUrl = (field, label) =>
    body(field)
      .optional({ values: 'falsy' })
      .trim()
      .isLength({ max: 500 }).withMessage(`${label} cannot exceed 500 characters`)
      .isURL({ protocols: ['http', 'https'], require_protocol: true })
      .withMessage(`${label} must be a valid URL starting with http:// or https://`);

  return [
    requiredText('companyName', 'Company name', 100),
    requiredText('jobTitle', 'Job title', 100),
    optionalText('jobDescription', 'Job description', 5000),
    optionalText('location', 'Location', 100),
    optionalText('salary', 'Salary', 50),
    optionalText('recruiterName', 'Recruiter name', 100),
    optionalText('notes', 'Notes', 2000),
    optionalUrl('companyWebsite', 'Company website'),
    optionalUrl('applicationUrl', 'Application URL'),
    body('recruiterEmail')
      .optional({ values: 'falsy' })
      .trim()
      .isEmail().withMessage('Please provide a valid recruiter email'),
    body('jobType')
      .optional({ values: 'falsy' })
      .isIn(JOB_TYPES).withMessage(`Job type must be one of: ${JOB_TYPES.join(', ')}`),
    body('workMode')
      .optional({ values: 'falsy' })
      .isIn(WORK_MODES).withMessage(`Work mode must be one of: ${WORK_MODES.join(', ')}`),
    body('status')
      .optional({ values: 'falsy' })
      .isIn(JOB_STATUSES).withMessage(`Status must be one of: ${JOB_STATUSES.join(', ')}`),
    body('applicationDate')
      .optional({ values: 'falsy' })
      .isISO8601().withMessage('Application date must be a valid date'),
    body('interviewDate')
      .optional({ values: 'falsy' })
      .isISO8601().withMessage('Interview date must be a valid date'),
    body('followUpDate')
      .optional({ values: 'falsy' })
      .isISO8601().withMessage('Follow-up date must be a valid date'),
  ];
};

const createJobValidation = jobRules(false);
const updateJobValidation = jobRules(true);

// ---------- Helpers ----------
const pickJobFields = (source) => {
  const data = {};
  ALLOWED_FIELDS.forEach((field) => {
    if (source[field] !== undefined) data[field] = source[field];
  });

  // Empty values should fall back to schema defaults instead of failing enum checks.
  ['jobType', 'workMode', 'status', 'applicationDate'].forEach((field) => {
    if (field in data && !data[field]) delete data[field];
  });

  // Empty interview / follow-up date means "remove it".
  ['interviewDate', 'followUpDate'].forEach((field) => {
    if (field in data && !data[field]) data[field] = null;
  });

  return data;
};

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const isObjectId = (value) => typeof value === 'string' && /^[0-9a-fA-F]{24}$/.test(value);

// Finds a job that belongs to the logged-in user, or throws 400 / 404.
// Returning 404 (not 403) for other users' jobs avoids revealing that the id exists.
const findOwnedJob = async (req, res) => {
  if (!isObjectId(req.params.id)) {
    res.status(400);
    throw new Error('Invalid job id');
  }
  const job = await Job.findOne({ _id: req.params.id, user: req.user._id });
  if (!job) {
    res.status(404);
    throw new Error('Job application not found');
  }
  return job;
};

// Query values must be plain strings (blocks NoSQL injection like ?status[$ne]=x).
const readEnumQuery = (req, res, name, allowed) => {
  const value = req.query[name];
  if (value === undefined || value === '') return undefined;
  if (typeof value !== 'string' || !allowed.includes(value)) {
    res.status(400);
    throw new Error(`Invalid ${name}. Allowed values: ${allowed.join(', ')}`);
  }
  return value;
};

// ---------- Controllers ----------

// @desc    Create a job application
// @route   POST /api/jobs
// @access  Private
const createJob = asyncHandler(async (req, res) => {
  checkValidation(req, res);

  const job = await Job.create({ ...pickJobFields(req.body), user: req.user._id });

  res.status(201).json({ success: true, message: 'Application added successfully', job });
});

// @desc    Get the user's applications (search, filter, sort, pagination)
// @route   GET /api/jobs?search=&status=&jobType=&workMode=&sort=&page=&limit=&upcoming=&followUp=&today=
// @access  Private
const getJobs = asyncHandler(async (req, res) => {
  const status = readEnumQuery(req, res, 'status', JOB_STATUSES);
  const jobType = readEnumQuery(req, res, 'jobType', JOB_TYPES);
  const workMode = readEnumQuery(req, res, 'workMode', WORK_MODES);
  const sortKey = readEnumQuery(req, res, 'sort', Object.keys(SORT_OPTIONS));
  const followUp = readEnumQuery(req, res, 'followUp', ['due']);

  const upcoming = req.query.upcoming === 'true';

  const filter = { user: req.user._id }; // always scoped to the owner

  if (typeof req.query.search === 'string' && req.query.search.trim()) {
    const regex = new RegExp(escapeRegex(req.query.search.trim()), 'i');
    filter.$or = [{ companyName: regex }, { jobTitle: regex }];
  }

  if (upcoming) {
    filter.interviewDate = { $gte: new Date() };
    filter.status = { $nin: INACTIVE_STATUSES };
  }

  // Follow-ups that are due today or overdue, for applications that are still open.
  if (followUp === 'due') {
    filter.followUpDate = { $ne: null, $lte: endOfDayFromParam(req.query.today) };
    filter.status = { $nin: FOLLOW_UP_CLOSED_STATUSES };
  }

  if (status) filter.status = status;
  if (jobType) filter.jobType = jobType;
  if (workMode) filter.workMode = workMode;

  // Sorting by interview date only makes sense for applications that have one
  // (MongoDB sorts empty values first in ascending order).
  if (sortKey === 'interview' && !filter.interviewDate) filter.interviewDate = { $ne: null };

  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), MAX_LIMIT);

  let sort = SORT_OPTIONS[sortKey || 'newest'];
  if (!sortKey && upcoming) sort = SORT_OPTIONS.interview;
  if (!sortKey && followUp === 'due') sort = FOLLOW_UP_SORT;

  let query = Job.find(filter)
    .sort(sort)
    .skip((page - 1) * limit)
    .limit(limit)
    .select('-__v -statusHistory'); // history is only needed on the details page

  if (sortKey === 'company') query = query.collation({ locale: 'en', strength: 2 });

  const [jobs, total] = await Promise.all([query.lean(), Job.countDocuments(filter)]);

  res.status(200).json({
    success: true,
    count: jobs.length,
    total,
    page,
    pages: Math.ceil(total / limit),
    jobs,
  });
});

// @desc    Get one application
// @route   GET /api/jobs/:id
// @access  Private
const getJobById = asyncHandler(async (req, res) => {
  const job = await findOwnedJob(req, res);
  res.status(200).json({ success: true, job });
});

// @desc    Update an application
// @route   PUT /api/jobs/:id
// @access  Private
const updateJob = asyncHandler(async (req, res) => {
  checkValidation(req, res);

  const job = await findOwnedJob(req, res);
  job.set(pickJobFields(req.body));
  await job.save(); // runs schema validation

  res.status(200).json({ success: true, message: 'Application updated successfully', job });
});

// @desc    Delete an application
// @route   DELETE /api/jobs/:id
// @access  Private
const deleteJob = asyncHandler(async (req, res) => {
  const job = await findOwnedJob(req, res);
  await job.deleteOne();

  res.status(200).json({ success: true, message: 'Application deleted successfully', id: job._id });
});

module.exports = {
  createJob,
  getJobs,
  getJobById,
  updateJob,
  deleteJob,
  createJobValidation,
  updateJobValidation,
};
