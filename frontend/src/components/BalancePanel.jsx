import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { ACCOUNTS, ACCOUNT_COLORS } from '../lib/constants';
import { lkr } from '../lib/format';
import { accountBalance, balanceSeries } from '../lib/stats';

const NOTES = { 'Cash in Hand': 'Ready to use', 'Bank Account': 'In the bank', 'COD Pending': 'With the courier' };

function Trend({ data }) {
  if (data.length < 3) return null;
  const values = data.map(point => point.Balance);
  return (
    <div className="h-36 sm:h-44" role="img" aria-label={`Balance from ${lkr(values[0])} on ${data[0].name} to ${lkr(values.at(-1))} today`}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 0, left: 0, bottom: 0 }} accessibilityLayer={false}>
          <defs>
            <linearGradient id="balance-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#7fd0ab" stopOpacity={0.28} />
              <stop offset="100%" stopColor="#7fd0ab" stopOpacity={0} />
            </linearGradient>
          </defs>
          <XAxis dataKey="name" axisLine={false} tickLine={false} minTickGap={70} tick={{ fontSize: 11, fill: '#a3b5ac' }} padding={{ left: 24, right: 24 }} />
          <YAxis hide domain={[min => Math.min(min, 0), max => max * 1.05]} />
          <Tooltip
            formatter={(value) => lkr(value)} separator="  " cursor={{ stroke: '#a3b5ac', strokeWidth: 1 }}
            contentStyle={{ background: '#fff', border: 0, borderRadius: 8, fontSize: 12, color: '#101815', boxShadow: '0 8px 24px rgb(0 0 0 / 0.25)' }}
            itemStyle={{ color: '#101815' }}
          />
          <Area type="monotone" dataKey="Balance" stroke="#7fd0ab" strokeWidth={2} fill="url(#balance-fill)" activeDot={{ r: 4, stroke: '#0d1f18', strokeWidth: 2 }} isAnimationActive={false} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

// The one thing to see first: how much money there is, how it got here, and where it is sitting.
export function BalancePanel({ transactions, summary }) {
  const accounts = ACCOUNTS.map(name => ({ name, value: accountBalance(transactions, name) }));
  const held = accounts.reduce((sum, account) => sum + Math.max(account.value, 0), 0);
  const change = summary.monthIncome - summary.monthExpense;

  return (
    <section className="on-dark flex h-full flex-col overflow-hidden rounded-xl bg-night text-white shadow-panel">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2 px-5 pt-5 sm:px-7 sm:pt-6">
        <div>
          <h2 className="text-[13px] text-[#a3b5ac]">Total balance</h2>
          <p className="figure mt-1.5 text-[2.5rem] font-medium leading-none tracking-[-0.04em] sm:text-5xl">{lkr(summary.balance)}</p>
        </div>
        <p className="figure text-[13px] text-[#a3b5ac]">
          <span className="font-medium text-white">{change > 0 ? '+' : ''}{lkr(change)}</span> this month
        </p>
      </div>

      <div className="mt-5 flex-1"><Trend data={balanceSeries(transactions)} /></div>

      <div className="mt-4 border-t border-white/10 px-5 py-5 sm:px-7">
        <div className="mb-4 flex h-1.5 gap-0.5 overflow-hidden rounded-full" aria-hidden="true">
          {accounts.filter(account => account.value > 0).map(({ name, value }) => (
            <div key={name} className="min-w-1" style={{ width: `${(value / held) * 100}%`, backgroundColor: ACCOUNT_COLORS[name] }} />
          ))}
        </div>
        <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-3">
          {accounts.map(({ name, value }) => (
            <div key={name} className="flex items-center justify-between gap-3 sm:block">
              <dt className="flex items-center gap-2 text-[13px] text-[#a3b5ac]">
                <span className="size-2 rounded-full" style={{ backgroundColor: ACCOUNT_COLORS[name] }} />{name}
              </dt>
              <dd className={`text-base font-medium tracking-tight sm:mt-1 sm:text-lg ${value < 0 ? 'text-[#ffb4a8]' : ''}`}>
                {lkr(value)}
                <span className="hidden text-xs font-normal tracking-normal text-[#a3b5ac] sm:block">{value < 0 ? 'Below zero, check its records' : NOTES[name]}</span>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
