import { Save } from 'lucide-react';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import Card from '../components/Card';
import Layout from '../components/Layout';
import api from '../services/api';
import { resourceLabels, resourceTypes } from '../utils/resources';

const initialResources = {
  icu_beds: 0,
  oxygen: 0,
  ventilators: 0,
  blood_units: 0,
};

export default function Resources() {
  const [form, setForm] = useState(initialResources);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let mounted = true;

    async function loadResources() {
      try {
        const response = await api.get('/resources/get.php');
        if (mounted) {
          setForm({ ...initialResources, ...response.data.resources });
        }
      } finally {
        if (mounted) setLoading(false);
      }
    }

    loadResources();
    return () => {
      mounted = false;
    };
  }, []);

  const updateField = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: Math.max(0, Number(value)) }));
  };

  const submit = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      const response = await api.post('/resources/update.php', form);
      setForm(response.data.resources);
      toast.success('Resources updated.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Layout title="Resource Management" subtitle="Keep current availability accurate for emergency matching">
      {loading ? (
        <div className="rounded-lg bg-white p-8 text-slate-500 shadow-panel">Loading resources...</div>
      ) : (
        <div className="grid gap-6 xl:grid-cols-[1fr_0.8fr]">
          <section className="rounded-lg border border-slate-200 bg-white p-6 shadow-panel">
            <h2 className="text-lg font-semibold text-ink">Update availability</h2>
            <form className="mt-6 grid gap-4 sm:grid-cols-2" onSubmit={submit}>
              {resourceTypes.map((type) => (
                <label key={type} className="block">
                  <span className="text-sm font-medium text-slate-700">{resourceLabels[type]}</span>
                  <input
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5 outline-none focus:border-med focus:ring-2 focus:ring-med/15"
                    name={type}
                    type="number"
                    min="0"
                    value={form[type] ?? 0}
                    onChange={updateField}
                  />
                </label>
              ))}
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-med px-4 py-2.5 font-semibold text-white transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-60 sm:col-span-2"
              >
                <Save size={18} />
                {saving ? 'Saving...' : 'Save resources'}
              </button>
            </form>
          </section>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-1">
            {resourceTypes.map((type) => (
              <Card key={type} title={resourceLabels[type]} value={form[type] || 0}>
                <p className="text-sm text-slate-500">Available for automatic matching.</p>
              </Card>
            ))}
          </div>
        </div>
      )}
    </Layout>
  );
}
