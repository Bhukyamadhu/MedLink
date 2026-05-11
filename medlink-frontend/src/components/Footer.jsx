import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer id="contact" className="border-t border-slate-200 bg-white">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-[1fr_auto] lg:px-8">
        <div>
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-lg bg-med font-bold text-white">M</span>
            <span className="text-lg font-semibold text-ink">MedLink</span>
          </div>
          <p className="mt-3 max-w-md text-sm leading-6 text-slate-600">
            A hospital resource sharing platform for faster emergency coordination and stronger regional care networks.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-5 text-sm font-medium text-slate-600">
          <a href="#home" className="hover:text-med">Home</a>
          <a href="#features" className="hover:text-med">Features</a>
          <a href="#about" className="hover:text-med">About</a>
          <Link to="/login" className="hover:text-med">Login</Link>
          <Link to="/register" className="hover:text-med">Register</Link>
        </div>
      </div>
      <div className="border-t border-slate-100 py-4 text-center text-sm text-slate-500">
        Copyright 2026 MedLink. All rights reserved.
      </div>
    </footer>
  );
}
