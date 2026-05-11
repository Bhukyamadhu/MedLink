import { Area, AreaChart, ResponsiveContainer } from 'recharts';

const defaultTrend = [
  { value: 2 },
  { value: 3 },
  { value: 3 },
  { value: 6 },
  { value: 4 },
  { value: 7 },
  { value: 6 },
  { value: 10 },
];

const colorClasses = {
  teal: {
    icon: 'bg-teal-50 text-teal-700 ring-teal-100',
    stroke: '#209fa4',
    fill: '#1fbcbc',
  },
  cyan: {
    icon: 'bg-cyan-50 text-cyan-700 ring-cyan-100',
    stroke: '#0891b2',
    fill: '#06b6d4',
  },
  slate: {
    icon: 'bg-slate-100 text-slate-700 ring-slate-200',
    stroke: '#64748b',
    fill: '#94a3b8',
  },
  coral: {
    icon: 'bg-red-50 text-red-600 ring-red-100',
    stroke: '#ef6262',
    fill: '#ef6262',
  },
};

export default function MetricCard({
  title,
  value,
  icon: Icon,
  trend,
  color = 'teal',
}) {
  const palette = colorClasses[color] || colorClasses.teal;
  const trendData = Array.isArray(trend) ? trend : defaultTrend;
  const showTrend = Boolean(trend);
  const gradientId = `metric-${title.replace(/[^a-z0-9]/gi, '-').toLowerCase()}`;

  return (
    <section className="flex min-h-36 flex-col justify-between rounded-lg border border-slate-200 bg-white p-5 shadow-panel transition duration-200 hover:-translate-y-0.5 hover:shadow-lg">
      <div className="flex items-start justify-between gap-3">
        <p className="max-w-36 text-sm font-semibold uppercase tracking-wide text-slate-500">
          {title}
        </p>
        {Icon && (
          <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-lg ring-1 ${palette.icon}`}>
            <Icon size={20} strokeWidth={2} />
          </span>
        )}
      </div>

      <div className="mt-4 flex min-h-14 items-end justify-between gap-4">
        <p className="text-3xl font-bold leading-none tracking-tight text-slate-950 sm:text-4xl">
          {value}
        </p>
        {showTrend && (
          <div className="h-14 min-w-24 flex-1">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData}>
                <defs>
                  <linearGradient id={gradientId} x1="0" x2="0" y1="0" y2="1">
                    <stop offset="10%" stopColor={palette.fill} stopOpacity={0.4} />
                    <stop offset="95%" stopColor={palette.fill} stopOpacity={0.04} />
                  </linearGradient>
                </defs>
                <Area
                  type="monotone"
                  dataKey="value"
                  stroke={palette.stroke}
                  strokeWidth={3}
                  fill={`url(#${gradientId})`}
                  dot={false}
                  isAnimationActive
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </section>
  );
}
