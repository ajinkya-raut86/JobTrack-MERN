import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { JOB_STATUSES, JOB_TYPES, WORK_MODES } from '../../utils/constants';
import { addDaysInput, fromDateTimeInput, toDateInput, toDateTimeInput, todayInput } from '../../utils/format';

export const emptyJobValues = () => ({
  companyName: '',
  jobTitle: '',
  jobDescription: '',
  location: '',
  jobType: 'Full-time',
  workMode: 'On-site',
  applicationDate: todayInput(),
  status: 'Applied',
  salary: '',
  companyWebsite: '',
  applicationUrl: '',
  recruiterName: '',
  recruiterEmail: '',
  interviewDate: '',
  followUpDate: '',
  notes: '',
});

// Converts a job from the API into the string values the form inputs need.
export const jobToFormValues = (job) => ({
  companyName: job.companyName ?? '',
  jobTitle: job.jobTitle ?? '',
  jobDescription: job.jobDescription ?? '',
  location: job.location ?? '',
  jobType: job.jobType ?? 'Full-time',
  workMode: job.workMode ?? 'On-site',
  applicationDate: toDateInput(job.applicationDate),
  status: job.status ?? 'Applied',
  salary: job.salary ?? '',
  companyWebsite: job.companyWebsite ?? '',
  applicationUrl: job.applicationUrl ?? '',
  recruiterName: job.recruiterName ?? '',
  recruiterEmail: job.recruiterEmail ?? '',
  interviewDate: toDateTimeInput(job.interviewDate),
  followUpDate: toDateInput(job.followUpDate),
  notes: job.notes ?? '',
});

const buildPayload = (v) => ({
  companyName: v.companyName.trim(),
  jobTitle: v.jobTitle.trim(),
  jobDescription: v.jobDescription.trim(),
  location: v.location.trim(),
  jobType: v.jobType,
  workMode: v.workMode,
  applicationDate: v.applicationDate,
  status: v.status,
  salary: v.salary.trim(),
  companyWebsite: v.companyWebsite.trim(),
  applicationUrl: v.applicationUrl.trim(),
  recruiterName: v.recruiterName.trim(),
  recruiterEmail: v.recruiterEmail.trim(),
  interviewDate: fromDateTimeInput(v.interviewDate), // '' clears the interview
  followUpDate: v.followUpDate, // '' clears the follow-up reminder
  notes: v.notes.trim(),
});

const URL_PATTERN = /^https?:\/\/\S+$/i;
const EMAIL_PATTERN = /^\S+@\S+\.\S+$/;

const validate = (v) => {
  const errors = {};
  if (!v.companyName.trim()) errors.companyName = 'Company name is required';
  if (!v.jobTitle.trim()) errors.jobTitle = 'Job title is required';
  if (v.companyWebsite.trim() && !URL_PATTERN.test(v.companyWebsite.trim())) {
    errors.companyWebsite = 'Enter a valid URL starting with http:// or https://';
  }
  if (v.applicationUrl.trim() && !URL_PATTERN.test(v.applicationUrl.trim())) {
    errors.applicationUrl = 'Enter a valid URL starting with http:// or https://';
  }
  if (v.recruiterEmail.trim() && !EMAIL_PATTERN.test(v.recruiterEmail.trim())) {
    errors.recruiterEmail = 'Enter a valid email address';
  }
  return errors;
};

