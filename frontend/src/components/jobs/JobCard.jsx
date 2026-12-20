import { Link } from 'react-router-dom';
import { Calendar, CalendarClock, Eye, MapPin, Pencil, Trash2 } from 'lucide-react';
import StatusBadge from '../common/StatusBadge';
import FollowUpBadge from '../common/FollowUpBadge';
import { formatDate, formatDateTime } from '../../utils/format';

// Mobile version of a table row.
export default function JobCard({ job, onDelete }) {
  return (
    <div className="card p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <Link to={`/applications/${job._id}`} className="block truncate font-medium text-slate-900">
            {job.companyName}
          </Link>
          <p className="truncate text-sm text-slate-500">{job.jobTitle}</p>
        </div>
        <StatusBadge status={job.status} />
      </div>

      <div className="mt-2">
        <FollowUpBadge date={job.followUpDate} status={job.status} />
      </div>

      <div className="mt-3 space-y-1 text-xs text-slate-500">
        {job.location && (
          <p className="flex items-center gap-2">
            <MapPin className="h-3.5 w-3.5" /> {job.location} · {job.workMode}
          </p>
        )}
        <p className="flex items-center gap-2">
          <Calendar className="h-3.5 w-3.5" /> Applied {formatDate(job.applicationDate)}
        </p>
        {job.interviewDate && (
          <p className="flex items-center gap-2 text-amber-600">
            <CalendarClock className="h-3.5 w-3.5" /> Interview {formatDateTime(job.interviewDate)}
          </p>
        )}
      </div>

      <div className="mt-3 flex justify-end gap-1 border-t border-slate-100 pt-3">
        <Link to={`/applications/${job._id}`} className="icon-btn" aria-label={`View ${job.companyName}`}>
          <Eye className="h-4 w-4" />
        </Link>
        <Link to={`/applications/${job._id}/edit`} className="icon-btn" aria-label={`Edit ${job.companyName}`}>
          <Pencil className="h-4 w-4" />
        </Link>
        <button
          type="button"
          onClick={() => onDelete(job)}
          className="icon-btn hover:bg-rose-50 hover:text-rose-600"
          aria-label={`Delete ${job.companyName}`}
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
