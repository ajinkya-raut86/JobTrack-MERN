import { Link } from 'react-router-dom';
import { Bell, Check, Loader2 } from 'lucide-react';
import EmptyState from '../common/EmptyState';
import { followUpInfo } from '../../utils/format';

const LABEL_STYLES = {
  overdue: 'text-rose-600',
  today: 'text-amber-600',
  upcoming: 'text-slate-500',
};

// Applications whose follow-up date is today or earlier.
// onDone(job) clears the follow-up date. busyId shows a spinner on that row.
export default function FollowUpReminders({ followUps = [], totalDue = 0, onDone, busyId }) {
  return (
    <section className="card">
      <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
        <div className="flex items-center gap-2">
          <h2 className="text-base font-semibold text-slate-900">Follow-ups due</h2>
          {totalDue > 0 && (
            <span className="rounded-full bg-rose-50 px-2 py-0.5 text-xs font-semibold text-rose-700">{totalDue}</span>
          )}
        </div>
        {totalDue > 0 && (
          <Link to="/applications?followUp=due" className="text-sm font-medium text-brand-600 hover:text-brand-700">
            View all
          </Link>
        )}
      </div>

      {followUps.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="You're all caught up"
          description="Set a follow-up date on an application and it will be listed here when it is due."
        />
      ) : (
        <ul className="divide-y divide-slate-100">
          {followUps.map((job) => {
            const info = followUpInfo(job.followUpDate);
            return (
              <li key={job._id} className="flex items-center justify-between gap-3 px-5 py-3">
                <Link to={`/applications/${job._id}`} className="min-w-0 flex-1 hover:text-brand-600">
                  <p className="truncate text-sm font-medium text-slate-900">{job.companyName}</p>
                  <p className="truncate text-xs text-slate-500">
                    {job.jobTitle} ·{' '}
                    <span className={`font-medium ${LABEL_STYLES[info.state]}`}>{info.label}</span>
                  </p>
                </Link>
                <button
                  type="button"
                  className="btn-secondary px-3 py-1.5"
                  onClick={() => onDone(job)}
                  disabled={busyId === job._id}
                  aria-label={`Mark follow-up with ${job.companyName} as done`}
                >
                  {busyId === job._id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
                  Done
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
