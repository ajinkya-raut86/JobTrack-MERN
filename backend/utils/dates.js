// The browser sends its own local date ("today=2026-12-20") so "due today" is correct
// in the user's timezone. Follow-up dates are stored as UTC midnight of the chosen day,
// so comparing against the end of that day in UTC gives the right answer.
const endOfDayFromParam = (value) => {
  const text =
    typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)
      ? value
      : new Date().toISOString().slice(0, 10);

  const date = new Date(`${text}T23:59:59.999Z`);
  return Number.isNaN(date.getTime()) ? new Date() : date;
};

module.exports = { endOfDayFromParam };