function Field({ label, name, error, required, hint, className = '', children }) {
  return (
    <div className={className}>
      <label htmlFor={name} className="label">
        {label}
        {required && <span className="text-rose-500"> *</span>}
      </label>
      {children}
      {hint && !error && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
      {error && <p className="field-error">{error}</p>}
    </div>
  );
}

function Section({ title, children }) {
  return (
    <section className="card p-5">
      <h2 className="mb-4 text-base font-semibold text-slate-900">{title}</h2>
      <div className="grid gap-4 md:grid-cols-2">{children}</div>
    </section>
  );
}

// onSubmit(payload) must return a promise. If it throws, the form stays open.
export default function JobForm({ initialValues, onSubmit, onCancel, submitLabel = 'Save application' }) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
    if (errors[name]) setErrors((current) => ({ ...current, [name]: undefined }));
  };

  const bind = (name) => ({
    id: name,
    name,
    value: values[name],
    onChange: handleChange,
    className: `input ${errors[name] ? 'input-error' : ''}`,
  });

  const handleSubmit = async (event) => {
    event.preventDefault();
    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setSubmitting(true);
    try {
      await onSubmit(buildPayload(values));
    } catch (error) {
      // Show field errors that came back from the server validation.
      const list = error?.response?.data?.errors;
      if (Array.isArray(list)) {
        const mapped = {};
        list.forEach((item) => {
          if (item.field && !mapped[item.field]) mapped[item.field] = item.message;
        });
        setErrors(mapped);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6" noValidate>
      <Section title="Company and role">
        <Field label="Company name" name="companyName" required error={errors.companyName}>
          <input {...bind('companyName')} maxLength={100} placeholder="e.g. Frigga Cloud" />
        </Field>
        <Field label="Job title" name="jobTitle" required error={errors.jobTitle}>
          <input {...bind('jobTitle')} maxLength={100} placeholder="e.g. Software Developer Intern" />
        </Field>
        <Field label="Location" name="location" error={errors.location}>
          <input {...bind('location')} maxLength={100} placeholder="e.g. Pune, Maharashtra" />
        </Field>
        <Field label="Salary / stipend" name="salary" error={errors.salary}>
          <input {...bind('salary')} maxLength={50} placeholder="e.g. 4 LPA or 15,000/month" />
        </Field>
        <Field label="Job type" name="jobType" error={errors.jobType}>
          <select {...bind('jobType')}>
            {JOB_TYPES.map((type) => (
              <option key={type}>{type}</option>
            ))}
          </select>
        </Field>
        <Field label="Work mode" name="workMode" error={errors.workMode}>
          <select {...bind('workMode')}>
            {WORK_MODES.map((mode) => (
              <option key={mode}>{mode}</option>
            ))}
          </select>
        </Field>
        <Field label="Job description" name="jobDescription" className="md:col-span-2" error={errors.jobDescription}>
          <textarea {...bind('jobDescription')} rows={4} maxLength={5000} placeholder="Paste the job description or key requirements" />
        </Field>
      </Section>

      <Section title="Application">
        <Field label="Application date" name="applicationDate" error={errors.applicationDate}>
          <input {...bind('applicationDate')} type="date" />
        </Field>
        <Field label="Status" name="status" error={errors.status}>
          <select {...bind('status')}>
            {JOB_STATUSES.map((status) => (
              <option key={status}>{status}</option>
            ))}
          </select>
        </Field>
        <Field label="Company website" name="companyWebsite" error={errors.companyWebsite}>
          <input {...bind('companyWebsite')} type="url" maxLength={300} placeholder="https://company.com" />
        </Field>
        <Field label="Application URL" name="applicationUrl" error={errors.applicationUrl}>
          <input {...bind('applicationUrl')} type="url" maxLength={500} placeholder="https://company.com/careers/123" />
        </Field>
      </Section>

      <Section title="Recruiter and interview">
        <Field label="Recruiter name" name="recruiterName" error={errors.recruiterName}>
          <input {...bind('recruiterName')} maxLength={100} />
        </Field>
        <Field label="Recruiter email" name="recruiterEmail" error={errors.recruiterEmail}>
          <input {...bind('recruiterEmail')} type="email" />
        </Field>
        <Field
          label="Interview date and time"
          name="interviewDate"
          error={errors.interviewDate}
          hint="Leave empty if no interview is scheduled."
        >
          <input {...bind('interviewDate')} type="datetime-local" />
        </Field>
        <Field
          label="Follow-up reminder date"
          name="followUpDate"
          error={errors.followUpDate}
          hint="It shows on your dashboard when due."
        >
          <div className="flex gap-2">
            <input {...bind('followUpDate')} type="date" />
            <button
              type="button"
              className="btn-secondary whitespace-nowrap px-3"
              onClick={() => setValues((current) => ({ ...current, followUpDate: addDaysInput(7) }))}
            >
              +7 days
            </button>
            <button
              type="button"
              className="btn-ghost px-3"
              onClick={() => setValues((current) => ({ ...current, followUpDate: '' }))}
            >
              Clear
            </button>
          </div>
        </Field>
        <Field label="Notes" name="notes" className="md:col-span-2" error={errors.notes}>
          <textarea {...bind('notes')} rows={4} maxLength={2000} placeholder="Follow-ups, questions to ask, prep notes..." />
        </Field>
      </Section>

      <div className="flex justify-end gap-3">
        <button type="button" className="btn-secondary" onClick={onCancel} disabled={submitting}>
          Cancel
        </button>
        <button type="submit" className="btn-primary" disabled={submitting}>
          {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
          {submitLabel}
        </button>
      </div>
    </form>
  );
}
