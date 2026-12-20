const mongoose = require('mongoose');
const { JOB_STATUSES, JOB_TYPES, WORK_MODES } = require('../utils/constants');

// One entry per status change (the timeline shown on the details page).
const statusHistorySchema = new mongoose.Schema(
  {
    status: { type: String, enum: JOB_STATUSES, required: true },
    changedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const jobSchema = new mongoose.Schema(
  {
    // Owner of this application. Every query filters by this field.
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    companyName: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true,
      maxlength: [100, 'Company name cannot exceed 100 characters'],
    },
    jobTitle: {
      type: String,
      required: [true, 'Job title is required'],
      trim: true,
      maxlength: [100, 'Job title cannot exceed 100 characters'],
    },
    jobDescription: {
      type: String,
      trim: true,
      maxlength: [5000, 'Job description cannot exceed 5000 characters'],
      default: '',
    },
    location: {
      type: String,
      trim: true,
      maxlength: [100, 'Location cannot exceed 100 characters'],
      default: '',
    },
    jobType: {
      type: String,
      enum: { values: JOB_TYPES, message: '{VALUE} is not a valid job type' },
      default: 'Full-time',
    },
    workMode: {
      type: String,
      enum: { values: WORK_MODES, message: '{VALUE} is not a valid work mode' },
      default: 'On-site',
    },
    applicationDate: {
      type: Date,
      default: Date.now,
    },
    status: {
      type: String,
      enum: { values: JOB_STATUSES, message: '{VALUE} is not a valid status' },
      default: 'Applied',
    },
    salary: {
      type: String,
      trim: true,
      maxlength: [50, 'Salary cannot exceed 50 characters'],
      default: '',
    },
    companyWebsite: {
      type: String,
      trim: true,
      maxlength: [300, 'Company website cannot exceed 300 characters'],
      default: '',
    },
    applicationUrl: {
      type: String,
      trim: true,
      maxlength: [500, 'Application URL cannot exceed 500 characters'],
      default: '',
    },
    recruiterName: {
      type: String,
      trim: true,
      maxlength: [100, 'Recruiter name cannot exceed 100 characters'],
      default: '',
    },
    recruiterEmail: {
      type: String,
      trim: true,
      lowercase: true,
      default: '',
      validate: {
        validator: (value) => value === '' || /^\S+@\S+\.\S+$/.test(value),
        message: 'Please provide a valid recruiter email',
      },
    },
    interviewDate: {
      type: Date,
      default: null,
    },
    // Optional reminder: "follow up with this company on this date".
    followUpDate: {
      type: Date,
      default: null,
    },
    // Filled automatically by the pre-save hook below. Clients cannot set it.
    statusHistory: {
      type: [statusHistorySchema],
      default: [],
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [2000, 'Notes cannot exceed 2000 characters'],
      default: '',
    },
  },
  { timestamps: true }
);

// Indexes that speed up the dashboard and list queries.
jobSchema.index({ user: 1, status: 1 });
jobSchema.index({ user: 1, applicationDate: -1 });
jobSchema.index({ user: 1, interviewDate: 1 });
jobSchema.index({ user: 1, followUpDate: 1 });

// Keep the status timeline up to date automatically.
jobSchema.pre('save', function (next) {
  if (this.isNew) {
    // First entry = the starting status (seed data may provide its own history).
    if (this.statusHistory.length === 0) {
      this.statusHistory.push({
        status: this.status,
        changedAt: this.status === 'Applied' && this.applicationDate ? this.applicationDate : new Date(),
      });
    }
  } else if (this.isModified('status')) {
    this.statusHistory.push({ status: this.status, changedAt: new Date() });
  }
  next();
});

jobSchema.set('toJSON', { versionKey: false });

module.exports = mongoose.model('Job', jobSchema);
