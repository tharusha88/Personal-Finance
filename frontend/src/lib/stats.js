import { isInMonth, monthsAgo, withoutTransfers } from './finance';

export const sumOf = (transactions, type) =>
  transactions.reduce((sum, tx) => (tx.type === type ? sum + tx.amount : sum), 0);

export const accountBalance = (transactions, account) => {
  const rows = transactions.filter(tx => tx.account_name === account);
  return sumOf(rows, 'Income') - sumOf(rows, 'Expense');
};

export function summarize(transactions, now = new Date()) {
  const real = withoutTransfers(transactions);
  const thisMonth = real.filter(tx => isInMonth(tx.date, now));
  const lastMonth = real.filter(tx => isInMonth(tx.date, monthsAgo(1, now)));
  const today = real.filter(tx => new Date(tx.date).toDateString() === now.toDateString());

  const income = sumOf(real, 'Income');
  const expense = sumOf(real, 'Expense');
  const monthIncome = sumOf(thisMonth, 'Income');
  const lastMonthIncome = sumOf(lastMonth, 'Income');

  return {
    income,
    expense,
    balance: income - expense,
    margin: income > 0 ? ((income - expense) / income) * 100 : null,
    monthIncome,
    monthExpense: sumOf(thisMonth, 'Expense'),
    lastMonthExpense: sumOf(lastMonth, 'Expense'),
    lastMonthSales: lastMonth.filter(tx => tx.type === 'Income').length,
    monthSales: thisMonth.filter(tx => tx.type === 'Income').length,
    todayIncome: sumOf(today, 'Income'),
    lastMonthIncome,
    growth: lastMonthIncome > 0 ? ((monthIncome - lastMonthIncome) / lastMonthIncome) * 100 : null,
  };
}

const day = (from, offset) => new Date(from.getFullYear(), from.getMonth(), from.getDate() + offset);
const shortDate = (date) => date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
const countdown = (length) => Array.from({ length }, (_, i) => length - 1 - i);

const BUILD_PERIODS = {
  Daily: (now) => countdown(7).map(i => ({ name: shortDate(day(now, -i)), start: day(now, -i), end: day(now, 1 - i) })),
  Weekly: (now) => countdown(4).map(i => ({
    name: `${shortDate(day(now, -7 * i - 6))} – ${shortDate(day(now, -7 * i))}`,
    start: day(now, -7 * i - 6),
    end: day(now, 1 - 7 * i),
  })),
  'This month': (now) => Array.from({ length: Math.max(now.getDate(), 7) }, (_, i) => {
    const start = new Date(now.getFullYear(), now.getMonth(), i + 1);
    return { name: shortDate(start), start, end: day(start, 1) };
  }),
  Monthly: (now) => countdown(6).map(i => ({
    name: monthsAgo(i, now).toLocaleDateString('en-GB', { month: 'short' }),
    start: monthsAgo(i, now),
    end: monthsAgo(i - 1, now),
  })),
  Yearly: (now) => countdown(3).map(i => {
    const year = now.getFullYear() - i;
    return { name: String(year), start: new Date(year, 0, 1), end: new Date(year + 1, 0, 1) };
  }),
};

export const PERIODS = Object.keys(BUILD_PERIODS);

export const periodSeries = (transactions, period, now = new Date()) => {
  const real = withoutTransfers(transactions);
  return BUILD_PERIODS[period](now).map(({ name, start, end }) => {
    const rows = real.filter(tx => {
      const date = new Date(tx.date);
      return date >= start && date < end;
    });
    return {
      name, Income: sumOf(rows, 'Income'), Expenses: sumOf(rows, 'Expense'),
      Sales: rows.filter(tx => tx.type === 'Income').length,
    };
  });
};

// The balance at the end of each day, for the last six months or since the first record.
export function balanceSeries(transactions, now = new Date()) {
  const rows = withoutTransfers(transactions)
    .map(tx => ({ time: new Date(tx.date).getTime(), change: tx.type === 'Income' ? tx.amount : -tx.amount }))
    .sort((a, b) => a.time - b.time);
  if (rows.length === 0) return [];
  const today = day(now, 0);
  const days = Math.min(Math.max(Math.ceil((today - rows[0].time) / 86400000) + 1, 1), 180);
  let balance = 0;
  let next = 0;
  return countdown(days + 1).map(i => {
    const end = day(now, 1 - i);
    while (next < rows.length && rows[next].time < end) balance += rows[next++].change;
    return { name: shortDate(day(now, -i)), Balance: Math.round(balance * 100) / 100 };
  });
}

export const countBy = (rows, keyOf, valueOf = () => 1) => {
  const totals = new Map();
  rows.forEach(row => totals.set(keyOf(row), (totals.get(keyOf(row)) || 0) + valueOf(row)));
  return [...totals].map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value);
};

export const expensesByCategory = (transactions) => countBy(
  withoutTransfers(transactions).filter(tx => tx.type === 'Expense'),
  tx => tx.category.replace('Withdrawal: ', ''),
  tx => tx.amount,
);

export function ageGroups(customers, now = new Date()) {
  const groups = [['Under 18', 0, 17], ['18–24', 18, 24], ['25–34', 25, 34], ['35–44', 35, 44], ['45+', 45, 200]]
    .map(([name, min, max]) => ({ name, min, max, value: 0 }));
  customers.forEach(({ dob }) => {
    const born = new Date(dob || '');
    if (Number.isNaN(born.getTime())) return;
    const hadBirthday = now >= new Date(now.getFullYear(), born.getMonth(), born.getDate());
    const age = now.getFullYear() - born.getFullYear() - (hadBirthday ? 0 : 1);
    const group = groups.find(g => age >= g.min && age <= g.max);
    if (group) group.value += 1;
  });
  return groups.filter(g => g.min > 0 || g.value > 0);
}
