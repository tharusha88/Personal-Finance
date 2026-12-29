// Moving money between your own accounts is neither income nor expense.
export const isTransfer = (tx) => tx.category === 'Account Transfer';

export const withoutTransfers = (transactions) => transactions.filter(tx => !isTransfer(tx));

export const isInMonth = (dateValue, month) => {
  const d = new Date(dateValue);
  return d.getMonth() === month.getMonth() && d.getFullYear() === month.getFullYear();
};

// Always the 1st: going back a month from the 31st would otherwise skip short months.
export const monthsAgo = (count, from = new Date()) =>
  new Date(from.getFullYear(), from.getMonth() - count, 1);

// "YYYY-MM-DD" in local time (toISOString gives yesterday's date before 5:30 AM in Sri Lanka).
export const localDateString = (date = new Date()) => {
  const pad = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
};

export const monthlyIncomeTrend = (transactions, now = new Date()) => {
  const income = withoutTransfers(transactions).filter(tx => tx.type === 'Income');
  return [5, 4, 3, 2, 1, 0].map(count => {
    const month = monthsAgo(count, now);
    return {
      name: month.toLocaleString('default', { month: 'short' }),
      income: income.filter(tx => isInMonth(tx.date, month)).reduce((sum, tx) => sum + tx.amount, 0),
    };
  });
};
