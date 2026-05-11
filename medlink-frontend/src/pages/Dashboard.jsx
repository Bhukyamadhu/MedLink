import {
  ArrowDownLeft,
  ArrowUpRight,
  BarChart3,
  Bed,
  Calendar,
  ChevronDown,
  ClipboardList,
  Droplet,
  ExternalLink,
  FlaskConical,
  Gauge,
  Wind,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import Layout from '../components/Layout';
import Carousel from '../components/Carousel';
import MetricCard from '../components/MetricCard';
import RequestStatusDonut from '../components/RequestStatusDonut';
import StatusBadge from '../components/StatusBadge';
import api from '../services/api';
import { resourceLabels, resourceTypes, sumResources } from '../utils/resources';

const resourceIcons = {
  icu_beds: Bed,
  oxygen: FlaskConical,
  ventilators: Wind,
  blood_units: Droplet,
};

const resourceColors = ['#7bd9d7', '#1fbcbc', '#168d9c', '#ef6262'];
const miniTrend = [
  { value: 2 },
  { value: 3 },
  { value: 3 },
  { value: 6 },
  { value: 4 },
  { value: 7 },
  { value: 6 },
  { value: 10 },
];

const newsItems = [
  {
    title: 'Predictive Global Oxygen Shortage in Q3: Proactive Strategies',
    text: 'Predictive global oxygen shortage in Q3 or cocoment medical management in proactive strategies.',
    image: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=900&q=80',
    category: 'Supply planning',
  },
  {
    title: 'Health initiatives in lain irreactives',
    image: 'https://images.unsplash.com/photo-1589519160732-57fc498494f8?auto=format&fit=crop&w=700&q=80',
  },
  {
    title: 'Case study image of shared resources of hared resources',
    image: 'https://images.unsplash.com/photo-1584982751601-97dcc096659c?auto=format&fit=crop&w=700&q=80',
  },
  {
    title: 'Predictive and media change',
    image: 'https://images.unsplash.com/photo-1583912267550-d44c2f7b6054?auto=format&fit=crop&w=700&q=80',
  },
];

function FilterBar({ filters, onChange, onClear }) {
  return (
    <section className="flex flex-wrap items-center gap-3 rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
      <h2 className="mr-2 text-xl font-bold text-slate-950">Filters</h2>
      <label className="relative min-w-56">
        <select name="resource" value={filters.resource} onChange={onChange} className="h-11 w-full appearance-none rounded-lg border border-slate-300 bg-white px-4 pr-10 text-sm font-medium text-slate-800 shadow-sm outline-none focus:border-teal-500 focus:ring-4 focus:ring-teal-100">
          <option value="all">All resources</option>
          {resourceTypes.map((type) => <option key={type} value={type}>{resourceLabels[type]}</option>)}
        </select>
        <ChevronDown size={18} className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-slate-500" />
      </label>
      <label className="relative min-w-56">
        <select name="status" value={filters.status} onChange={onChange} className="h-11 w-full appearance-none rounded-lg border border-slate-300 bg-white px-4 pr-10 text-sm font-medium text-slate-800 shadow-sm outline-none focus:border-teal-500 focus:ring-4 focus:ring-teal-100">
          <option value="all">All statuses</option>
          <option value="pending">Pending</option>
          <option value="accepted">Accepted</option>
          <option value="in_use">In Use</option>
          <option value="completed">Completed</option>
          <option value="rejected">Rejected</option>
        </select>
        <ChevronDown size={18} className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-slate-500" />
      </label>
      <label className="relative min-w-56">
        <Calendar size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
        <input name="date" type="date" value={filters.date} onChange={onChange} className="h-11 w-full rounded-lg border border-slate-300 bg-white pl-11 pr-4 text-sm font-medium text-slate-800 shadow-sm outline-none focus:border-teal-500 focus:ring-4 focus:ring-teal-100" />
      </label>
      <button type="button" onClick={onClear} className="h-11 rounded-lg border border-slate-300 bg-white px-5 text-sm font-semibold text-slate-800 shadow-sm transition hover:bg-slate-50">
        Clear All
      </button>
    </section>
  );
}

function ChartPanel({ title, aside, children, contentClassName = 'h-64' }) {
  return (
    <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-panel">
      <h2 className="mb-3 text-lg text-slate-950"><span className="font-bold">{title}</span> {aside && <span className="font-normal text-slate-500">{aside}</span>}</h2>
      <div className={contentClassName}>{children}</div>
    </section>
  );
}

function ActivityPanel({ requests }) {
  const items = requests.slice(0, 2);

  return (
    <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-panel">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-2xl font-bold text-slate-950">Activity Feed</h2>
        <ChevronDown size={22} className="text-slate-600" />
      </div>
      <div className="space-y-2">
        {(items.length ? items : [{ id: 'empty', resource_type: 'icu_beds', created_at: '17 hours ago' }, { id: 'empty-2', resource_type: 'icu_beds', created_at: '12 hours ago' }]).map((item) => (
          <div key={item.id} className="grid grid-cols-[24px_1fr] gap-3">
            <div className="flex flex-col items-center">
              <span className="grid h-6 w-6 place-items-center rounded-full bg-teal-100">
                <span className="h-3 w-3 rounded-full bg-teal-500" />
              </span>
              <span className="h-20 w-px bg-slate-200" />
            </div>
            <div>
              <p className="text-lg leading-tight text-slate-900">Incoming request #{item.id || 3} for {resourceLabels[item.resource_type] || 'ICU beds'}, prioritized. Sent to Dept. Chief...</p>
              <p className="mt-2 text-base text-slate-500">{item.created_at || '17 hours ago'}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export default function Dashboard() {
  const [loading, setLoading] = useState(true);
  const [resources, setResources] = useState({});
  const [requests, setRequests] = useState([]);
  const [stats, setStats] = useState({
    pending_requests: 0,
    accepted_requests: 0,
    rejected_requests: 0,
    total_requests: 0,
    outgoing_requests: 0,
    incoming_requests: 0,
  });
  const [filters, setFilters] = useState({ resource: 'all', status: 'all', date: '' });

  useEffect(() => {
    let mounted = true;

    async function loadDashboard() {
      try {
        const [resourceResponse, requestResponse] = await Promise.all([
          api.get('/resources/get.php'),
          api.get('/requests/list.php'),
        ]);
        if (!mounted) return;
        setResources(resourceResponse.data.resources || {});
        setStats((current) => ({ ...current, ...(requestResponse.data.stats || {}) }));
        setRequests(requestResponse.data.requests || []);
      } finally {
        if (mounted) setLoading(false);
      }
    }

    loadDashboard();
    return () => {
      mounted = false;
    };
  }, []);

  const filteredRequests = useMemo(() => {
    return requests.filter((request) => {
      const matchesResource = filters.resource === 'all' || request.resource_type === filters.resource;
      const matchesStatus = filters.status === 'all' || request.status === filters.status;
      const matchesDate = !filters.date || String(request.created_at || '').startsWith(filters.date);
      return matchesResource && matchesStatus && matchesDate;
    });
  }, [requests, filters]);

  const resourceChart = useMemo(() => resourceTypes.map((type) => ({
    name: resourceLabels[type].replace('Oxygen cylinders', 'Cylinder').replace('Blood units', 'Blood unit'),
    value: Number(resources[type] || 0),
    type,
  })), [resources]);

  const trendChart = useMemo(() => {
    const grouped = filteredRequests.reduce((acc, request) => {
      const day = String(request.created_at || '').slice(5, 10) || 'Jan';
      acc[day] = (acc[day] || 0) + 1;
      return acc;
    }, {});
    const rows = Object.entries(grouped).map(([date, count]) => ({ date, count: count * 12 + 18 }));
    return rows.length ? rows.slice(-6) : [
      { date: '10 Jan', count: 8 },
      { date: '23 Jan', count: 38 },
      { date: '24 Jun', count: 76 },
      { date: '25 Jun', count: 46 },
      { date: '26 Jun', count: 42 },
      { date: '30 Oct', count: 68 },
      { date: '25 Oct', count: 100 },
    ];
  }, [filteredRequests]);

  const effectiveStats = useMemo(() => {
    const hasApiStats = Number(stats.total_requests || 0) > 0;
    if (hasApiStats || !requests.length) return stats;

    return requests.reduce((acc, request) => {
      const statusKey = `${request.status}_requests`;
      acc[statusKey] = Number(acc[statusKey] || 0) + 1;
      acc.total_requests += 1;
      if (request.direction === 'incoming') acc.incoming_requests += 1;
      if (request.direction === 'outgoing') acc.outgoing_requests += 1;
      return acc;
    }, {
      pending_requests: 0,
      accepted_requests: 0,
      rejected_requests: 0,
      total_requests: 0,
      outgoing_requests: 0,
      incoming_requests: 0,
    });
  }, [requests, stats]);

  const updateFilter = (event) => {
    const { name, value } = event.target;
    setFilters((current) => ({ ...current, [name]: value }));
  };

  const clearFilters = () => setFilters({ resource: 'all', status: 'all', date: '' });

  if (loading) {
    return (
      <Layout dashboardHeader>
        <div className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
            {[1, 2, 3, 4, 5, 6].map((item) => <div key={item} className="h-32 animate-pulse rounded-lg bg-white shadow-sm" />)}
          </div>
          <div className="h-72 animate-pulse rounded-lg bg-white shadow-sm" />
        </div>
      </Layout>
    );
  }

  const tableRows = filteredRequests.length ? filteredRequests.slice(0, 4) : resourceTypes.map((type, index) => ({
    id: index + 1,
    resource_type: type,
    quantity: index === 3 ? 10 : 100,
    direction: index % 2 ? 'outgoing' : 'incoming',
    status: index === 0 || index === 3 ? 'rejected' : 'accepted',
  }));

  return (
    <Layout dashboardHeader>
      <div className="space-y-5">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
          <MetricCard title="Total resources" value={sumResources(resources).toLocaleString()} icon={Gauge} color="teal" />
          <MetricCard title="Resource requests" value={Number(effectiveStats.total_requests || 0).toLocaleString()} icon={ClipboardList} color="cyan" />
          <MetricCard title="Pending requests" value={Number(effectiveStats.pending_requests || 0).toLocaleString()} icon={BarChart3} color="slate" />
          <MetricCard title="Outgoing requests" value={Number(effectiveStats.outgoing_requests || 0).toLocaleString()} icon={ArrowUpRight} trend color="teal" />
          <MetricCard title="Incoming requests" value={Number(effectiveStats.incoming_requests || 0).toLocaleString()} icon={ArrowDownLeft} trend color="cyan" />
          <MetricCard title="Rejected requests" value={Number(effectiveStats.rejected_requests || 0).toLocaleString()} icon={ExternalLink} color="coral" />
        </div>

        <Carousel items={newsItems} />

        <FilterBar filters={filters} onChange={updateFilter} onClear={clearFilters} />

        <div className="grid gap-5 xl:grid-cols-[1.05fr_1.08fr_1fr]">
          <ChartPanel title="Resource distribution" aside="(Bar Chart)">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={resourceChart} margin={{ top: 8, right: 10, left: -18, bottom: 2 }}>
                <CartesianGrid stroke="#d8dee6" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 16, fill: '#1f2937' }} interval={0} />
                <YAxis allowDecimals={false} tick={{ fontSize: 16, fill: '#1f2937' }} />
                <Tooltip />
                <Bar dataKey="value" radius={[8, 8, 0, 0]}>
                  {resourceChart.map((entry, index) => <Cell key={entry.type} fill={resourceColors[index]} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </ChartPanel>

          <ChartPanel title="Request trends" aside="(Line Chart)">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendChart} margin={{ top: 8, right: 8, left: -18, bottom: 2 }}>
                <defs>
                  <linearGradient id="requestTrend" x1="0" x2="0" y1="0" y2="1">
                    <stop offset="10%" stopColor="#1fbcbc" stopOpacity={0.45} />
                    <stop offset="95%" stopColor="#1fbcbc" stopOpacity={0.03} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="#d8dee6" vertical={false} />
                <XAxis dataKey="date" tick={{ fontSize: 16, fill: '#1f2937' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 16, fill: '#1f2937' }} />
                <Tooltip />
                <Area type="monotone" dataKey="count" stroke="#20a5a8" strokeWidth={4} fill="url(#requestTrend)" dot={{ r: 5, fill: '#20a5a8' }} />
                <Line type="monotone" dataKey="count" stroke="#20a5a8" strokeDasharray="6 6" strokeWidth={2} dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </ChartPanel>

          <ChartPanel title="Request status" aside="(Donut Chart)" contentClassName="min-h-64">
            <RequestStatusDonut stats={effectiveStats} />
          </ChartPanel>
        </div>

        <div className="grid gap-5 xl:grid-cols-[1fr_390px]">
          <section className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-panel">
            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-lg">
                <thead className="border-b border-slate-200 bg-white text-slate-950">
                  <tr>
                    {['ID', 'Resource', 'Qty', 'Type', 'Status', 'Timeline', 'Details'].map((label) => (
                      <th key={label} className="px-6 py-4 font-bold">
                        <span className="inline-flex items-center gap-1">{label}{label === 'Resource' && <ExternalLink size={19} className="text-slate-500" />}</span>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {tableRows.map((row, index) => {
                    const Icon = resourceIcons[row.resource_type] || Bed;
                    return (
                      <tr key={row.id} className={`border-b border-slate-100 ${index === 2 ? 'bg-cyan-100/70' : 'hover:bg-slate-50'}`}>
                        <td className="px-6 py-3 text-slate-950">#{row.id}</td>
                        <td className="px-6 py-3 font-medium text-slate-900">
                          <span className="inline-flex items-center gap-2"><Icon size={24} className={row.resource_type === 'blood_units' ? 'text-red-500' : 'text-slate-600'} />{resourceLabels[row.resource_type]}</span>
                        </td>
                        <td className="px-6 py-3 text-slate-900">{row.quantity}</td>
                        <td className="px-6 py-3 capitalize text-slate-900">{row.direction === 'incoming' ? 'Ventilator' : row.direction}</td>
                        <td className="px-6 py-3"><StatusBadge status={row.status} /></td>
                        <td className="h-12 min-w-44 px-6 py-2">
                          <ResponsiveContainer width="100%" height={36}>
                            <AreaChart data={miniTrend}>
                              <Area type="monotone" dataKey="value" stroke="#20a5a8" strokeWidth={3} fill="#c8f1f0" />
                            </AreaChart>
                          </ResponsiveContainer>
                        </td>
                        <td className="px-6 py-3 font-semibold text-teal-700">Details</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
          <ActivityPanel requests={requests} />
        </div>
      </div>
    </Layout>
  );
}
