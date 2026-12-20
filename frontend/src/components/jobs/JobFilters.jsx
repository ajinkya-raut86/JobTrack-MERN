import { useEffect, useState } from 'react';
import { Search, X } from 'lucide-react';
import { DEFAULT_FILTERS, JOB_STATUSES, JOB_TYPES, SORT_OPTIONS, WORK_MODES } from '../../utils/constants';

export default function JobFilters({ filters, onChange, onClear }) {
  // The search box keeps its own text and updates the filters after a short pause.
  const [searchText, setSearchText] = useState(filters.search);

  useEffect(() => {
    setSearchText(filters.search);
  }, [filters.search]);

  useEffect(() => {
    if (searchText === filters.search) return undefined;
    const timer = setTimeout(() => onChange({ search: searchText }), 400);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchText]);

  const hasActiveFilters = Object.keys(DEFAULT_FILTERS).some((key) => filters[key] !== DEFAULT_FILTERS[key]);

  const select = (name, label, options) => (
    <select
      aria-label={label}
      className="input"
      value={filters[name]}
      onChange={(event) => onChange({ [name]: event.target.value })}
    >
      <option value="">{label}</option>
      {options.map((option) => (
        <option key={option} value={option}>
          {option}
        </option>
      ))}
    </select>
  );

  return (
    <div className="card p-4">
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-6">
        <div className="relative md:col-span-2">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            aria-label="Search by company or job title"
            placeholder="Search company or job title"
            className="input pl-9"
            value={searchText}
            onChange={(event) => setSearchText(event.target.value)}
          />
        </div>

        {select('status', 'All statuses', JOB_STATUSES)}
        {select('jobType', 'All job types', JOB_TYPES)}
        {select('workMode', 'All work modes', WORK_MODES)}

        <select
          aria-label="Sort by"
          className="input"
          value={filters.sort}
          onChange={(event) => onChange({ sort: event.target.value })}
        >
          {SORT_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-600">
          <input
            type="checkbox"
            className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
            checked={filters.followUp === 'due'}
            onChange={(event) => onChange({ followUp: event.target.checked ? 'due' : '' })}
          />
          Needs follow-up (due today or overdue)
        </label>

        {hasActiveFilters && (
          <button type="button" onClick={onClear} className="btn-ghost">
            <X className="h-4 w-4" />
            Clear filters
          </button>
        )}
      </div>
    </div>
  );
}
