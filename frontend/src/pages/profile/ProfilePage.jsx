import React, { useState } from 'react';
import { UserCircleIcon, KeyIcon, ShieldCheckIcon } from '@heroicons/react/24/outline';
import { useAuth } from '../../context/AuthContext';
import { userAPI } from '../../services/api';
import toast from 'react-hot-toast';

export default function ProfilePage() {
  const { user, updateUser } = useAuth();
  const [activeTab, setActiveTab]   = useState('profile');
  const [profileForm, setProfileForm] = useState({
    firstName: user?.firstName || '', lastName: user?.lastName || '',
    contact: user?.contact || '', address: user?.address || ''
  });
  const [passForm, setPassForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [saving, setSaving]     = useState(false);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await userAPI.updateProfile(profileForm);
      updateUser({ ...user, ...data.user });
      toast.success('Profile updated!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed.');
    } finally { setSaving(false); }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (passForm.newPassword !== passForm.confirmPassword) return toast.error('New passwords do not match.');
    if (passForm.newPassword.length < 6) return toast.error('Min 6 characters required.');
    setSaving(true);
    try {
      await userAPI.changePassword(passForm);
      toast.success('Password changed successfully!');
      setPassForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Change failed.');
    } finally { setSaving(false); }
  };

  const TABS = [
    { key: 'profile',  label: 'Profile',          icon: UserCircleIcon },
    { key: 'password', label: 'Change Password',   icon: KeyIcon },
    { key: 'info',     label: 'Account Info',      icon: ShieldCheckIcon },
  ];

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
      {/* Avatar Header */}
      <div className="card text-center">
        <div className="w-24 h-24 bg-farm-gradient rounded-full flex items-center justify-center text-4xl font-bold text-white mx-auto mb-3 shadow-lg">
          {user?.firstName?.[0]?.toUpperCase()}
        </div>
        <h2 className="text-xl font-display font-bold text-gray-800">{user?.firstName} {user?.lastName}</h2>
        <p className="text-gray-500 text-sm">{user?.email}</p>
        <div className="inline-flex items-center gap-1 mt-2 px-3 py-1 bg-farm-50 text-farm-700 rounded-full text-xs font-semibold capitalize">
          {user?.role === 'admin' ? '👑' : '🌾'} {user?.role}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 rounded-xl p-1">
        {TABS.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => setActiveTab(key)}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-lg text-sm font-medium transition-all
              ${activeTab === key ? 'bg-white text-farm-700 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
          >
            <Icon className="w-4 h-4" />
            <span className="hidden sm:inline">{label}</span>
          </button>
        ))}
      </div>

      {/* Profile Tab */}
      {activeTab === 'profile' && (
        <div className="card">
          <h3 className="font-display font-bold text-gray-800 mb-5">Edit Profile</h3>
          <form onSubmit={handleProfileSave} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">First Name</label>
                <input className="input-field" value={profileForm.firstName}
                  onChange={e => setProfileForm(p => ({...p, firstName: e.target.value}))} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Last Name</label>
                <input className="input-field" value={profileForm.lastName}
                  onChange={e => setProfileForm(p => ({...p, lastName: e.target.value}))} />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Contact</label>
              <input className="input-field" value={profileForm.contact}
                onChange={e => setProfileForm(p => ({...p, contact: e.target.value}))} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Address</label>
              <textarea className="input-field" rows={2} value={profileForm.address}
                onChange={e => setProfileForm(p => ({...p, address: e.target.value}))} />
            </div>
            <button type="submit" disabled={saving} className="btn-primary w-full">
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </form>
        </div>
      )}

      {/* Password Tab */}
      {activeTab === 'password' && (
        <div className="card">
          <h3 className="font-display font-bold text-gray-800 mb-5">Change Password</h3>
          <form onSubmit={handlePasswordChange} className="space-y-4">
            {[
              { name: 'currentPassword', label: 'Current Password', placeholder: 'Your current password' },
              { name: 'newPassword',     label: 'New Password',     placeholder: 'Min 6 characters' },
              { name: 'confirmPassword', label: 'Confirm New Password', placeholder: 'Repeat new password' },
            ].map(f => (
              <div key={f.name}>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">{f.label}</label>
                <input type="password" className="input-field" placeholder={f.placeholder}
                  value={passForm[f.name]}
                  onChange={e => setPassForm(p => ({...p, [f.name]: e.target.value}))} />
              </div>
            ))}
            <button type="submit" disabled={saving} className="btn-primary w-full">
              {saving ? 'Changing...' : 'Change Password'}
            </button>
          </form>
        </div>
      )}

      {/* Account Info Tab */}
      {activeTab === 'info' && (
        <div className="card space-y-3">
          <h3 className="font-display font-bold text-gray-800 mb-5">Account Information</h3>
          {[
            { label: 'Full Name',    value: `${user?.firstName} ${user?.lastName}` },
            { label: 'Email',        value: user?.email },
            { label: 'Contact',      value: user?.contact },
            { label: 'Address',      value: user?.address },
            { label: 'Role',         value: user?.role },
            { label: 'Member Since', value: user?.createdAt ? new Date(user.createdAt).toLocaleDateString('en-IN', { year:'numeric', month:'long', day:'numeric' }) : '—' },
          ].map(item => (
            <div key={item.label} className="flex items-start justify-between py-3 border-b border-gray-50 last:border-0">
              <span className="text-sm text-gray-500 w-32">{item.label}</span>
              <span className="text-sm font-medium text-gray-800 text-right capitalize">{item.value || '—'}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
