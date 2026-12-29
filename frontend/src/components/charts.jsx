import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { EXPENSE_COLOR, INCOME_COLOR } from '../lib/constants';
import { compact, lkr } from '../lib/format';
import { Empty } from './ui';

const tick = { fontSize: 11, fill: '#5f6b65' };

export function IncomeExpenseChart({ data }) {
  if (data.every(row => row.Income === 0 && row.Expenses === 0)) {
    return <Empty title="Nothing recorded in this period">Choose a longer period, or add a transaction.</Empty>;
  }
  const barSize = data.length > 8 ? undefined : 12; // Fixed width keeps each pair together
  const summary = data.map(row => `${row.name}: income ${lkr(row.Income)}, expenses ${lkr(row.Expenses)}`).join('. ');
  return (
    <figure>
      <figcaption className="mb-3 flex gap-5 text-[13px] text-muted">
        {[['Income', INCOME_COLOR], ['Expenses', EXPENSE_COLOR]].map(([name, color]) => (
          <span key={name} className="flex items-center gap-2">
            <span className="size-2 rounded-full" style={{ backgroundColor: color }} />{name}
          </span>
        ))}
      </figcaption>
      <p className="sr-only">{summary}</p>
      <div className="h-64" aria-hidden="true">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} barGap={3} margin={{ top: 4, right: 0, left: 0, bottom: 0 }} accessibilityLayer={false}>
            <CartesianGrid vertical={false} stroke="#eceeed" />
            <XAxis dataKey="name" axisLine={false} tickLine={false} tick={tick} minTickGap={12} />
            <YAxis axisLine={false} tickLine={false} tick={tick} tickFormatter={compact} width={44} />
            <Tooltip
              cursor={{ fill: '#f6f7f6' }} formatter={(value) => lkr(value)} itemStyle={{ color: '#101815' }}
              contentStyle={{ borderRadius: 8, border: '1px solid #e5e8e6', fontSize: 12, boxShadow: '0 8px 24px -6px rgb(16 24 21 / 0.18)' }}
            />
            <Bar dataKey="Income" fill={INCOME_COLOR} radius={[3, 3, 0, 0]} barSize={barSize} />
            <Bar dataKey="Expenses" fill={EXPENSE_COLOR} radius={[3, 3, 0, 0]} barSize={barSize} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </figure>
  );
}

// Ranked bars with the value written beside each, so nothing depends on reading a color.
export function BarList({ rows, format = String, color = INCOME_COLOR, empty }) {
  const max = Math.max(...rows.map(row => row.value), 0);
  if (max === 0) return <p className="text-sm text-muted">{empty}</p>;
  return (
    <ul className="space-y-4">
      {rows.map(({ name, value }) => (
        <li key={name}>
          <div className="mb-1 flex justify-between gap-3 text-[13px]">
            <span className="truncate">{name}</span>
            <span className="shrink-0 figure font-medium">{format(value)}</span>
          </div>
          <div className="h-1 rounded-full bg-ink/5">
            <div className="h-1 rounded-full" style={{ width: `${(value / max) * 100}%`, backgroundColor: color }} />
          </div>
        </li>
      ))}
    </ul>
  );
}
