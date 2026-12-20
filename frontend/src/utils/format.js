const pad = (n) => String(n).padStart(2, '0');

// applicationDate is stored as a date (UTC midnight), so show it in UTC.
export const formatDate = (value) =>
  value
    ? new Date(value).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        timeZone: 'UTC',
      })
    : '-';

// interviewDate has a real time, so show it in the user's local time.
export const formatDateTime = (value) =>
  value
    ? new Date(value).toLocaleString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    : '-';

// value for <input type="date">
export const toDateInput = (value) => (value ? new Date(value).toISOString().slice(0, 10) : '');

// value for <input type="datetime-local"> (local time, no timezone)
export const toDateTimeInput = (value) => {
  if (!value) return '';
  const d = new Date(value);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

// datetime-local string -> ISO string for the API ('' stays '')
export const fromDateTimeInput = (value) => (value ? new Date(value).toISOString() : '');

export const todayInput = () => {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

export const relativeDay = (value) => {
  const startOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const diff = Math.round((startOfDay(new Date(value)) - startOfDay(new Date())) / 86400000);
  if (diff === 0) return 'Today';
  if (diff === 1) return 'Tomorrow';
  if (diff > 1 && diff < 7) return `In ${diff} days`;
  return null;
};

export const getInitials = (name = '') =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('') || 'U';

// today + N days as a value for <input type="date">
export const addDaysInput = (days) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

// Compares a follow-up date (stored as UTC midnight of the chosen day) with today's local date.
export const followUpInfo = (value) => {
  if (!value) return null;
  const [y, m, d] = new Date(value).toISOString().slice(0, 10).split('-').map(Number);
  const now = new Date();
  const days = Math.round((Date.UTC(y, m - 1, d) - Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())) / 86400000);

  if (days < 0) return { state: 'overdue', days, label: days === -1 ? 'Overdue by 1 day' : `Overdue by ${-days} days` };
  if (days === 0) return { state: 'today', days, label: 'Due today' };
  return { state: 'upcoming', days, label: days === 1 ? 'Due tomorrow' : `Due in ${days} days` };
};
