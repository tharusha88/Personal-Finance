import { useState } from 'react';
import { IncomeExpenseChart } from '../components/charts';
import { GoalMeter } from '../components/GoalMeter';
import { BalancePanel } from '../components/BalancePanel';
import { StatGrid } from '../components/StatGrid';
import { TransactionTable } from '../components/TransactionTable';
import { Badge, Button, Empty, Panel, Segmented } from '../components/ui';
import { formatDate, lkr } from '../lib/format';
import { periodSeries } from '../lib/stats';

export function HomePage({ data, summary, goals, onNavigate, onAdd }) {
  const { transactions, pendingBills } = data;
  const [period, setPeriod] = useState('Monthly');
  const months = periodSeries(transactions, 'Monthly');
  const stats = [
    { label: "Today's income", value: lkr(summary.todayIncome), note: summary.todayIncome > 0 ? 'Recorded today' : 'Nothing recorded yet today' },
    { label: 'Income this month', value: lkr(summary.monthIncome), trend: months.map(m => m.Income), compare: { now: summary.monthIncome, before: summary.lastMonthIncome } },
    { label: 'Spent this month', value: lkr(summary.monthExpense), trend: months.map(m => m.Expenses), compare: { now: summary.monthExpense, before: summary.lastMonthExpense, lessIsBetter: true } },
    { label: 'Sales this month', value: summary.monthSales, trend: months.map(m => m.Sales), compare: { now: summary.monthSales, before: summary.lastMonthSales } },
  ];

  return (
    <div className="grid gap-5 lg:grid-cols-3">
      <div className="lg:col-span-2"><BalancePanel transactions={transactions} summary={summary} /></div>
      <Panel title="Monthly goals">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-1 lg:gap-0 lg:divide-y lg:divide-line lg:*:py-6 lg:*:first:pt-0">
          <GoalMeter title="Monthly target" amount={summary.monthIncome} goal={goals.target} onSave={goals.setTarget} />
          <GoalMeter title="Expense limit" isLimit amount={summary.monthExpense} goal={goals.limit} onSave={goals.setLimit} />
        </div>
      </Panel>

      <div className="lg:col-span-3"><StatGrid stats={stats} /></div>

      <Panel
        title="Income and expenses" className="lg:col-span-2"
        action={<Segmented label="Period" options={['Daily', 'Weekly', 'Monthly']} value={period} onChange={setPeriod} />}
      >
        <IncomeExpenseChart data={periodSeries(transactions, period)} />
      </Panel>

      <Panel title="Waiting for delivery" action={pendingBills.length > 0 && <Button variant="quiet" onClick={() => onNavigate('bills')}>Open bills</Button>}>
        {pendingBills.length === 0 ? (
          <Empty title="Nothing to deliver">
            <p>New bills wait here until you confirm them.</p>
            <Button variant="secondary" className="mt-3" onClick={() => onNavigate('bills')}>Create a bill</Button>
          </Empty>
        ) : (
          <ul className="divide-y divide-line">
            {pendingBills.slice(0, 5).map(bill => (
              <li key={bill.id} className="flex items-center justify-between gap-3 py-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{bill.customerName}</p>
                  <p className="text-xs text-muted">{formatDate(bill.date)}</p>
                </div>
                <div className="shrink-0 text-right">
                  <p className="figure text-sm font-medium">{lkr(bill.total)}</p>
                  <Badge tone={bill.paymentMethod === 'COD' ? 'warning' : 'neutral'}>{bill.paymentMethod}</Badge>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Panel>

      <Panel title="Recent transactions" className="lg:col-span-3" action={transactions.length > 0 && <Button variant="quiet" onClick={() => onNavigate('finance')}>See all</Button>}>
        {transactions.length === 0 ? (
          <Empty title="No transactions yet"><Button className="mt-2" onClick={onAdd}>Add transaction</Button></Empty>
        ) : (
          <TransactionTable label="Recent transactions" rows={transactions.slice(0, 6)} />
        )}
      </Panel>
    </div>
  );
}
