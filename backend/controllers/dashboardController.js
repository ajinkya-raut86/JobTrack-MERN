const Job = require('../models/Job');
const asyncHandler = require('../utils/asyncHandler');
const { JOB_STATUSES, FOLLOW_UP_CLOSED_STATUSES } = require('../utils/constants');
const { endOfDayFromParam } = require('../utils/dates');

const STATUS_KEYS = {
  Applied: 'applied',
  Shortlisted: 'shortlisted',
  'Interview Scheduled': 'interviewScheduled',
  Selected: 'selected',
  Rejected: 'rejected',
  Withdrawn: 'withdrawn',
};

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const LIST_FIELDS =
  'companyName jobTitle location status applicationDate interviewDate followUpDate jobType workMode';

// @desc    Dashboard statistics (all numbers come from MongoDB)
// @route   GET /api/dashboard/stats?today=YYYY-MM-DD
// @access  Private
const getDashboardStats = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const now = new Date();

  // First day of the month 5 months ago (UTC) -> gives us a 6 month window
  const windowStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 5, 1));

  // Follow-ups due today or earlier, for applications that are still open
  const followUpFilter = {
    user: userId,
    followUpDate: { $ne: null, $lte: endOfDayFromParam(req.query.today) },
    status: { $nin: FOLLOW_UP_CLOSED_STATUSES },
  };

  const [statusCounts, monthlyCounts, recentApplications, upcomingInterviews, followUps, followUpsDue] =
    await Promise.all([
      Job.aggregate([
        { $match: { user: userId } },
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
      Job.aggregate([
        { $match: { user: userId, applicationDate: { $gte: windowStart } } },
        {
          $group: {
            _id: { year: { $year: '$applicationDate' }, month: { $month: '$applicationDate' } },
            count: { $sum: 1 },
          },
        },
      ]),
      Job.find({ user: userId })
        .sort({ applicationDate: -1, createdAt: -1 })
        .limit(5)
        .select(LIST_FIELDS)
        .lean(),
      Job.find({
        user: userId,
        interviewDate: { $gte: now },
        status: { $nin: ['Rejected', 'Withdrawn'] },
      })
        .sort({ interviewDate: 1 })
        .limit(5)
        .select(LIST_FIELDS)
        .lean(),
      Job.find(followUpFilter).sort({ followUpDate: 1 }).limit(5).select(LIST_FIELDS).lean(),
      Job.countDocuments(followUpFilter),
    ]);

  // Counts per status (zero when a status has no applications)
  const countByStatus = {};
  JOB_STATUSES.forEach((status) => {
    countByStatus[status] = 0;
  });
  statusCounts.forEach((row) => {
    if (row._id in countByStatus) countByStatus[row._id] = row.count;
  });

  const stats = { total: 0 };
  JOB_STATUSES.forEach((status) => {
    stats[STATUS_KEYS[status]] = countByStatus[status];
    stats.total += countByStatus[status];
  });
  stats.followUpsDue = followUpsDue;

  const statusChart = JOB_STATUSES.map((status) => ({ name: status, value: countByStatus[status] }));

  // Last 6 months, including months with zero applications
  const monthlyApplications = [];
  for (let i = 0; i < 6; i += 1) {
    const date = new Date(Date.UTC(windowStart.getUTCFullYear(), windowStart.getUTCMonth() + i, 1));
    const year = date.getUTCFullYear();
    const month = date.getUTCMonth() + 1;
    const found = monthlyCounts.find((row) => row._id.year === year && row._id.month === month);
    monthlyApplications.push({
      label: MONTH_NAMES[month - 1],
      month,
      year,
      count: found ? found.count : 0,
    });
  }

  res.status(200).json({
    success: true,
    stats,
    statusChart,
    monthlyApplications,
    recentApplications,
    upcomingInterviews,
    followUps,
  });
});

module.exports = { getDashboardStats };
