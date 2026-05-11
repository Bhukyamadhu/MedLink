import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';

const chartColors = {
  accepted: '#16b8b8',
  pending: '#94a3b8',
  rejected: '#ef6262',
};

const labels = {
  accepted: 'Accepted',
  pending: 'Pending',
  rejected: 'Rejected',
};

function TooltipContent({ active, payload }) {
  if (!active || !payload?.length) return null;
  const item = payload[0];

  return (
    <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm shadow-lg">
      <p className="font-semibold text-slate-900">{item.name}</p>
      <p className="text-slate-600">{item.value} requests</p>
    </div>
  );
}

export default function RequestStatusDonut({ stats }) {
  const accepted = Number(stats?.accepted_requests || 0);
  const pending = Number(stats?.pending_requests || 0);
  const rejected = Number(stats?.rejected_requests || 0);
  const total = Number(stats?.total_requests || accepted + pending + rejected);
  const chartData = [
    { key: 'accepted', name: labels.accepted, value: accepted },
    { key: 'pending', name: labels.pending, value: pending },
    { key: 'rejected', name: labels.rejected, value: rejected },
  ];
  const hasData = chartData.some((item) => item.value > 0);
  const displayData = hasData ? chartData : [{ key: 'empty', name: 'No requests', value: 1 }];

  return (
    <div className="grid h-full min-h-64 gap-4 sm:grid-cols-[minmax(0,1fr)_160px] sm:items-center">
      <div className="relative h-64 min-w-0">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={displayData}
              dataKey="value"
              nameKey="name"
              innerRadius="64%"
              outerRadius="86%"
              paddingAngle={hasData ? 2 : 0}
              cornerRadius={8}
              startAngle={90}
              endAngle={-270}
              isAnimationActive
            >
              {displayData.map((entry) => (
                <Cell key={entry.key} fill={hasData ? chartColors[entry.key] : '#e2e8f0'} />
              ))}
            </Pie>
            {hasData && <Tooltip content={<TooltipContent />} />}
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 grid place-items-center">
          <div className="text-center">
            <p className="text-sm font-semibold uppercase tracking-wide text-slate-500">Total</p>
            <p className="text-3xl font-bold leading-none text-slate-950">{total}</p>
          </div>
        </div>
      </div>

      <div className="space-y-3">
        {chartData.map((item) => (
          <div key={item.key} className="flex items-center justify-between gap-3 rounded-lg bg-slate-50 px-3 py-2">
            <span className="inline-flex items-center gap-2 text-sm font-medium text-slate-700">
              <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: chartColors[item.key] }} />
              {item.name}
            </span>
            <span className="text-sm font-bold text-slate-950">{item.value}</span>
          </div>
        ))}
        {!hasData && (
          <p className="rounded-lg border border-dashed border-slate-300 px-3 py-2 text-sm text-slate-500">
            Request status data will appear after requests are created.
          </p>
        )}
      </div>
    </div>
  );
}
