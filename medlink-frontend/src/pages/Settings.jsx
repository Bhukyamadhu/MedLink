import { KeyRound } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import Layout from '../components/Layout';
import ProfileForm from '../components/ProfileForm';
import ThemeToggle from '../components/ThemeToggle';
import { useAuth } from '../context/AuthContext';
import { profileApi } from '../services/api';
import { resourceTypes } from '../utils/resources';

const defaultNotifications = { messages: true, requests: true, returns: true };

function parseStoredJson(value, fallback) {
  if (!value) return fallback;
  if (typeof value === 'object') return value;
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
}

export default function Settings() {
  const { updateHospital } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [form, setForm] = useState({
    name: '',
    email: '',
    contact: '',
    location: '',
    profile_image: '',
    resource_preferences: Object.fromEntries(resourceTypes.map((type) => [type, 0])),
    notification_preferences: defaultNotifications,
  });
  const [passwords, setPasswords] = useState({ old_password: '', new_password: '', confirm_password: '' });

  const apiRoot = useMemo(() => (import.meta.env.VITE_API_BASE_URL || 'http://localhost/MedLink/medlink-backend/api').replace(/\/api\/?$/, ''), []);
  const imagePreview = form.profile_image?.startsWith('/uploads') ? `${apiRoot}${form.profile_image}` : form.profile_image;

  useEffect(() => {
    async function loadProfile() {
      try {
        const response = await profileApi.get();
        const profile = response.data.profile || {};
        const resources = response.data.resources || {};
        setForm({
          name: profile.name || '',
          email: profile.email || '',
          contact: profile.contact || '',
          location: profile.location || '',
          profile_image: profile.profile_image || '',
          resource_preferences: {
            ...Object.fromEntries(resourceTypes.map((type) => [type, Number(resources[type] || 0)])),
            ...parseStoredJson(profile.resource_preferences, {}),
          },
          notification_preferences: {
            ...defaultNotifications,
            ...parseStoredJson(profile.notification_preferences, {}),
          },
        });
      } finally {
        setLoading(false);
      }
    }

    loadProfile();
  }, []);

  const updateField = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const updatePreference = (type, value) => {
    setForm((current) => ({
      ...current,
      resource_preferences: {
        ...current.resource_preferences,
        [type]: Math.max(0, Number(value || 0)),
      },
    }));
  };

  const updateNotification = (key, checked) => {
    setForm((current) => ({
      ...current,
      notification_preferences: {
        ...current.notification_preferences,
        [key]: checked,
      },
    }));
  };

  const saveProfile = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      const response = await profileApi.update(form);
      updateHospital(response.data.profile);
      toast.success('Settings saved.');
    } finally {
      setSaving(false);
    }
  };

  const uploadImage = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const payload = new FormData();
    payload.append('profile_image', file);
    setUploading(true);
    try {
      const response = await profileApi.uploadImage(payload);
      const profile = response.data.profile;
      setForm((current) => ({ ...current, profile_image: profile.profile_image || response.data.profile_image_url }));
      updateHospital(profile);
      toast.success('Profile image updated.');
    } finally {
      setUploading(false);
      event.target.value = '';
    }
  };

  const changePassword = async (event) => {
    event.preventDefault();
    if (passwords.new_password !== passwords.confirm_password) {
      toast.error('New password confirmation does not match.');
      return;
    }
    setPasswordSaving(true);
    try {
      await profileApi.changePassword({
        old_password: passwords.old_password,
        new_password: passwords.new_password,
      });
      setPasswords({ old_password: '', new_password: '', confirm_password: '' });
      toast.success('Password changed.');
    } finally {
      setPasswordSaving(false);
    }
  };

  if (loading) {
    return (
      <Layout title="Settings" subtitle="Manage hospital profile, preferences, and security">
        <div className="space-y-4">
          {[1, 2, 3].map((item) => <div key={item} className="h-36 animate-pulse rounded-lg bg-white shadow-sm dark:bg-slate-900" />)}
        </div>
      </Layout>
    );
  }

  return (
    <Layout title="Settings" subtitle="Manage hospital profile, preferences, and security">
      <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
        <ProfileForm
          form={form}
          imagePreview={imagePreview}
          saving={saving}
          uploading={uploading}
          onChange={updateField}
          onPreferenceChange={updatePreference}
          onNotificationChange={updateNotification}
          onSubmit={saveProfile}
          onImageChange={uploadImage}
        />
        <aside className="space-y-6">
          <ThemeToggle />
          <form className="rounded-lg border border-slate-200 bg-white p-5 shadow-panel dark:border-slate-700 dark:bg-slate-900" onSubmit={changePassword}>
            <div className="mb-4 flex items-center gap-2">
              <KeyRound size={19} className="text-med" />
              <h2 className="font-semibold text-ink dark:text-white">Security</h2>
            </div>
            {[
              ['old_password', 'Old password'],
              ['new_password', 'New password'],
              ['confirm_password', 'Confirm password'],
            ].map(([name, label]) => (
              <label key={name} className="mb-3 block">
                <span className="text-sm font-medium text-slate-700 dark:text-slate-300">{label}</span>
                <input
                  type="password"
                  value={passwords[name]}
                  onChange={(event) => setPasswords((current) => ({ ...current, [name]: event.target.value }))}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 outline-none transition focus:border-med focus:ring-2 focus:ring-med/15 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />
              </label>
            ))}
            <button type="submit" disabled={passwordSaving} className="mt-2 w-full rounded-lg bg-ink px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:opacity-60">
              {passwordSaving ? 'Updating...' : 'Change password'}
            </button>
          </form>
        </aside>
      </div>
    </Layout>
  );
}
