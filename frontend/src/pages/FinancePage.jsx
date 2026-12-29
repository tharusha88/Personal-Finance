import { useState } from 'react';
import { ArrowUpRight, Download } from 'lucide-react';
import { BarList, IncomeExpenseChart } from '../components/charts';
import { StatGrid } from '../components/StatGrid';
import { SearchBox } from '../components/table';
import { TransactionTable } from '../components/TransactionTable';
import { Button, Empty, Panel, Segmented } from '../components/ui';
import { EXPENSE_COLOR } from '../lib/constants';
import { downloadTransactions } from '../lib/csv';
import { isInMonth, isTransfer } from '../lib/finance';
import { lkr, plural } from '../lib/format';
import { expensesByCategory, periodSeries, PERIODS } from '../lib/stats';

const PAGE_SIZE = 25;
const TYPES = {
  All: () => true,
  Income: tx => tx.type === 'Income' && !isTransfer(tx),
  Expenses: tx => tx.type === 'Expense' && !isTransfer(tx),
  Transfers: isTransfer,
};

function Ledger({ transactions, onEdit, onDelete }) {
  const [type, setType] = useState('All');
  const [when, setWhen] = useState('Any time');
  const [search, setSearch] = useState('');
  const [shown, setShown] = useState(PAGE_SIZE);
  const term = search.trim().toLowerCase();
  const rows = transactions.filter(tx => TYPES[type](tx)
    && (when === 'Any time' || isInMonth(tx.date, new Date()))
    && [tx.category, tx.description, tx.account_name, String(tx.amount)].some(text => (text || '').toLowerCase().includes(term)));

  return (
    <Panel
      title="Transactions" note={plural(rows.length, 'record')} className="lg:col-span-3"
      action={<Button variant="secondary" icon={Download} disabled={rows.length === 0} onClick={() => downloadTransactions(rows)}>Download for Excel</Button>}
    >
      <div className="flex flex-col gap-3 pb-2 xl:flex-row">
        <SearchBox label="Search transactions" placeholder="Search name, note, account or amount" className="flex-1" value={search} onChange={(e) => { setSearch(e.target.value); setShown(PAGE_SIZE); }} />
        <Segmented label="Type" options={Object.keys(TYPES)} value={type} onChange={(next) => { setType(next); setShown(PAGE_SIZE); }} />
        <Segmented label="Time" options={['Any time', 'This month']} value={when} onChange={(next) => { setWhen(next); setShown(PAGE_SIZE); }} />
      </div>
      {rows.length === 0 ? (
        <Empty title="No matching transactions">Try another search or filter.</Empty>
      ) : (
        <TransactionTable label="Transactions" rows={rows.slice(0, shown)} onEdit={onEdit} onDelete={onDelete} />
      )}
      {rows.length > shown && <Button variant="secondary" className="mt-3 w-full" onClick={() => setShown(shown + PAGE_SIZE)}>Show more</Button>}
    </Panel>
  );
}

export function FinancePage({ data, summary, onWithdraw, onEdit, onDelete }) {
  const { transactions } = data;
  const [period, setPeriod] = useState('Monthly');
  const months = periodSeries(transactions, 'Monthly');
  const stats = [
    { label: 'Total income', value: lkr(summary.income), note: 'All time' },
    { label: 'Total expenses', value: lkr(summary.expense), note: 'All time, withdrawals included' },
    { label: 'Money kept', value: summary.margin === null ? 'No income yet' : `${summary.margin.toFixed(1)}%`, note: 'Of everything you earned' },
    { label: 'Income this month', value: lkr(summary.monthIncome), trend: months.map(m => m.Income), compare: { now: summary.monthIncome, before: summary.lastMonthIncome } },
  ];

  return (
    <div className="grid gap-5 lg:grid-cols-3">
      <div className="lg:col-span-3"><StatGrid stats={stats} /></div>
      <Panel
        title="Income and expenses" className="lg:col-span-2"
        action={<Segmented label="Period" options={PERIODS} value={period} onChange={setPeriod} />}
      >
        <IncomeExpenseChart data={periodSeries(transactions, period)} />
      </Panel>
      <Panel title="Where money goes" note="All time, withdrawals included" action={<Button variant="secondary" icon={ArrowUpRight} onClick={onWithdraw}>Withdraw</Button>}>
        <BarList rows={expensesByCategory(transactions)} format={lkr} color={EXPENSE_COLOR} empty="No expenses recorded yet." />
      </Panel>
      <Ledger transactions={transactions} onEdit={onEdit} onDelete={onDelete} />
    </div>
  );
}
