import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import JobForm, { emptyJobValues } from '../components/jobs/JobForm';
import { createJob } from '../services/jobService';
import { getErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';

export default function AddApplication() {
  const navigate = useNavigate();
  const toast = useToast();

  const handleSubmit = async (payload) => {
    try {
      await createJob(payload);
      toast.success('Application added');
      navigate('/applications');
    } catch (err) {
      toast.error(getErrorMessage(err));
      throw err; // lets the form show field errors
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <Link to="/applications" className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-800">
        <ArrowLeft className="h-4 w-4" /> Back to applications
      </Link>
      <div>
        <h2 className="text-xl font-semibold text-slate-900">Add application</h2>
        <p className="text-sm text-slate-500">Only company name and job title are required.</p>
      </div>
      <JobForm
        initialValues={emptyJobValues()}
        onSubmit={handleSubmit}
        onCancel={() => navigate('/applications')}
        submitLabel="Add application"
      />
    </div>
  );
}
