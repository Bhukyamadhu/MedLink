import { ArrowRight, Globe2, HeartHandshake } from 'lucide-react';
import { Link } from 'react-router-dom';
import Features from '../components/Features';
import Footer from '../components/Footer';
import Hero from '../components/Hero';
import HowItWorks from '../components/HowItWorks';
import Navbar from '../components/Navbar';

export default function Home() {
  return (
    <div className="min-h-screen bg-mist text-ink">
      <Navbar />
      <Hero />
      <Features />
      <HowItWorks />

      <section id="about" className="bg-mist py-20 sm:py-24">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:px-8">
          <div className="reveal rounded-lg bg-ink p-8 text-white shadow-2xl shadow-slate-900/20">
            <div className="grid h-12 w-12 place-items-center rounded-lg bg-white/10 text-teal-200">
              <Globe2 size={24} />
            </div>
            <h2 className="mt-6 text-3xl font-semibold">Healthcare response needs shared visibility.</h2>
            <p className="mt-4 leading-7 text-white/75">
              During emergencies, the closest available resource can make the difference between delay and treatment.
              MedLink gives hospitals a dependable way to coordinate beyond their own walls.
            </p>
          </div>

          <div className="reveal flex flex-col justify-center">
            <p className="text-sm font-semibold uppercase tracking-wider text-med">About MedLink</p>
            <h2 className="mt-3 text-3xl font-semibold text-ink sm:text-4xl">A practical bridge between hospitals in critical moments</h2>
            <p className="mt-5 leading-8 text-slate-600">
              Hospitals often operate with uneven resource pressure. One facility may run short of ICU capacity while
              another nearby has inventory that can help. MedLink turns that uncertainty into a coordinated workflow:
              resource updates, emergency requests, smart matches, and clear response tracking.
            </p>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-panel">
                <p className="text-2xl font-semibold text-med">Faster</p>
                <p className="mt-1 text-sm text-slate-600">Request discovery and provider matching.</p>
              </div>
              <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-panel">
                <p className="text-2xl font-semibold text-coral">Clearer</p>
                <p className="mt-1 text-sm text-slate-600">Visibility into status, ownership, and availability.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white py-16">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="reveal overflow-hidden rounded-lg bg-gradient-to-br from-teal-700 via-med to-sky-700 p-8 text-white shadow-2xl shadow-teal-950/20 sm:p-10">
            <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
              <div>
                <div className="mb-4 grid h-12 w-12 place-items-center rounded-lg bg-white/15">
                  <HeartHandshake size={24} />
                </div>
                <h2 className="text-3xl font-semibold">Join MedLink and improve emergency healthcare response</h2>
                <p className="mt-3 max-w-2xl text-white/80">
                  Bring your hospital into a smarter resource-sharing network built for urgent care coordination.
                </p>
              </div>
              <Link
                to="/register"
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-white px-6 py-3 font-semibold text-med shadow-lg transition hover:-translate-y-0.5 hover:bg-slate-50"
              >
                Register Now
                <ArrowRight size={18} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
