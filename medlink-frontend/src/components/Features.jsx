import { Activity, BarChart3, BellRing, GitPullRequestArrow, LockKeyhole, MapPinned } from 'lucide-react';

const features = [
  {
    icon: Activity,
    title: 'Real-time Resource Sharing',
    description: 'Keep ICU beds, oxygen, ventilators, and blood availability current across the network.',
  },
  {
    icon: BellRing,
    title: 'Emergency Request System',
    description: 'Create urgent requests in seconds and track every incoming or outgoing response.',
  },
  {
    icon: MapPinned,
    title: 'Smart Hospital Matching',
    description: 'Prioritize nearby hospitals first, then match with the best available provider.',
  },
  {
    icon: BarChart3,
    title: 'Live Dashboard & Reports',
    description: 'Monitor active requests, inventory totals, and response trends from one clean dashboard.',
  },
  {
    icon: LockKeyhole,
    title: 'Secure Authentication',
    description: 'Protect hospital accounts and private APIs with hashed passwords and bearer-token access.',
  },
  {
    icon: GitPullRequestArrow,
    title: 'Response Coordination',
    description: 'Accept, reject, and resolve resource requests with a clear operational workflow.',
  },
];

export default function Features() {
  return (
    <section id="features" className="bg-mist py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl reveal">
          <p className="text-sm font-semibold uppercase tracking-wider text-med">Features</p>
          <h2 className="mt-3 text-3xl font-semibold text-ink sm:text-4xl">Built for high-pressure hospital operations</h2>
          <p className="mt-4 text-slate-600">
            MedLink combines resource visibility, smart matching, and request management into a practical health-tech workflow.
          </p>
        </div>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {features.map(({ icon: Icon, title, description }) => (
            <article
              key={title}
              className="reveal rounded-lg border border-slate-200 bg-white p-6 shadow-panel transition duration-300 hover:-translate-y-1 hover:shadow-xl"
            >
              <div className="grid h-12 w-12 place-items-center rounded-lg bg-teal-50 text-med">
                <Icon size={23} />
              </div>
              <h3 className="mt-5 text-lg font-semibold text-ink">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">{description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
