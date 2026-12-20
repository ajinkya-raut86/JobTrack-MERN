import { Link } from 'react-router-dom';
import { Eye, Pencil, Trash2 } from 'lucide-react';
import StatusBadge from '../common/StatusBadge';
import FollowUpBadge from '../common/FollowUpBadge';
import { formatDate, formatDateTime } from '../../utils/format';

export default function JobTable({ jobs, onDelete }) {
  return (
    <div className="card hidden overflow-x-auto md:block">
      <table className="min-w-full divide-y divide-slate-200 text-sm">
        <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
          <tr>
            <th className="px-4 py-3">Company / Role</th>
            <th className="px-4 py-3">Type</th>
            <th className="px-4 py-3">Applied</th>
            <th className="px-4 py-3">Interview</th>
            <th className="px-4 py-3">Status</th>
            <th className="px-4 py-3 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {jobs.map((job) => (
            <tr key={job._id} className="hover:bg-slate-50">
              <td className="px-4 py-3">
                <Link to={`/applications/${job._id}`} className="font-medium text-slate-900 hover:text-brand-600">
                  {job.companyName}
                </Link>
                <p className="text-xs text-slate-500">
                  {job.jobTitle}
                  {job.location ? ` · ${job.location}` : ''}
                </p>
              </td>
              <td className="px-4 py-3 text-slate-600">
                {job.jobType}
                <p className="text-xs text-slate-400">{job.workMode}</p>
              </td>
              <td className="whitespace-nowrap px-4 py-3 text-slate-600">{formatDate(job.applicationDate)}</td>
              <td className="whitespace-nowrap px-4 py-3 text-slate-600">{formatDateTime(job.interviewDate)}</td>
              <td className="px-4 py-3">
                <StatusBadge status={job.status} />
                <div className="mt-1">
                  <FollowUpBadge date={job.followUpDate} status={job.status} />
                </div>
              </td>
              <td className="px-4 py-3">
                <div className="flex justify-end gap-1">
                  <Link to={`/applications/${job._id}`} className="icon-btn" aria-label={`View ${job.companyName}`} title="View">
                    <Eye className="h-4 w-4" />
                  </Link>
                  <Link to={`/applications/${job._id}/edit`} className="icon-btn" aria-label={`Edit ${job.companyName}`} title="Edit">
                    <Pencil className="h-4 w-4" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => onDelete(job)}
                    className="icon-btn hover:bg-rose-50 hover:text-rose-600"
                    aria-label={`Delete ${job.companyName}`}
                    title="Delete"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
