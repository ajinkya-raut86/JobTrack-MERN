import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Building2, CalendarClock, CalendarX, Loader2, MapPin, User } from 'lucide-react';
import { getJobs, updateJob } from '../services/jobService';
import { getErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';
import Loader from '../components/common/Loader';
import EmptyState from '../components/common/EmptyState';
import StatusBadge from '../components/common/StatusBadge';
import Modal from '../components/common/Modal';
import ConfirmDialog from '../components/common/ConfirmDialog';
import { formatDateTime, fromDateTimeInput, relativeDay, toDateTimeInput } from '../utils/format';

export default function Interviews() {
  const toast = useToast();

  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [editing, setEditing] = useState(null); // job being rescheduled
  const [newDate, setNewDate] = useState('');
  const [dateError, setDateError] = useState('');
  const [saving, setSaving] = useState(false);

  const [removing, setRemoving] = useState(null); // job whose interview is being cancelled
  const [removeLoading, setRemoveLoading] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getJobs({ upcoming: 'true', limit: 50 });
      setJobs(data.jobs);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const openReschedule = (job) => {
    setEditing(job);
    setNewDate(toDateTimeInput(job.interviewDate));
    setDateError('');
  };

  const saveReschedule = async (event) => {
    event.preventDefault();
    if (!newDate) {
      setDateError('Please choose a date and time');
      return;
    }
    setSaving(true);
    try {
      await updateJob(editing._id, { interviewDate: fromDateTimeInput(newDate) });
      toast.success('Interview rescheduled');
      setEditing(null);
      load();
    } catch (err) {
      setDateError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const removeInterview = async () => {
    setRemoveLoading(true);
    try {
      await updateJob(removing._id, { interviewDate: '' });
      toast.success('Interview removed');
      setRemoving(null);
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setRemoveLoading(false);
    }
  };

  if (loading) return <Loader label="Loading interviews..." />;

  if (error) {
    return (
      <div className="card p-8 text-center">
        <p className="text-sm text-rose-600">{error}</p>
        <button type="button" onClick={load} className="btn-primary mt-4">Try again</button>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-semibold text-slate-900">Upcoming interviews</h2>
        <p className="text-sm text-slate-500">
          {jobs.length} scheduled. Add or change an interview date from an application.
        </p>
      </div>

      {jobs.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={CalendarClock}
            title="No upcoming interviews"
            description="Set an interview date on any application and it will be listed here."
            action={<Link to="/applications" className="btn-primary">Go to applications</Link>}
          />
        </div>
      ) : (
        <ul className="space-y-3">
          {jobs.map((job) => {
            const when = relativeDay(job.interviewDate);
            return (
              <li key={job._id} className="card p-4">
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link to={`/applications/${job._id}`} className="flex items-center gap-2 font-medium text-slate-900 hover:text-brand-600">
                        <Building2 className="h-4 w-4 text-slate-400" /> {job.companyName}
                      </Link>
                      <StatusBadge status={job.status} />
                    </div>
                    <p className="text-sm text-slate-600">{job.jobTitle}</p>
                    <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                      {job.location && (
                        <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" />{job.location} · {job.workMode}</span>
                      )}
                      {job.recruiterName && (
                        <span className="flex items-center gap-1"><User className="h-3.5 w-3.5" />{job.recruiterName}</span>
                      )}
                    </p>
                  </div>

                  <div className="flex flex-col gap-3 md:items-end">
                    <div className="md:text-right">
                      {when && <p className="text-xs font-semibold text-amber-600">{when}</p>}
                      <p className="flex items-center gap-1.5 text-sm font-medium text-slate-900">
                        <CalendarClock className="h-4 w-4 text-amber-500" />
                        {formatDateTime(job.interviewDate)}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button type="button" className="btn-secondary" onClick={() => openReschedule(job)}>Reschedule</button>
                      <button type="button" className="btn-ghost text-rose-600 hover:bg-rose-50" onClick={() => setRemoving(job)}>
                        <CalendarX className="h-4 w-4" /> Remove
                      </button>
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <Modal open={Boolean(editing)} title="Reschedule interview" onClose={() => !saving && setEditing(null)}>
        <form onSubmit={saveReschedule} noValidate>
          <p className="mb-4 text-sm text-slate-600">
            {editing?.companyName} · {editing?.jobTitle}
          </p>
          <label htmlFor="newInterviewDate" className="label">New date and time</label>
          <input
            id="newInterviewDate"
            type="datetime-local"
            className={`input ${dateError ? 'input-error' : ''}`}
            value={newDate}
            onChange={(event) => {
              setNewDate(event.target.value);
              setDateError('');
            }}
          />
          {dateError && <p className="field-error">{dateError}</p>}
          <div className="mt-5 flex justify-end gap-3">
            <button type="button" className="btn-secondary" onClick={() => setEditing(null)} disabled={saving}>Cancel</button>
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              Save
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(removing)}
        title="Remove interview?"
        message={removing ? `The interview date for ${removing.companyName} will be cleared. The application itself stays in your list.` : ''}
        confirmLabel="Remove"
        loading={removeLoading}
        onConfirm={removeInterview}
        onCancel={() => setRemoving(null)}
      />
    </div>
  );
}
