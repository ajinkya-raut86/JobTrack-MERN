import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import JobForm, { jobToFormValues } from '../components/jobs/JobForm';
import Loader from '../components/common/Loader';
import { getJob, updateJob } from '../services/jobService';
import { getErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';

export default function EditApplication() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    getJob(id)
      .then((data) => active && setJob(data.job))
      .catch((err) => active && setError(getErrorMessage(err)))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [id]);

  const handleSubmit = async (payload) => {
    try {
      await updateJob(id, payload);
      toast.success('Application updated');
      navigate(`/applications/${id}`);
    } catch (err) {
      toast.error(getErrorMessage(err));
      throw err;
    }
  };

  if (loading) return <Loader label="Loading application..." />;

  if (error) {
    return (
      <div className="card mx-auto max-w-xl p-8 text-center">
        <p className="text-sm text-rose-600">{error}</p>
        <Link to="/applications" className="btn-secondary mt-4">Back to applications</Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <Link to={`/applications/${id}`} className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-800">
        <ArrowLeft className="h-4 w-4" /> Back to details
      </Link>
      <div>
        <h2 className="text-xl font-semibold text-slate-900">Edit application</h2>
        <p className="text-sm text-slate-500">{job.companyName} · {job.jobTitle}</p>
      </div>
      <JobForm
        initialValues={jobToFormValues(job)}
        onSubmit={handleSubmit}
        onCancel={() => navigate(`/applications/${id}`)}
        submitLabel="Save changes"
      />
    </div>
  );
}
