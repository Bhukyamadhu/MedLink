import { Activity } from 'lucide-react';
import { resourceLabels } from '../utils/resources';

export default function ActivityFeed({ requests = [] }) {
  const items = requests.slice(0, 8).map((request) => {
    const peer = request.direction === 'incoming' ? request.from_hospital_name : request.to_hospital_name;
    const action = request.direction === 'incoming' ? 'Request received from' : 'Request sent to';

    return {
      id: request.id,
      title: `${action} ${peer}`,
      detail: `${request.quantity} ${resourceLabels[request.resource_type]} is ${request.status}`,
      createdAt: request.created_at,
    };
  });

  return (
    <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-panel">
      <div className="mb-4 flex items-center gap-2">
        <div className="grid h-9 w-9 place-items-center rounded-lg bg-med/10 text-med">
          <Activity size={18} />
        </div>
        <h2 className="font-semibold text-ink">Activity feed</h2>
      </div>
      <div className="space-y-3">
        {items.length === 0 ? (
          <p className="text-sm text-slate-500">No recent activity yet.</p>
        ) : (
          items.map((item) => (
            <div key={item.id} className="border-l-2 border-med/30 pl-3">
              <p className="text-sm font-semibold text-ink">{item.title}</p>
              <p className="text-sm text-slate-500">{item.detail}</p>
              <p className="mt-1 text-xs text-slate-400">{item.createdAt}</p>
            </div>
          ))
        )}
      </div>
    </section>
  );
}
