import { useState } from 'react';
import { Check, Pencil, X } from 'lucide-react';
import { lkr } from '../lib/format';
import { IconButton } from './ui';

export function GoalMeter({ title, amount, goal, onSave, isLimit = false }) {
  const [draft, setDraft] = useState(null);
  const percent = goal > 0 ? (amount / goal) * 100 : 0;
  const left = goal - amount;
  const isOver = isLimit && left < 0;
  const isClose = isLimit && !isOver && percent >= 80;

  const save = (e) => {
    e.preventDefault();
    const next = Number(draft);
    if (next > 0) onSave(next);
    setDraft(null);
  };

  let status = isLimit ? `${lkr(left)} left to spend` : `${lkr(left)} to go`;
  if (isOver) status = `${lkr(-left)} over the limit`;
  else if (left <= 0) status = isLimit ? 'Limit reached' : 'Target reached';

  return (
    <div>
      <div className="flex min-h-10 items-center justify-between gap-2">
        <h3 className="text-[13px] text-muted">{title}</h3>
        {draft === null && <IconButton label={`Change ${title.toLowerCase()}`} icon={Pencil} onClick={() => setDraft(String(goal))} />}
      </div>
      {draft === null ? (
        <p className="text-sm text-muted"><span className="figure text-xl font-medium tracking-[-0.025em] text-ink">{lkr(amount)}</span> of {lkr(goal)}</p>
      ) : (
        <form onSubmit={save} className="flex items-center gap-1">
          <input
            type="number" min="1" autoFocus value={draft} onChange={(e) => setDraft(e.target.value)} aria-label={`${title} in LKR`}
            className="h-9 min-w-0 flex-1 rounded-lg border border-line px-3 text-base sm:text-sm"
          />
          <IconButton type="submit" label="Save" icon={Check} />
          <IconButton label="Cancel" icon={X} onClick={() => setDraft(null)} />
        </form>
      )}
      <div
        role="progressbar" aria-label={title} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.min(Math.round(percent), 100)}
        className="mt-3 h-1.5 overflow-hidden rounded-full bg-ink/5"
      >
        <div
          className={`h-full rounded-full transition-[width] duration-500 ${isOver ? 'bg-danger' : isClose ? 'bg-brass' : 'bg-leaf'}`}
          style={{ width: `${Math.min(percent, 100)}%` }}
        />
      </div>
      <p className={`figure mt-2 text-xs ${isOver ? 'font-medium text-danger' : 'text-muted'}`}>{percent.toFixed(0)}%, {status}</p>
    </div>
  );
}
