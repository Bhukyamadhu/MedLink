import { Save, Upload } from 'lucide-react';
import { resourceLabels, resourceTypes } from '../utils/resources';

export default function ProfileForm({ form, imagePreview, saving, uploading, onChange, onPreferenceChange, onNotificationChange, onSubmit, onImageChange }) {
  return (
    <form className="space-y-6" onSubmit={onSubmit}>
      <section className="rounded-lg border border-slate-200 bg-white p-6 shadow-panel dark:border-slate-700 dark:bg-slate-900">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <img
            src={imagePreview || 'https://images.unsplash.com/photo-1586773860418-d37222d8fce3?auto=format&fit=crop&w=240&q=80'}
            alt=""
            className="h-24 w-24 rounded-lg object-cover ring-1 ring-slate-200 dark:ring-slate-700"
          />
          <label className="inline-flex w-fit cursor-pointer items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200">
            <Upload size={17} />
            {uploading ? 'Uploading...' : 'Upload profile image'}
            <input className="hidden" type="file" accept="image/png,image/jpeg,image/webp" onChange={onImageChange} disabled={uploading} />
          </label>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {[
            ['name', 'Hospital name'],
            ['email', 'Email'],
            ['contact', 'Contact'],
            ['location', 'Location'],
          ].map(([name, label]) => (
            <label key={name} className="block">
              <span className="text-sm font-medium text-slate-700 dark:text-slate-300">{label}</span>
              <input
                name={name}
                type={name === 'email' ? 'email' : 'text'}
                value={form[name]}
                onChange={onChange}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 outline-none transition focus:border-med focus:ring-2 focus:ring-med/15 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </label>
          ))}
        </div>
      </section>

      <section className="rounded-lg border border-slate-200 bg-white p-6 shadow-panel dark:border-slate-700 dark:bg-slate-900">
        <h2 className="text-lg font-semibold text-ink dark:text-white">Resource Preferences</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {resourceTypes.map((type) => (
            <label key={type} className="block">
              <span className="text-sm font-medium text-slate-700 dark:text-slate-300">{resourceLabels[type]}</span>
              <input
                type="number"
                min="0"
                value={form.resource_preferences[type] ?? 0}
                onChange={(event) => onPreferenceChange(type, event.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 outline-none transition focus:border-med focus:ring-2 focus:ring-med/15 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </label>
          ))}
        </div>
      </section>

      <section className="rounded-lg border border-slate-200 bg-white p-6 shadow-panel dark:border-slate-700 dark:bg-slate-900">
        <h2 className="text-lg font-semibold text-ink dark:text-white">Notification Preferences</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {[
            ['messages', 'Messages'],
            ['requests', 'Request updates'],
            ['returns', 'Returned resources'],
          ].map(([key, label]) => (
            <label key={key} className="flex items-center gap-3 rounded-lg bg-slate-50 p-3 text-sm font-medium text-slate-700 dark:bg-slate-950 dark:text-slate-200">
              <input
                type="checkbox"
                checked={Boolean(form.notification_preferences[key])}
                onChange={(event) => onNotificationChange(key, event.target.checked)}
                className="h-4 w-4 accent-med"
              />
              {label}
            </label>
          ))}
        </div>
      </section>

      <button
        type="submit"
        disabled={saving}
        className="inline-flex items-center gap-2 rounded-lg bg-med px-5 py-2.5 font-semibold text-white transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-60"
      >
        <Save size={18} />
        {saving ? 'Saving...' : 'Save settings'}
      </button>
    </form>
  );
}
