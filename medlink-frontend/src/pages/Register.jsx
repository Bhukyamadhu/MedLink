import { Link, useNavigate } from 'react-router-dom';
import { useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { Building2, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const hospitalNamePattern = /^(?=.*[A-Za-z])[A-Za-z .-]+$/;
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const validateField = (name, value) => {
  const trimmedValue = value.trim();

  if (name === 'name') {
    if (!trimmedValue) return 'Hospital name is required';
    if (/\d/.test(trimmedValue)) return 'Hospital name cannot contain numbers';
    if (!hospitalNamePattern.test(trimmedValue)) {
      return 'Hospital name can contain only alphabets, spaces, dots, and hyphens';
    }
  }

  if (name === 'email') {
    if (!trimmedValue) return 'Email is required';
    if (!emailPattern.test(trimmedValue)) return 'Please enter a valid email';
  }

  if (name === 'location') {
    if (!trimmedValue) return 'Location is required';
  }

  if (name === 'password') {
    if (!value) return 'Password is required';
    if (value.length < 8) return 'Password must contain at least 8 characters';
    if (!/[A-Z]/.test(value)) return 'Password must contain at least one uppercase letter';
    if (!/[a-z]/.test(value)) return 'Password must contain at least one lowercase letter';
    if (!/\d/.test(value)) return 'Password must contain at least one number';
  }

  return '';
};

const validateForm = (form) => ({
  name: validateField('name', form.name),
  email: validateField('email', form.email),
  location: validateField('location', form.location),
  password: validateField('password', form.password),
});

export default function Register() {
  const navigate = useNavigate();
  const { register } = useAuth();
  const [form, setForm] = useState({ name: '', email: '', password: '', location: '' });
  const [touched, setTouched] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const errors = useMemo(() => validateForm(form), [form]);
  const isFormValid = Object.values(errors).every((message) => message === '');

  const updateField = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
    setError('');
  };

  const markTouched = (event) => {
    setTouched((current) => ({ ...current, [event.target.name]: true }));
  };

  const fieldClassName = (fieldName) => {
    const baseClass = 'mt-1 w-full rounded-lg border px-3 py-2.5 outline-none transition duration-200 focus:ring-2';

    if (!touched[fieldName] && !form[fieldName]) {
      return `${baseClass} border-slate-300 focus:border-med focus:ring-med/15`;
    }

    if (errors[fieldName]) {
      return `${baseClass} border-rose-400 bg-rose-50/40 focus:border-rose-500 focus:ring-rose-100`;
    }

    return `${baseClass} border-emerald-500 bg-emerald-50/30 focus:border-emerald-600 focus:ring-emerald-100`;
  };

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    setTouched({ name: true, email: true, password: true, location: true });

    if (!isFormValid) {
      setError('Please fix the highlighted fields before creating the account.');
      return;
    }

    setLoading(true);
    try {
      await register({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        location: form.location.trim(),
      });
      toast.success('Hospital registered.', { duration: 3000 });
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
            <input className={fieldClassName('name')} name="name" value={form.name} onBlur={markTouched} onChange={updateField} />
            {touched.name && errors.name && <p className="mt-1 text-sm text-rose-600">{errors.name}</p>}
          </label>
          <label className="block">
            <span className="text-sm font-medium text-slate-700">Email</span>
            <input className={fieldClassName('email')} name="email" type="email" value={form.email} onBlur={markTouched} onChange={updateField} />
            {touched.email && errors.email && <p className="mt-1 text-sm text-rose-600">{errors.email}</p>}
          </label>
          <label className="block">
            <span className="text-sm font-medium text-slate-700">Location</span>
            <input className={fieldClassName('location')} name="location" value={form.location} onBlur={markTouched} onChange={updateField} placeholder="Mumbai" />
            {touched.location && errors.location && <p className="mt-1 text-sm text-rose-600">{errors.location}</p>}
          </label>
          <label className="block sm:col-span-2">
            <span className="text-sm font-medium text-slate-700">Password</span>
            <input className={fieldClassName('password')} name="password" type="password" value={form.password} onBlur={markTouched} onChange={updateField} />
            {touched.password && errors.password && <p className="mt-1 text-sm text-rose-600">{errors.password}</p>}
          </label>
          {error && <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700 sm:col-span-2">{error}</p>}
          <button type="submit" disabled={loading || !isFormValid} className="inline-flex items-center justify-center gap-2 rounded-lg bg-med px-4 py-2.5 font-semibold text-white transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-60 sm:col-span-2">
            {loading && <Loader2 size={18} className="animate-spin" />}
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
