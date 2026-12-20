import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, CalendarClock, CheckCircle2, Plus, Send, Star, XCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getDashboardStats, updateJob } from '../services/jobService';
import { getErrorMessage } from '../services/api';
import Loader from '../components/common/Loader';
import StatCard from '../components/dashboard/StatCard';
import ApplicationChart from '../components/dashboard/ApplicationChart';
import FollowUpReminders from '../components/dashboard/FollowUpReminders';
import RecentApplications from '../components/dashboard/RecentApplications';
import UpcomingInterviews from '../components/dashboard/UpcomingInterviews';

export default function Dashboard() {
  const { user } = useAuth();
  const toast = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState(null); // follow-up being marked as done

  // silent = refresh the numbers without showing the full-page loader
  const load = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    setError('');
    try {
      setData(await getDashboardStats());
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleFollowUpDone = async (job) => {
    setBusyId(job._id);
    try {
      await updateJob(job._id, { followUpDate: '' });
      toast.success(`Follow-up with ${job.companyName} marked as done`);
      await load(true);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setBusyId(null);
    }
  };

  if (loading) return <Loader label="Loading your dashboard..." />;

  if (error || !data) {
    return (
      <div className="card p-8 text-center">
        <p className="text-sm text-rose-600">{error || 'Could not load the dashboard.'}</p>
        <button type="button" onClick={() => load()} className="btn-primary mt-4">Try again</button>
      </div>
    );
  }

  const { stats } = data;
  const firstName = user?.name?.split(' ')[0] || 'there';

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold text-slate-900">Welcome back, {firstName}</h2>
          <p className="text-sm text-slate-500">Here is how your job search is going.</p>
        </div>
        <Link to="/applications/new" className="btn-primary">
          <Plus className="h-4 w-4" />
          Quick add application
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
        <StatCard label="Total" value={stats.total} icon={Briefcase} tone="slate" />
        <StatCard label="Applied" value={stats.applied} icon={Send} tone="blue" />
        <StatCard label="Shortlisted" value={stats.shortlisted} icon={Star} tone="violet" />
        <StatCard label="Interviews" value={stats.interviewScheduled} icon={CalendarClock} tone="amber" />
        <StatCard label="Selected" value={stats.selected} icon={CheckCircle2} tone="emerald" />
        <StatCard label="Rejected" value={stats.rejected} icon={XCircle} tone="rose" />
      </div>

      <FollowUpReminders
        followUps={data.followUps}
        totalDue={stats.followUpsDue}
        onDone={handleFollowUpDone}
        busyId={busyId}
      />

      <ApplicationChart statusChart={data.statusChart} monthlyApplications={data.monthlyApplications} />

      <div className="grid gap-6 lg:grid-cols-2">
        <RecentApplications applications={data.recentApplications} />
        <UpcomingInterviews interviews={data.upcomingInterviews} />
      </div>
    </div>
  );
}
