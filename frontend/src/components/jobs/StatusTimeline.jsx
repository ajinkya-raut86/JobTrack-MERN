import StatusBadge from '../common/StatusBadge';
import { STATUS_COLORS } from '../../utils/constants';
import { formatDate, formatDateTime } from '../../utils/format';

// A date stored at exactly midnight UTC has no real time of day, so only show the date.
const isMidnightUtc = (value) => {
  const d = new Date(value);
  return d.getUTCHours() === 0 && d.getUTCMinutes() === 0 && d.getUTCSeconds() === 0;
};

// history = [{ status, changedAt }] oldest first (saved automatically by the backend).
export default function StatusTimeline({ history, currentStatus, createdAt }) {
  // Older applications may have no history yet, so fall back to the current status.
  const items = history && history.length > 0 ? history : [{ status: currentStatus, changedAt: createdAt }];

  return (
    <ol className="relative ml-2 border-l border-slate-200">
      {items.map((item, index) => {
        const isLast = index === items.length - 1;
        return (
          <li key={`${item.status}-${item.changedAt}-${index}`} className="mb-6 ml-6 last:mb-0">
            <span
              className="absolute -left-[7px] mt-1 h-3.5 w-3.5 rounded-full ring-4 ring-white"
              style={{ backgroundColor: STATUS_COLORS[item.status] || '#94a3b8' }}
            />
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={item.status} />
              {isLast && <span className="text-xs font-medium text-slate-400">Current</span>}
            </div>
            <p className="mt-1 text-xs text-slate-500">
              {isMidnightUtc(item.changedAt) ? formatDate(item.changedAt) : formatDateTime(item.changedAt)}
            </p>
          </li>
        );
      })}
    </ol>
  );
}
