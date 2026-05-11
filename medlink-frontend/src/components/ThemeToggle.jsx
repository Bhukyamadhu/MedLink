import { Moon, Sun } from 'lucide-react';
import { useEffect, useState } from 'react';

export default function ThemeToggle() {
  const [theme, setTheme] = useState(() => localStorage.getItem('medlink_theme') || 'light');

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    localStorage.setItem('medlink_theme', theme);
  }, [theme]);

  return (
    <div className="flex items-center justify-between gap-4 rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
      <div>
        <p className="font-semibold text-ink dark:text-white">Theme</p>
        <p className="text-sm text-slate-500 dark:text-slate-400">Persisted on this browser.</p>
      </div>
      <button
        type="button"
        onClick={() => setTheme((current) => (current === 'dark' ? 'light' : 'dark'))}
        className="inline-flex items-center gap-2 rounded-lg bg-med px-4 py-2 text-sm font-semibold text-white transition hover:bg-teal-800"
      >
        {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
        {theme === 'dark' ? 'Light' : 'Dark'}
      </button>
    </div>
  );
}
