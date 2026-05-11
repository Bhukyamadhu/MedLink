export default function Card({ title, value, icon: Icon, accent = 'bg-med/10 text-med', children }) {
  return (
    <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-panel">
      <div className="flex items-start justify-between gap-4">
        <div>
          {title && <p className="text-sm font-medium text-slate-500">{title}</p>}
          {value !== undefined && <p className="mt-2 text-3xl font-semibold text-ink">{value}</p>}
        </div>
        {Icon && (
          <div className={`grid h-11 w-11 place-items-center rounded-lg ${accent}`}>
            <Icon size={22} />
          </div>
        )}
      </div>
      {children && <div className="mt-4">{children}</div>}
    </section>
  );
}
