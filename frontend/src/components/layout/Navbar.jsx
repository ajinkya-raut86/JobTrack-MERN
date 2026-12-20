import { Link, useLocation } from 'react-router-dom';
import { Menu, Plus } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getInitials } from '../../utils/format';

const getTitle = (path) => {
  if (path.startsWith('/applications/new')) return 'Add application';
  if (/^\/applications\/[^/]+\/edit/.test(path)) return 'Edit application';
  if (path.startsWith('/applications/')) return 'Application details';
  if (path.startsWith('/applications')) return 'Applications';
  if (path.startsWith('/interviews')) return 'Interviews';
  if (path.startsWith('/profile')) return 'Profile';
  return 'Dashboard';
};

export default function Navbar({ onMenuClick }) {
  const { pathname } = useLocation();
  const { user } = useAuth();

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200 bg-white/90 px-4 backdrop-blur sm:px-6 lg:px-8">
      <div className="flex items-center gap-3">
        <button type="button" onClick={onMenuClick} className="icon-btn lg:hidden" aria-label="Open menu">
          <Menu className="h-5 w-5" />
        </button>
        <h1 className="text-lg font-semibold text-slate-900">{getTitle(pathname)}</h1>
      </div>

      <div className="flex items-center gap-3">
        <Link to="/applications/new" className="btn-primary">
          <Plus className="h-4 w-4" />
          <span className="hidden sm:inline">Add application</span>
        </Link>
        <Link
          to="/profile"
          className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-100 text-sm font-semibold text-brand-700 hover:bg-brand-500 hover:text-white"
          aria-label="Open profile"
          title={user?.name}
        >
          {getInitials(user?.name)}
        </Link>
      </div>
    </header>
  );
}
