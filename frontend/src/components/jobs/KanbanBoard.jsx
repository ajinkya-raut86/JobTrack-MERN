import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarClock, GripVertical, MapPin } from 'lucide-react';
import FollowUpBadge from '../common/FollowUpBadge';
import { JOB_STATUSES, STATUS_COLORS } from '../../utils/constants';
import { formatDateTime } from '../../utils/format';

// One column per status. Drag a card to another column, or use the "Move to" menu
// on the card (works on phones and with the keyboard). onStatusChange(job, newStatus).
export default function KanbanBoard({ jobs, onStatusChange }) {
  const [draggingId, setDraggingId] = useState(null);
  const [overStatus, setOverStatus] = useState(null);

  const handleDrop = (event, status) => {
    event.preventDefault();
    const id = event.dataTransfer.getData('text/plain') || draggingId;
    const job = jobs.find((item) => item._id === id);
    setDraggingId(null);
    setOverStatus(null);
    if (job && job.status !== status) onStatusChange(job, status);
  };

  return (
    <div className="flex gap-4 overflow-x-auto pb-4" aria-label="Kanban board">
      {JOB_STATUSES.map((status) => {
        const column = jobs.filter((job) => job.status === status);
        const isOver = overStatus === status;

        return (
          <section
            key={status}
            aria-label={`${status} column`}
            onDragOver={(event) => {
              event.preventDefault();
              setOverStatus(status);
            }}
            onDragLeave={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget)) setOverStatus(null);
            }}
            onDrop={(event) => handleDrop(event, status)}
            className={`w-72 shrink-0 rounded-xl border p-3 transition-colors ${
              isOver ? 'border-brand-500 bg-brand-50' : 'border-slate-200 bg-slate-100/70'
            }`}
          >
            <div className="mb-3 flex items-center justify-between px-1">
              <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-800">
                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: STATUS_COLORS[status] }} />
                {status}
              </h3>
              <span className="rounded-full bg-white px-2 py-0.5 text-xs font-medium text-slate-600">{column.length}</span>
            </div>

            <div className="space-y-3">
              {column.length === 0 && (
                <p className="rounded-lg border border-dashed border-slate-300 px-3 py-6 text-center text-xs text-slate-400">
                  Drop applications here
                </p>
              )}

              {column.map((job) => (
                <article
                  key={job._id}
                  draggable
                  onDragStart={(event) => {
                    event.dataTransfer.setData('text/plain', job._id);
                    event.dataTransfer.effectAllowed = 'move';
                    setDraggingId(job._id);
                  }}
                  onDragEnd={() => {
                    setDraggingId(null);
                    setOverStatus(null);
                  }}
                  className={`cursor-grab rounded-lg border border-slate-200 bg-white p-3 shadow-sm active:cursor-grabbing ${
                    draggingId === job._id ? 'opacity-50' : ''
                  }`}
                >
                  <div className="flex items-start gap-2">
                    <GripVertical className="mt-0.5 h-4 w-4 shrink-0 text-slate-300" aria-hidden="true" />
                    <div className="min-w-0 flex-1">
                      <Link
                        to={`/applications/${job._id}`}
                        draggable={false}
                        className="block truncate text-sm font-medium text-slate-900 hover:text-brand-600"
                      >
                        {job.companyName}
                      </Link>
                      <p className="truncate text-xs text-slate-500">{job.jobTitle}</p>
                    </div>
                  </div>

                  <div className="mt-2 space-y-1 text-xs text-slate-500">
                    {job.location && (
                      <p className="flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5" /> {job.location} · {job.workMode}
                      </p>
                    )}
                    {job.interviewDate && (
                      <p className="flex items-center gap-1.5 text-amber-600">
                        <CalendarClock className="h-3.5 w-3.5" /> {formatDateTime(job.interviewDate)}
                      </p>
                    )}
                    <FollowUpBadge date={job.followUpDate} status={job.status} />
                  </div>

                  <select
                    aria-label={`Move ${job.companyName} to another status`}
                    className="mt-3 block w-full rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-xs text-slate-600 focus:border-brand-500 focus:outline-none"
                    value={job.status}
                    onChange={(event) => onStatusChange(job, event.target.value)}
                  >
                    {JOB_STATUSES.map((option) => (
                      <option key={option} value={option}>
                        Move to: {option}
                      </option>
                    ))}
                  </select>
                </article>
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
