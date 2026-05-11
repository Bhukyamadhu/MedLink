const styles = {
  pending: 'bg-amber-100 text-amber-700',
  accepted: 'bg-emerald-100 text-emerald-700',
  in_use: 'bg-sky-100 text-sky-700',
  completed: 'bg-green-100 text-green-700',
  rejected: 'bg-rose-100 text-rose-700',
};

export default function StatusBadge({ status }) {
  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${styles[status] || 'bg-slate-100 text-slate-600'}`}>
      {String(status || '').replace('_', ' ')}
    </span>
  );
}
