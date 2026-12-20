import { Link } from 'react-router-dom';
import { Briefcase } from 'lucide-react';
import StatusBadge from '../common/StatusBadge';
import EmptyState from '../common/EmptyState';
import { formatDate } from '../../utils/format';

export default function RecentApplications({ applications = [] }) {
  return (
    <section className="card">
      <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
        <h2 className="text-base font-semibold text-slate-900">Recent applications</h2>
        <Link to="/applications" className="text-sm font-medium text-brand-600 hover:text-brand-700">
          View all
        </Link>
      </div>

      {applications.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title="No applications yet"
          description="Applications you add will show up here."
          action={
            <Link to="/applications/new" className="btn-primary">
              Add your first application
            </Link>
          }
        />
      ) : (
        <ul className="divide-y divide-slate-100">
          {applications.map((job) => (
            <li key={job._id}>
              <Link to={`/applications/${job._id}`} className="flex items-center justify-between gap-3 px-5 py-3 hover:bg-slate-50">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-slate-900">{job.companyName}</p>
                  <p className="truncate text-xs text-slate-500">
                    {job.jobTitle} · {formatDate(job.applicationDate)}
                  </p>
                </div>
                <StatusBadge status={job.status} />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
