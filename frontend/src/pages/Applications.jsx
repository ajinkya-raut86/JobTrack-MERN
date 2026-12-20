import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Briefcase, ChevronLeft, ChevronRight, LayoutGrid, List, Plus, SearchX } from 'lucide-react';
import { deleteJob, getJobs, updateJob } from '../services/jobService';
import { getErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';
import { BOARD_LIMIT, DEFAULT_FILTERS, PAGE_SIZE } from '../utils/constants';
import { todayInput } from '../utils/format';
import Loader from '../components/common/Loader';
import EmptyState from '../components/common/EmptyState';
import ConfirmDialog from '../components/common/ConfirmDialog';
import JobFilters from '../components/jobs/JobFilters';
import JobTable from '../components/jobs/JobTable';
import JobCard from '../components/jobs/JobCard';
import KanbanBoard from '../components/jobs/KanbanBoard';

const VIEW_KEY = 'jobtrack_view';

const readSavedView = () => {
  try {
    return localStorage.getItem(VIEW_KEY) === 'board' ? 'board' : 'list';
  } catch {
    return 'list';
  }
};

export default function Applications() {
  const toast = useToast();
  const [searchParams] = useSearchParams();

  // "?followUp=due" comes from the dashboard's "View all" link.
  const [filters, setFilters] = useState(() => ({
    ...DEFAULT_FILTERS,
    followUp: searchParams.get('followUp') === 'due' ? 'due' : '',
  }));
  const [view, setView] = useState(readSavedView);
  const [page, setPage] = useState(1);
  const [data, setData] = useState({ jobs: [], total: 0, pages: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [jobToDelete, setJobToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const requestId = useRef(0); // ignore responses that arrive late
  const isBoard = view === 'board';

  const fetchJobs = useCallback(async () => {
    const id = ++requestId.current;
    setLoading(true);
    setError('');
    try {
      const params = { ...filters, page: isBoard ? 1 : page, limit: isBoard ? BOARD_LIMIT : PAGE_SIZE };
      if (filters.followUp === 'due') params.today = todayInput();

      const result = await getJobs(params);
      if (id !== requestId.current) return;
      setData(result);
      if (!isBoard && result.pages > 0 && page > result.pages) setPage(result.pages);
    } catch (err) {
      if (id === requestId.current) setError(getErrorMessage(err));
    } finally {
      if (id === requestId.current) setLoading(false);
    }
  }, [filters, page, isBoard]);

  useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);

  const handleFilterChange = (patch) => {
    setFilters((current) => ({ ...current, ...patch }));
    setPage(1);
  };

  const handleClear = () => {
    setFilters(DEFAULT_FILTERS);
    setPage(1);
  };

  const changeView = (nextView) => {
    setView(nextView);
    setPage(1);
    try {
      localStorage.setItem(VIEW_KEY, nextView);
    } catch {
      /* storage can be blocked; the view just will not be remembered */
    }
  };

  // Kanban: move the card at once, then save. If saving fails, move it back.
  const handleStatusChange = async (job, newStatus) => {
    const previousStatus = job.status;
    const setStatus = (status) =>
      setData((current) => ({
        ...current,
        jobs: current.jobs.map((item) => (item._id === job._id ? { ...item, status } : item)),
      }));

    setStatus(newStatus);
    try {
      await updateJob(job._id, { status: newStatus });
      toast.success(`${job.companyName} moved to ${newStatus}`);
    } catch (err) {
      setStatus(previousStatus);
      toast.error(getErrorMessage(err));
    }
  };

  const confirmDelete = async () => {
    setDeleting(true);
    try {
      await deleteJob(jobToDelete._id);
      toast.success('Application deleted');
      setJobToDelete(null);
      fetchJobs();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setDeleting(false);
    }
  };

  const hasActiveFilters = Object.keys(DEFAULT_FILTERS).some((key) => filters[key] !== DEFAULT_FILTERS[key]);

  const viewButton = (value, label, Icon) => (
    <button
      type="button"
      onClick={() => changeView(value)}
      aria-pressed={view === value}
      className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
        view === value ? 'bg-brand-600 text-white' : 'text-slate-600 hover:bg-slate-100'
      }`}
    >
      <Icon className="h-4 w-4" />
      {label}
    </button>
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold text-slate-900">Applications</h2>
          <p className="text-sm text-slate-500">
            {data.total} total
            {isBoard && data.total > BOARD_LIMIT ? ` (board shows the first ${BOARD_LIMIT})` : ''}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="inline-flex rounded-lg border border-slate-300 bg-white p-0.5" role="group" aria-label="Choose view">
            {viewButton('list', 'List', List)}
            {viewButton('board', 'Board', LayoutGrid)}
          </div>
          <Link to="/applications/new" className="btn-primary">
            <Plus className="h-4 w-4" />
            Add application
          </Link>
        </div>
      </div>

      <JobFilters filters={filters} onChange={handleFilterChange} onClear={handleClear} />

      {loading && data.jobs.length === 0 ? (
        <Loader label="Loading applications..." />
      ) : error ? (
        <div className="card p-8 text-center">
          <p className="text-sm text-rose-600">{error}</p>
          <button type="button" onClick={fetchJobs} className="btn-primary mt-4">Try again</button>
        </div>
      ) : data.jobs.length === 0 ? (
        <div className="card">
          {hasActiveFilters ? (
            <EmptyState
              icon={SearchX}
              title="No matching applications"
              description="Try a different search or clear your filters."
              action={<button type="button" onClick={handleClear} className="btn-secondary">Clear filters</button>}
            />
          ) : (
            <EmptyState
              icon={Briefcase}
              title="No applications yet"
              description="Add your first application to start tracking your job search."
              action={<Link to="/applications/new" className="btn-primary">Add application</Link>}
            />
          )}
        </div>
      ) : isBoard ? (
        <div className={loading ? 'opacity-60 transition-opacity' : ''}>
          <KanbanBoard jobs={data.jobs} onStatusChange={handleStatusChange} />
        </div>
      ) : (
        <div className={loading ? 'opacity-60 transition-opacity' : ''}>
          <JobTable jobs={data.jobs} onDelete={setJobToDelete} />
          <div className="space-y-3 md:hidden">
            {data.jobs.map((job) => (
              <JobCard key={job._id} job={job} onDelete={setJobToDelete} />
            ))}
          </div>

          {data.pages > 1 && (
            <div className="mt-4 flex items-center justify-between">
              <p className="text-sm text-slate-500">Page {data.page} of {data.pages}</p>
              <div className="flex gap-2">
                <button type="button" className="btn-secondary" disabled={page <= 1 || loading} onClick={() => setPage((p) => p - 1)}>
                  <ChevronLeft className="h-4 w-4" /> Previous
                </button>
                <button type="button" className="btn-secondary" disabled={page >= data.pages || loading} onClick={() => setPage((p) => p + 1)}>
                  Next <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(jobToDelete)}
        title="Delete application?"
        message={jobToDelete ? `This will permanently delete your application to ${jobToDelete.companyName} (${jobToDelete.jobTitle}). This cannot be undone.` : ''}
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setJobToDelete(null)}
      />
    </div>
  );
}
