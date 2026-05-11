import { Building2, CheckCircle2, ClipboardPlus, RefreshCw } from 'lucide-react';

const steps = [
  {
    icon: Building2,
    title: 'Register Hospital',
    description: 'Create a verified hospital profile with location and secure login credentials.',
  },
  {
    icon: RefreshCw,
    title: 'Update Resources',
    description: 'Publish live availability for beds, oxygen, ventilators, and blood inventory.',
  },
  {
    icon: ClipboardPlus,
    title: 'Send Request',
    description: 'Raise an emergency request with resource type and quantity needed.',
  },
  {
    icon: CheckCircle2,
    title: 'Get Matched & Respond',
    description: 'MedLink finds a suitable provider and lets hospitals accept or reject quickly.',
  },
];

export default function HowItWorks() {
  return (
    <section className="bg-white py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center reveal">
          <p className="text-sm font-semibold uppercase tracking-wider text-med">How it works</p>
          <h2 className="mt-3 text-3xl font-semibold text-ink sm:text-4xl">From resource update to emergency response</h2>
        </div>
        <div className="relative mt-12 grid gap-5 lg:grid-cols-4">
          <div className="absolute left-0 right-0 top-11 hidden h-px bg-gradient-to-r from-transparent via-teal-200 to-transparent lg:block" />
          {steps.map(({ icon: Icon, title, description }, index) => (
            <article key={title} className="reveal relative rounded-lg border border-slate-200 bg-white p-6 shadow-panel">
              <div className="mb-5 flex items-center gap-4">
                <div className="grid h-12 w-12 place-items-center rounded-lg bg-med text-white">
                  <Icon size={22} />
                </div>
                <span className="text-sm font-bold text-teal-700">0{index + 1}</span>
              </div>
              <h3 className="text-lg font-semibold text-ink">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">{description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
