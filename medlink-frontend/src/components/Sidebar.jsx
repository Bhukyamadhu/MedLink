import { Activity, LogOut, Menu, MessageCircle, Settings, SquareStack, TrendingUp, Users, X } from 'lucide-react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: SquareStack },
  { to: '/requests', label: 'Activity', icon: Users },
  { to: '/messages', label: 'Messages', icon: MessageCircle },
  { to: '/resources', label: 'Resource Insights', icon: TrendingUp },
  { to: '/settings', label: 'Settings', icon: Settings },
];

function SidebarContent({ onNavigate }) {
  const { logout } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="flex h-full flex-col">
      <div className="px-5 py-6">
        <div className="flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-full bg-teal-500 text-white">
            <Activity size={22} />
          </div>
          <p className="text-2xl font-bold tracking-tight text-[#17343c]">MedLink</p>
        </div>
      </div>
      <nav className="flex-1 space-y-3 px-3">
        {navItems.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={`${to}-${label}`}
            to={to}
            end
            onClick={onNavigate}
            className={({ isActive }) => (
              `group relative flex items-center gap-4 rounded-lg px-5 py-3 text-base font-semibold transition duration-200 ${
                isActive ? 'bg-cyan-100/70 text-[#244b55]' : 'text-slate-700 hover:bg-slate-100 hover:text-ink'
              }`
            )}
          >
            {({ isActive }) => (
              <>
                <span className={`absolute left-0 h-7 w-1 rounded-r-full bg-teal-500 transition ${isActive ? 'opacity-100' : 'opacity-0 group-hover:opacity-50'}`} />
                <Icon size={21} strokeWidth={1.9} />
                <span>{label}</span>
              </>
            )}
          </NavLink>
        ))}
      </nav>
      <div className="p-3">
        <button
          type="button"
          onClick={async () => {
            onNavigate?.();
            await logout();
            navigate('/', { replace: true });
          }}
          className="flex w-full items-center gap-4 rounded-lg px-5 py-3 text-base font-semibold text-slate-700 transition duration-200 hover:bg-slate-100 hover:text-ink"
        >
          <LogOut size={21} strokeWidth={1.9} />
          Logout
        </button>
      </div>
    </div>
  );
}

export default function Sidebar() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        className="fixed left-4 top-4 z-40 grid h-10 w-10 place-items-center rounded-lg border border-slate-200 bg-white text-ink shadow-panel lg:hidden"
        onClick={() => setOpen(true)}
        aria-label="Open navigation"
      >
        <Menu size={20} />
      </button>
      <aside className="fixed inset-y-0 left-0 hidden w-68 border-r border-slate-200 bg-white lg:block lg:w-64">
        <SidebarContent />
      </aside>
      {open && (
        <div className="fixed inset-0 z-50 bg-ink/40 backdrop-blur-sm lg:hidden">
          <aside className="h-full w-72 bg-white shadow-2xl">
            <div className="flex justify-end p-3">
              <button
                type="button"
                className="grid h-9 w-9 place-items-center rounded-lg text-slate-600 hover:bg-slate-100"
                onClick={() => setOpen(false)}
                aria-label="Close navigation"
              >
                <X size={20} />
              </button>
            </div>
            <SidebarContent onNavigate={() => setOpen(false)} />
          </aside>
        </div>
      )}
    </>
  );
}
