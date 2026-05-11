import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect, useState } from 'react';

export default function Carousel({ items, interval = 4000 }) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  const goTo = (index) => {
    setActive((index + items.length) % items.length);
  };

  useEffect(() => {
    if (paused || items.length < 2) return undefined;
    const timer = window.setInterval(() => {
      setActive((current) => (current + 1) % items.length);
    }, interval);
    return () => window.clearInterval(timer);
  }, [interval, items.length, paused]);

  if (!items.length) return null;

  return (
    <section
      className="rounded-lg border border-slate-200 bg-white p-5 shadow-panel transition dark:border-slate-700 dark:bg-slate-900"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <h2 className="mb-4 text-2xl font-bold text-slate-950 dark:text-white">Global Resource Insights &amp; News Slideshow</h2>
      <div className="relative overflow-hidden rounded-lg">
        <div
          className="flex transition-transform duration-700 ease-out"
          style={{ transform: `translateX(-${active * 100}%)` }}
        >
          {items.map((item) => (
            <article key={item.title} className="relative h-72 min-w-full overflow-hidden bg-slate-900 sm:h-80">
              <img src={item.image} alt="" className="absolute inset-0 h-full w-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-r from-slate-950/80 via-slate-950/35 to-transparent" />
              <div className="relative flex h-full max-w-3xl flex-col justify-end p-6 sm:p-8">
                <p className="mb-2 text-sm font-semibold uppercase tracking-wide text-teal-100">{item.category || 'Resource intelligence'}</p>
                <h3 className="max-w-2xl text-2xl font-bold leading-tight text-white sm:text-4xl">{item.title}</h3>
                {item.text && <p className="mt-3 max-w-2xl text-base leading-7 text-slate-100 sm:text-lg">{item.text}</p>}
              </div>
            </article>
          ))}
        </div>
        <button
          type="button"
          onClick={() => goTo(active - 1)}
          className="absolute left-3 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full border border-white/40 bg-white/90 text-slate-800 shadow-md transition hover:bg-white"
          aria-label="Previous slide"
        >
          <ChevronLeft size={24} />
        </button>
        <button
          type="button"
          onClick={() => goTo(active + 1)}
          className="absolute right-3 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full border border-white/40 bg-white/90 text-slate-800 shadow-md transition hover:bg-white"
          aria-label="Next slide"
        >
          <ChevronRight size={24} />
        </button>
      </div>
      <div className="mt-4 flex items-center justify-center gap-2">
        {items.map((item, index) => (
          <button
            key={item.title}
            type="button"
            onClick={() => goTo(index)}
            className={`h-2.5 rounded-full transition-all ${index === active ? 'w-9 bg-med' : 'w-2.5 bg-slate-300 hover:bg-slate-400'}`}
            aria-label={`Go to slide ${index + 1}`}
          />
        ))}
      </div>
    </section>
  );
}
