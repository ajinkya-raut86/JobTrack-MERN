import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Loader2, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { changePassword, updateProfile } from '../services/authService';
import { getErrorMessage } from '../services/api';
import { formatDate, getInitials } from '../utils/format';

export default function Profile() {
  const { user, updateUser, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  // ----- profile form -----
  const [profile, setProfile] = useState({ name: user.name, email: user.email });
  const [profileErrors, setProfileErrors] = useState({});
  const [savingProfile, setSavingProfile] = useState(false);

  const handleProfileSubmit = async (event) => {
    event.preventDefault();
    const found = {};
    if (profile.name.trim().length < 2) found.name = 'Name must be at least 2 characters';
    if (!/^\S+@\S+\.\S+$/.test(profile.email.trim())) found.email = 'Enter a valid email address';
    setProfileErrors(found);
    if (Object.keys(found).length > 0) return;

    setSavingProfile(true);
    try {
      const data = await updateProfile({ name: profile.name.trim(), email: profile.email.trim() });
      updateUser(data.user);
      setProfile({ name: data.user.name, email: data.user.email });
      toast.success('Profile updated');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSavingProfile(false);
    }
  };

  // ----- password form -----
  const emptyPasswords = { currentPassword: '', newPassword: '', confirmPassword: '' };
  const [passwords, setPasswords] = useState(emptyPasswords);
  const [passwordErrors, setPasswordErrors] = useState({});
  const [savingPassword, setSavingPassword] = useState(false);

  const handlePasswordSubmit = async (event) => {
    event.preventDefault();
    const found = {};
    if (!passwords.currentPassword) found.currentPassword = 'Current password is required';
    if (passwords.newPassword.length < 6) found.newPassword = 'New password must be at least 6 characters';
    if (passwords.confirmPassword !== passwords.newPassword) found.confirmPassword = 'Passwords do not match';
    setPasswordErrors(found);
    if (Object.keys(found).length > 0) return;

    setSavingPassword(true);
    try {
      await changePassword({
        currentPassword: passwords.currentPassword,
        newPassword: passwords.newPassword,
      });
      toast.success('Password changed');
      setPasswords(emptyPasswords);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSavingPassword(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  const inputClass = (errors, name) => `input ${errors[name] ? 'input-error' : ''}`;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="card flex items-center gap-4 p-5">
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-100 text-lg font-semibold text-brand-700">
          {getInitials(user.name)}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-lg font-semibold text-slate-900">{user.name}</p>
          <p className="truncate text-sm text-slate-500">{user.email}</p>
          <p className="text-xs text-slate-400">Member since {formatDate(user.createdAt)}</p>
        </div>
        <button type="button" className="btn-secondary" onClick={handleLogout}>
          <LogOut className="h-4 w-4" /> Log out
        </button>
      </div>

      <form onSubmit={handleProfileSubmit} className="card space-y-4 p-5" noValidate>
        <h2 className="text-base font-semibold text-slate-900">Profile information</h2>
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label htmlFor="profileName" className="label">Full name</label>
            <input id="profileName" className={inputClass(profileErrors, 'name')} value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} />
            {profileErrors.name && <p className="field-error">{profileErrors.name}</p>}
          </div>
          <div>
            <label htmlFor="profileEmail" className="label">Email</label>
            <input id="profileEmail" type="email" className={inputClass(profileErrors, 'email')} value={profile.email} onChange={(e) => setProfile({ ...profile, email: e.target.value })} />
            {profileErrors.email && <p className="field-error">{profileErrors.email}</p>}
          </div>
        </div>
        <div className="flex justify-end">
          <button type="submit" className="btn-primary" disabled={savingProfile}>
            {savingProfile && <Loader2 className="h-4 w-4 animate-spin" />}
            Save profile
          </button>
        </div>
      </form>

      <form onSubmit={handlePasswordSubmit} className="card space-y-4 p-5" noValidate>
        <h2 className="text-base font-semibold text-slate-900">Change password</h2>
        <div>
          <label htmlFor="currentPassword" className="label">Current password</label>
          <input id="currentPassword" type="password" autoComplete="current-password" className={inputClass(passwordErrors, 'currentPassword')} value={passwords.currentPassword} onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })} />
          {passwordErrors.currentPassword && <p className="field-error">{passwordErrors.currentPassword}</p>}
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label htmlFor="newPassword" className="label">New password</label>
            <input id="newPassword" type="password" autoComplete="new-password" className={inputClass(passwordErrors, 'newPassword')} value={passwords.newPassword} onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })} />
            {passwordErrors.newPassword && <p className="field-error">{passwordErrors.newPassword}</p>}
          </div>
          <div>
            <label htmlFor="confirmNewPassword" className="label">Confirm new password</label>
            <input id="confirmNewPassword" type="password" autoComplete="new-password" className={inputClass(passwordErrors, 'confirmPassword')} value={passwords.confirmPassword} onChange={(e) => setPasswords({ ...passwords, confirmPassword: e.target.value })} />
            {passwordErrors.confirmPassword && <p className="field-error">{passwordErrors.confirmPassword}</p>}
          </div>
        </div>
        <div className="flex justify-end">
          <button type="submit" className="btn-primary" disabled={savingPassword}>
            {savingPassword && <Loader2 className="h-4 w-4 animate-spin" />}
            Change password
          </button>
        </div>
      </form>
    </div>
  );
}
