import { Link } from 'react-router-dom';
import { CalendarClock } from 'lucide-react';
import EmptyState from '../common/EmptyState';
import { formatDateTime, relativeDay } from '../../utils/format';

export default function UpcomingInterviews({ interviews = [] }) {
  return (
    <section className="card">
      <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
        <h2 className="text-base font-semibold text-slate-900">Upcoming interviews</h2>
        <Link to="/interviews" className="text-sm font-medium text-brand-600 hover:text-brand-700">
          View all
        </Link>
      </div>

      {interviews.length === 0 ? (
        <EmptyState
          icon={CalendarClock}
          title="No upcoming interviews"
          description="Add an interview date to an application and it will appear here."
        />
      ) : (
        <ul className="divide-y divide-slate-100">
          {interviews.map((job) => {
            const when = relativeDay(job.interviewDate);
            return (
              <li key={job._id}>
                <Link to={`/applications/${job._id}`} className="flex items-center justify-between gap-3 px-5 py-3 hover:bg-slate-50">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-slate-900">{job.companyName}</p>
                    <p className="truncate text-xs text-slate-500">{job.jobTitle}</p>
                  </div>
                  <div className="text-right">
                    {when && <p className="text-xs font-semibold text-amber-600">{when}</p>}
                    <p className="whitespace-nowrap text-xs text-slate-500">{formatDateTime(job.interviewDate)}</p>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
