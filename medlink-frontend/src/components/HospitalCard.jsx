import { Bed, CheckCircle2, MapPin, Wind } from 'lucide-react';
import { resourceLabels, resourceTypes } from '../utils/resources';

export default function HospitalCard({ hospital, resourceType, selected, onToggle }) {
  const available = Number(hospital[resourceType] || 0);

  return (
    <button
      type="button"
      onClick={() => onToggle(hospital.id)}
      className={`group w-full rounded-lg border bg-white p-4 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-med/50 hover:shadow-panel ${
        selected ? 'border-med ring-2 ring-med/15' : 'border-slate-200'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-semibold text-ink">{hospital.name}</p>
          <p className="mt-1 flex items-center gap-1 text-sm text-slate-500">
            <MapPin size={14} className="text-coral" />
            {hospital.location}
          </p>
        </div>
        <span className={`grid h-6 w-6 place-items-center rounded-md border transition ${
          selected ? 'border-med bg-med text-white' : 'border-slate-300 text-transparent group-hover:text-slate-400'
        }`}>
          <CheckCircle2 size={16} />
        </span>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-2">
        <div className="rounded-lg bg-teal-50 px-3 py-2 text-sm">
          <p className="font-semibold text-teal-800">{available}</p>
          <p className="text-xs text-teal-700">{resourceLabels[resourceType]}</p>
        </div>
        <div className="rounded-lg bg-sky-50 px-3 py-2 text-sm">
          <p className="font-semibold text-sky-800">{hospital.distance_km || 4} km</p>
          <p className="text-xs text-sky-700">Mock distance</p>
        </div>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {resourceTypes.map((type) => (
          <span key={type} className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-xs text-slate-600">
            {type === 'oxygen' ? <Wind size={12} /> : <Bed size={12} />}
            {resourceLabels[type]}: {hospital[type] || 0}
          </span>
        ))}
      </div>
    </button>
  );
}
