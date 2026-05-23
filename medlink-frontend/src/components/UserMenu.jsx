import { Bell, ChevronDown, LogOut, Settings, UserRound } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const menuItems = [
  { label: 'View Profile', to: '/settings', icon: UserRound },
  { label: 'Settings', to: '/settings', icon: Settings },
  { label: 'Notifications', to: '/dashboard', icon: Bell },
];

export default function UserMenu() {
  const { hospital, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);
  const hospitalName = hospital?.name || 'Rama hospital';

  useEffect(() => {
    if (!open) return undefined;

    const closeOnOutsideClick = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setOpen(false);
      }
    };

    const closeOnEscape = (event) => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };

    document.addEventListener('mousedown', closeOnOutsideClick);
    document.addEventListener('keydown', closeOnEscape);

    return () => {
      document.removeEventListener('mousedown', closeOnOutsideClick);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [open]);

  return (
    <div ref={menuRef} className="relative">
      <button
        type="button"
        className="inline-flex h-11 max-w-56 items-center gap-2 rounded-lg border border-transparent bg-white px-2 text-sm font-semibold text-slate-900 transition hover:border-slate-200 hover:bg-slate-50 focus:outline-none focus:ring-4 focus:ring-teal-100"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
      >
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-teal-50 text-xs font-bold text-teal-700 ring-1 ring-teal-100">
          {hospitalName.slice(0, 2).toUpperCase()}
        </span>
        <span className="hidden truncate sm:block">{hospitalName}</span>
        <ChevronDown
          size={16}
          className={`shrink-0 text-slate-500 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
        />
      </button>

      <div
        role="menu"
        className={`absolute right-0 top-full z-50 mt-3 w-56 origin-top-right rounded-lg border border-slate-200 bg-white p-2 shadow-2xl shadow-slate-900/12 transition duration-200 ${
          open ? 'translate-y-0 scale-100 opacity-100' : 'pointer-events-none -translate-y-1 scale-95 opacity-0'
        }`}
      >
        <div className="border-b border-slate-100 px-3 py-2">
          <p className="truncate text-sm font-semibold text-slate-950">{hospitalName}</p>
          <p className="truncate text-xs text-slate-500">{hospital?.location || 'Hospital dashboard'}</p>
        </div>

        <div className="py-2">
          {menuItems.map(({ label, to, icon: Icon }) => (
            <Link
              key={label}
              to={to}
              role="menuitem"
              className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-teal-50 hover:text-teal-700 focus:bg-teal-50 focus:outline-none"
              onClick={() => setOpen(false)}
            >
              <Icon size={17} />
              {label}
            </Link>
          ))}
        </div>

        <button
          type="button"
          role="menuitem"
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-50 focus:bg-red-50 focus:outline-none"
          onClick={async () => {
            setOpen(false);
            await logout();
            navigate('/', { replace: true });
          }}
        >
          <LogOut size={17} />
          Logout
        </button>
      </div>
    </div>
  );
}
