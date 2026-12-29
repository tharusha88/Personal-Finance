import { House, Landmark, ReceiptText, Sprout, TrendingUp, Users } from 'lucide-react';
import { PAGE_TITLES } from '../lib/constants';

const ICONS = { home: House, bills: ReceiptText, customers: Users, finance: TrendingUp, accounts: Landmark };
const PAGES = Object.keys(ICONS);

const Count = ({ value }) => (
  <span className="figure min-w-5 rounded-full bg-brand px-1.5 text-center text-[11px] font-medium leading-5 text-white">
    {value}<span className="sr-only"> pending</span>
  </span>
);

export function Sidebar({ page, onNavigate, pendingCount }) {
  return (
    <aside className="sticky top-0 hidden h-dvh w-58 shrink-0 flex-col border-r border-line bg-white px-3 py-5 lg:flex print:hidden">
      <div className="mb-7 flex items-center gap-3 px-2.5">
        <span className="flex size-8 items-center justify-center rounded-lg bg-brand text-white"><Sprout size={17} strokeWidth={1.75} aria-hidden="true" /></span>
        <span className="text-[15px] font-semibold tracking-tight">Blooming Barrels</span>
      </div>
      <nav aria-label="Main" className="flex flex-col gap-0.5">
        {PAGES.map(id => {
          const Icon = ICONS[id];
          const isCurrent = page === id;
          return (
            <button
              key={id} type="button" onClick={() => onNavigate(id)} aria-current={isCurrent ? 'page' : undefined}
              className={`flex min-h-10 items-center gap-3 rounded-lg px-2.5 text-left text-sm transition-colors ${isCurrent ? 'bg-ink/5 font-medium text-ink' : 'text-muted hover:bg-ink/3 hover:text-ink'}`}
            >
              <Icon size={17} strokeWidth={1.75} aria-hidden="true" className={isCurrent ? 'text-leaf' : ''} />
              <span className="flex-1">{PAGE_TITLES[id]}</span>
              {id === 'bills' && pendingCount > 0 && <Count value={pendingCount} />}
            </button>
          );
        })}
      </nav>
    </aside>
  );
}

export function BottomNav({ page, onNavigate, pendingCount }) {
  return (
    <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-20 flex border-t border-line bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden print:hidden">
      {PAGES.map(id => {
        const Icon = ICONS[id];
        return (
          <button
            key={id} type="button" onClick={() => onNavigate(id)} aria-current={page === id ? 'page' : undefined}
            className={`relative flex min-h-15 min-w-0 flex-1 flex-col items-center justify-center gap-1 text-[11px] font-medium ${page === id ? 'text-ink' : 'text-muted'}`}
          >
            <Icon size={19} strokeWidth={1.75} aria-hidden="true" className={page === id ? 'text-leaf' : ''} />
            {PAGE_TITLES[id]}
            {id === 'bills' && pendingCount > 0 && <span className="absolute left-1/2 top-1 ml-2"><Count value={pendingCount} /></span>}
          </button>
        );
      })}
    </nav>
  );
}
