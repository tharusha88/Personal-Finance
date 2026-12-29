import { ArrowDown, ArrowUp } from 'lucide-react';

function Sparkline({ values }) {
  const max = Math.max(...values);
  const min = Math.min(...values, 0);
  if (max === min) return null;
  const points = values.map((value, i) => [2 + (i / (values.length - 1)) * 76, 26 - ((value - min) / (max - min)) * 22]);
  const [x, y] = points.at(-1);
  return (
    <svg viewBox="0 0 84 30" className="h-6 w-16 shrink-0 text-muted/60" aria-hidden="true">
      <polyline points={points.map(p => p.join(',')).join(' ')} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round" />
      <circle cx={x} cy={y} r="2.5" className="fill-leaf" />
    </svg>
  );
}

// Compares with last month. "lessIsBetter" flips which direction counts as good.
function Change({ now, before, lessIsBetter }) {
  if (!(before > 0)) return <span className="text-muted">No last month to compare</span>;
  const percent = ((now - before) / before) * 100;
  if (Math.abs(percent) < 0.5) return <span className="text-muted">Same as last month</span>;
  const isGood = lessIsBetter ? percent < 0 : percent > 0;
  const Icon = percent > 0 ? ArrowUp : ArrowDown;
  return (
    <span className="whitespace-nowrap text-muted">
      <span className={`mr-1 inline-flex items-center gap-0.5 font-medium ${isGood ? 'text-leaf' : 'text-danger'}`}>
        <Icon size={12} strokeWidth={2.25} aria-label={percent > 0 ? 'Up' : 'Down'} />{Math.abs(percent).toFixed(0)}%
      </span>
      vs last month
    </span>
  );
}

export function StatGrid({ stats }) {
  return (
    <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-line bg-line shadow-panel xl:grid-cols-4">
      {stats.map(({ label, value, trend, compare, note }) => (
        <div key={label} className="flex min-w-0 flex-col bg-white p-4 sm:p-5">
          <dt className="text-[13px] text-muted">{label}</dt>
          <dd className="mt-1.5 flex flex-1 flex-col justify-between gap-3">
            <span className="min-w-0 text-lg font-medium leading-tight tracking-[-0.025em] sm:text-[1.625rem]">{value}</span>
            <span className="flex min-h-7 items-end justify-between gap-2 text-xs">
              {compare ? <Change {...compare} /> : <span className="text-muted">{note}</span>}
              {trend && <span className="hidden sm:block"><Sparkline values={trend} /></span>}
            </span>
          </dd>
        </div>
      ))}
    </dl>
  );
}
