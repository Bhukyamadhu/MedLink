import { Link, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { Building2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const navigate = useNavigate();
  const { register } = useAuth();
  const [form, setForm] = useState({ name: '', email: '', password: '', location: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const updateField = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const submit = async (event) => {
    event.preventDefault();
    setError('');

    if (!form.name || !form.email || !form.location || form.password.length < 6) {
      setError('Complete all fields. Password must be at least 6 characters.');
      return;
    }

    setLoading(true);
    try {
      await register(form);
      toast.success('Hospital registered.');
      navigate('/dashboard');
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="grid min-h-screen place-items-center bg-mist px-4 py-10">
      <section className="w-full max-w-lg rounded-lg border border-slate-200 bg-white p-8 shadow-panel">
        <div className="mb-8">
          <div className="mb-4 grid h-12 w-12 place-items-center rounded-lg bg-coral text-white">
            <Building2 size={22} />
          </div>
          <h1 className="text-2xl font-semibold text-ink">Register hospital</h1>
          <p className="mt-2 text-sm text-slate-500">Join the MedLink resource coordination network.</p>
        </div>
        <form className="grid gap-4 sm:grid-cols-2" onSubmit={submit}>
          <label className="block sm:col-span-2">
            <span className="text-sm font-medium text-slate-700">Hospital name</span>
            <input className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5 outline-none focus:border-med focus:ring-2 focus:ring-med/15" name="name" value={form.name} onChange={updateField} />
          </label>
          <label className="block">
            <span className="text-sm font-medium text-slate-700">Email</span>
            <input className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5 outline-none focus:border-med focus:ring-2 focus:ring-med/15" name="email" type="email" value={form.email} onChange={updateField} />
          </label>
          <label className="block">
            <span className="text-sm font-medium text-slate-700">Location</span>
            <input className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5 outline-none focus:border-med focus:ring-2 focus:ring-med/15" name="location" value={form.location} onChange={updateField} placeholder="Mumbai" />
          </label>
          <label className="block sm:col-span-2">
            <span className="text-sm font-medium text-slate-700">Password</span>
            <input className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5 outline-none focus:border-med focus:ring-2 focus:ring-med/15" name="password" type="password" value={form.password} onChange={updateField} />
          </label>
          {error && <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700 sm:col-span-2">{error}</p>}
          <button type="submit" disabled={loading} className="rounded-lg bg-med px-4 py-2.5 font-semibold text-white transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-60 sm:col-span-2">
            {loading ? 'Creating account...' : 'Create account'}
          </button>
        </form>
        <p className="mt-6 text-center text-sm text-slate-500">
          Already registered? <Link className="font-semibold text-med" to="/login">Sign in</Link>
        </p>
      </section>
    </main>
  );
}
