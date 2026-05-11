import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';

const links = [
  { href: '#home', label: 'Home' },
  { href: '#features', label: 'Features' },
  { href: '#about', label: 'About' },
  { href: '#contact', label: 'Contact' },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);

  const navLinks = links.map((link) => (
    <a
      key={link.href}
      href={link.href}
      onClick={() => setOpen(false)}
      className="text-sm font-medium text-slate-600 transition hover:text-med"
    >
      {link.label}
    </a>
  ));

  return (
    <header className="sticky top-0 z-50 border-b border-white/50 bg-white/80 backdrop-blur-xl">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <a href="#home" className="flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-lg bg-med text-base font-bold text-white shadow-lg shadow-teal-900/15">
            M
          </span>
          <span className="text-xl font-semibold text-ink">MedLink</span>
        </a>

        <div className="hidden items-center gap-8 md:flex">{navLinks}</div>

        <div className="hidden items-center gap-3 md:flex">
          <Link
            to="/login"
            className="rounded-lg px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
          >
            Login
          </Link>
          <Link
            to="/register"
            className="rounded-lg bg-med px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-teal-900/15 transition hover:-translate-y-0.5 hover:bg-teal-800"
          >
            Register
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setOpen((current) => !current)}
          className="grid h-10 w-10 place-items-center rounded-lg border border-slate-200 text-slate-700 md:hidden"
          aria-label="Toggle navigation"
        >
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </nav>

      {open && (
        <div className="border-t border-slate-100 bg-white px-4 py-4 shadow-panel md:hidden">
          <div className="flex flex-col gap-4">
            {navLinks}
            <div className="grid grid-cols-2 gap-3 pt-2">
              <Link to="/login" className="rounded-lg border border-slate-200 px-4 py-2 text-center text-sm font-semibold text-slate-700">
                Login
              </Link>
              <Link to="/register" className="rounded-lg bg-med px-4 py-2 text-center text-sm font-semibold text-white">
                Register
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
