import { STATUS_BADGE } from '../../utils/constants';

export default function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${
        STATUS_BADGE[status] || STATUS_BADGE.Withdrawn
      }`}
    >
      {status}
    </span>
  );
}
