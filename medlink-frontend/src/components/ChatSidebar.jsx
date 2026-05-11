import { Search } from 'lucide-react';
import { useMemo, useState } from 'react';

export default function ChatSidebar({ hospitals, selectedId, onSelect }) {
  const [query, setQuery] = useState('');

  const filteredHospitals = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return hospitals;
    return hospitals.filter((hospital) => `${hospital.name} ${hospital.location}`.toLowerCase().includes(normalized));
  }, [hospitals, query]);

  return (
    <aside className="flex min-h-[34rem] flex-col border-r border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900">
      <div className="border-b border-slate-100 p-4 dark:border-slate-800">
        <label className="relative block">
          <Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search hospitals"
            className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-sm outline-none transition focus:border-med focus:ring-2 focus:ring-med/15 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
          />
        </label>
      </div>
      <div className="flex-1 overflow-y-auto p-2">
        {filteredHospitals.map((hospital) => (
          <button
            key={hospital.id}
            type="button"
            onClick={() => onSelect(hospital)}
            className={`mb-1 flex w-full items-center gap-3 rounded-lg p-3 text-left transition ${
              Number(selectedId) === Number(hospital.id)
                ? 'bg-teal-50 text-med dark:bg-teal-500/10'
                : 'text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800'
            }`}
          >
            <div className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-slate-100 text-sm font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-200">
              {hospital.name?.slice(0, 2).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="truncate font-semibold">{hospital.name}</p>
              <p className="truncate text-xs text-slate-500">{hospital.location}</p>
            </div>
          </button>
        ))}
      </div>
    </aside>
  );
}
