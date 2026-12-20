import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ExternalLink, Pencil, Trash2 } from 'lucide-react';
import { deleteJob, getJob, updateJob } from '../services/jobService';
import { getErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';
import Loader from '../components/common/Loader';
import StatusBadge from '../components/common/StatusBadge';
import FollowUpBadge from '../components/common/FollowUpBadge';
import StatusTimeline from '../components/jobs/StatusTimeline';
import ConfirmDialog from '../components/common/ConfirmDialog';
import { formatDate, formatDateTime } from '../utils/format';

function Detail({ label, children }) {
  return (
    <div>
      <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</dt>
      <dd className="mt-1 break-words text-sm text-slate-900">{children || <span className="text-slate-400">-</span>}</dd>
    </div>
  );
}

const ExternalLinkText = ({ href }) =>
  href ? (
    <a href={href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-brand-600 hover:text-brand-700">
      {href} <ExternalLink className="h-3.5 w-3.5 shrink-0" />
    </a>
  ) : null;

export default function ApplicationDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [clearingFollowUp, setClearingFollowUp] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    getJob(id)
      .then((data) => active && setJob(data.job))
      .catch((err) => active && setError(getErrorMessage(err)))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [id]);

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteJob(id);
      toast.success('Application deleted');
      navigate('/applications', { replace: true });
    } catch (err) {
      toast.error(getErrorMessage(err));
      setDeleting(false);
    }
  };

  const handleFollowUpDone = async () => {
    setClearingFollowUp(true);
    try {
      const data = await updateJob(id, { followUpDate: '' });
      setJob(data.job);
      toast.success('Follow-up marked as done');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setClearingFollowUp(false);
    }
  };

  if (loading) return <Loader label="Loading application..." />;

  if (error) {
    return (
      <div className="card mx-auto max-w-xl p-8 text-center">
        <p className="text-sm text-rose-600">{error}</p>
        <Link to="/applications" className="btn-secondary mt-4">Back to applications</Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <Link to="/applications" className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-800">
        <ArrowLeft className="h-4 w-4" /> Back to applications
      </Link>

      <div className="card p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <h2 className="break-words text-xl font-semibold text-slate-900">{job.companyName}</h2>
            <p className="mt-0.5 text-slate-600">{job.jobTitle}</p>
            <div className="mt-3"><StatusBadge status={job.status} /></div>
          </div>
          <div className="flex gap-2">
            <Link to={`/applications/${job._id}/edit`} className="btn-secondary">
              <Pencil className="h-4 w-4" /> Edit
            </Link>
            <button type="button" className="btn-danger" onClick={() => setConfirmOpen(true)}>
              <Trash2 className="h-4 w-4" /> Delete
            </button>
          </div>
        </div>
      </div>

      <section className="card p-5">
        <h3 className="mb-4 text-base font-semibold text-slate-900">Job details</h3>
        <dl className="grid gap-4 sm:grid-cols-2">
          <Detail label="Location">{job.location}</Detail>
          <Detail label="Salary / stipend">{job.salary}</Detail>
          <Detail label="Job type">{job.jobType}</Detail>
          <Detail label="Work mode">{job.workMode}</Detail>
          <Detail label="Application date">{formatDate(job.applicationDate)}</Detail>
          <Detail label="Interview">{job.interviewDate ? formatDateTime(job.interviewDate) : ''}</Detail>
          <Detail label="Follow-up reminder">
            {job.followUpDate ? (
              <span className="flex flex-wrap items-center gap-2">
                {formatDate(job.followUpDate)}
                <FollowUpBadge date={job.followUpDate} status={job.status} />
                <button type="button" className="btn-ghost px-2 py-1 text-xs" onClick={handleFollowUpDone} disabled={clearingFollowUp}>
                  Mark done
                </button>
              </span>
            ) : null}
          </Detail>
          <Detail label="Company website"><ExternalLinkText href={job.companyWebsite} /></Detail>
          <Detail label="Application URL"><ExternalLinkText href={job.applicationUrl} /></Detail>
        </dl>
        {job.jobDescription && (
          <div className="mt-5 border-t border-slate-100 pt-4">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Job description</p>
            <p className="mt-1 whitespace-pre-wrap break-words text-sm text-slate-700">{job.jobDescription}</p>
          </div>
        )}
      </section>

      <section className="card p-5">
        <h3 className="mb-4 text-base font-semibold text-slate-900">Status history</h3>
        <StatusTimeline history={job.statusHistory} currentStatus={job.status} createdAt={job.createdAt} />
      </section>

      <section className="card p-5">
        <h3 className="mb-4 text-base font-semibold text-slate-900">Recruiter and notes</h3>
        <dl className="grid gap-4 sm:grid-cols-2">
          <Detail label="Recruiter name">{job.recruiterName}</Detail>
          <Detail label="Recruiter email">
            {job.recruiterEmail ? (
              <a href={`mailto:${job.recruiterEmail}`} className="text-brand-600 hover:text-brand-700">{job.recruiterEmail}</a>
            ) : null}
          </Detail>
        </dl>
        <div className="mt-5 border-t border-slate-100 pt-4">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Notes</p>
          <p className="mt-1 whitespace-pre-wrap break-words text-sm text-slate-700">{job.notes || <span className="text-slate-400">No notes added.</span>}</p>
        </div>
      </section>

      <p className="text-xs text-slate-400">Added {formatDateTime(job.createdAt)} · Last updated {formatDateTime(job.updatedAt)}</p>

      <ConfirmDialog
        open={confirmOpen}
        title="Delete application?"
        message={`This will permanently delete your application to ${job.companyName} (${job.jobTitle}). This cannot be undone.`}
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
}
