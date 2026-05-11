import { ChevronDown, MapPin, Search } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import NotificationBell from './NotificationBell';
import UserMenu from './UserMenu';

export default function Topbar({ title, subtitle, dashboardHeader = false }) {
  const { hospital } = useAuth();

  if (dashboardHeader) {
    return (
      <header className="sticky top-0 z-20 -mx-4 mb-5 border-b border-slate-200/80 bg-white/95 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <label className="relative block w-full max-w-xl">
            <Search size={22} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              className="h-12 w-full rounded-full border border-slate-300 bg-slate-50/70 pl-12 pr-4 text-base text-slate-700 outline-none transition focus:border-teal-500 focus:bg-white focus:ring-4 focus:ring-teal-100"
              placeholder="Global search"
              type="search"
            />
          </label>
          <div className="flex flex-wrap items-center gap-3">
            <button type="button" className="inline-flex h-11 items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold capitalize text-slate-800 shadow-sm">
              <MapPin size={18} className="text-slate-600" />
              {hospital?.location || 'mumbai'}
              <ChevronDown size={16} className="text-slate-500" />
            </button>
            <NotificationBell />
            <UserMenu />
          </div>
        </div>
      </header>
    );
  }

  return (
    <header className="mb-6 flex flex-col gap-4 pt-16 lg:flex-row lg:items-center lg:justify-between lg:pt-0">
      <div>
        <h1 className="text-2xl font-semibold text-ink sm:text-3xl">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-slate-500">{subtitle}</p>}
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-600">
          <MapPin size={16} className="text-coral" />
          {hospital?.location}
        </div>
        <NotificationBell />
        <UserMenu />
      </div>
    </header>
  );
}
