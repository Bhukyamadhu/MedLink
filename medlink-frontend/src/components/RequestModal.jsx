import { AlertCircle, Send, X } from 'lucide-react';
import { resourceLabels } from '../utils/resources';

export default function RequestModal({ open, hospitals, form, autoMatch, sending, onClose, onConfirm }) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/45 px-4 backdrop-blur-sm">
      <section className="w-full max-w-lg rounded-lg border border-slate-200 bg-white p-6 shadow-panel">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-ink">Confirm request</h2>
            <p className="mt-1 text-sm text-slate-500">
              {autoMatch ? 'MedLink will choose the best available hospital.' : `This will send to ${hospitals.length} hospital${hospitals.length === 1 ? '' : 's'}.`}
            </p>
          </div>
          <button type="button" onClick={onClose} className="grid h-9 w-9 place-items-center rounded-lg text-slate-500 hover:bg-slate-100" aria-label="Close modal">
            <X size={18} />
          </button>
        </div>
        <div className="mt-5 rounded-lg bg-slate-50 p-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-ink">
            <AlertCircle size={17} className="text-med" />
            {form.quantity} {resourceLabels[form.resource_type]}
          </div>
          {!autoMatch && (
            <div className="mt-3 space-y-2">
              {hospitals.map((hospital) => (
                <div key={hospital.id} className="flex items-center justify-between rounded-lg bg-white px-3 py-2 text-sm">
                  <span className="font-medium text-slate-700">{hospital.name}</span>
                  <span className="text-slate-500">{hospital.location}</span>
                </div>
              ))}
            </div>
          )}
        </div>
        <div className="mt-6 flex justify-end gap-3">
          <button type="button" onClick={onClose} className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50">
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={sending}
            className="inline-flex items-center gap-2 rounded-lg bg-med px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Send size={17} />
            {sending ? 'Sending...' : 'Send request'}
          </button>
        </div>
      </section>
    </div>
  );
}
