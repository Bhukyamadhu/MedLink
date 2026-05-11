export default function MessageBubble({ message, mine }) {
  return (
    <div className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
      <div className={`max-w-[82%] rounded-lg px-3 py-2 text-sm shadow-sm ${mine ? 'bg-med text-white' : 'bg-white text-slate-700 dark:bg-slate-800 dark:text-slate-100'}`}>
        <p className="whitespace-pre-wrap leading-6">{message.message}</p>
        <p className={`mt-1 text-[11px] ${mine ? 'text-teal-50' : 'text-slate-400'}`}>{message.created_at}</p>
      </div>
    </div>
  );
}
