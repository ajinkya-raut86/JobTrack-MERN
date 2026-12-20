import { BellRing } from 'lucide-react';
import { CLOSED_STATUSES } from '../../utils/constants';
import { followUpInfo } from '../../utils/format';

const STYLES = {
  overdue: 'bg-rose-50 text-rose-700 ring-rose-600/20',
  today: 'bg-amber-50 text-amber-700 ring-amber-600/20',
  upcoming: 'bg-slate-100 text-slate-600 ring-slate-500/20',
};

// Shows "Overdue by 2 days", "Due today" ... Hidden when there is no follow-up
// or the application is already finished.
export default function FollowUpBadge({ date, status }) {
  if (!date || CLOSED_STATUSES.includes(status)) return null;
  const info = followUpInfo(date);

  return (
    <span
      className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${STYLES[info.state]}`}
      title="Follow-up reminder"
    >
      <BellRing className="h-3 w-3" />
      {info.label}
    </span>
  );
}
