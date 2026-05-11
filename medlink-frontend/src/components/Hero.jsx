import { ArrowRight, HeartPulse, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Hero() {
  return (
    <section id="home" className="relative isolate min-h-[calc(100vh-64px)] overflow-hidden">
      <div
        className="absolute inset-0 -z-20 bg-cover bg-center"
        style={{
          backgroundImage:
            "url('https://images.unsplash.com/photo-1586773860418-d37222d8fce3?auto=format&fit=crop&w=2200&q=80')",
        }}
      />
      <div className="absolute inset-0 -z-10 bg-gradient-to-br from-white via-white/88 to-teal-950/50" />
      <div className="absolute inset-x-0 bottom-0 -z-10 h-44 bg-gradient-to-t from-mist to-transparent" />

      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-20 sm:px-6 lg:grid-cols-[1fr_420px] lg:px-8 lg:py-28">
        <div className="animate-fade-in max-w-3xl">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-teal-200 bg-white/75 px-4 py-2 text-sm font-semibold text-med shadow-sm backdrop-blur">
            <HeartPulse size={16} />
            Coordinated emergency healthcare response
          </div>
          <h1 className="max-w-4xl text-5xl font-semibold leading-tight text-ink sm:text-6xl lg:text-7xl">
            Connecting Hospitals. Saving Lives.
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-700 sm:text-xl">
            MedLink helps hospitals share critical resources, raise emergency requests, and find nearby providers with available ICU beds, oxygen, ventilators, and blood units.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              to="/register"
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-med px-6 py-3 text-base font-semibold text-white shadow-xl shadow-teal-900/20 transition hover:-translate-y-0.5 hover:bg-teal-800"
            >
              Get Started
              <ArrowRight size={18} />
            </Link>
            <a
              href="#features"
              className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white/80 px-6 py-3 text-base font-semibold text-ink shadow-sm backdrop-blur transition hover:-translate-y-0.5 hover:bg-white"
            >
              View Features
            </a>
          </div>
        </div>

        <div className="animate-fade-in-up rounded-lg border border-white/70 bg-white/75 p-5 shadow-2xl shadow-teal-950/15 backdrop-blur-xl">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold text-slate-500">Network Status</p>
              <p className="mt-1 text-2xl font-semibold text-ink">Emergency-ready</p>
            </div>
            <div className="grid h-12 w-12 place-items-center rounded-lg bg-emerald-100 text-emerald-700">
              <ShieldCheck size={24} />
            </div>
          </div>
          <div className="mt-6 grid grid-cols-2 gap-3">
            {[
              ['ICU beds', '124'],
              ['Oxygen', '860'],
              ['Ventilators', '57'],
              ['Blood units', '410'],
            ].map(([label, value]) => (
              <div key={label} className="rounded-lg bg-white/85 p-4 shadow-sm">
                <p className="text-2xl font-semibold text-ink">{value}</p>
                <p className="mt-1 text-sm text-slate-500">{label}</p>
              </div>
            ))}
          </div>
          <div className="mt-4 rounded-lg bg-ink p-4 text-white">
            <p className="text-sm text-white/70">Latest match</p>
            <p className="mt-1 font-semibold">City Care matched with Metro General for 8 ICU beds</p>
          </div>
        </div>
      </div>
    </section>
  );
}
