import { localDateString } from './finance';

// Quotes are doubled, and a leading = + - @ is neutralised so Excel never runs a cell as a formula.
const cell = (value) => {
  const text = String(value ?? '');
  const safe = typeof value === 'string' && /^[=+\-@]/.test(text) ? `'${text}` : text;
  return `"${safe.replaceAll('"', '""')}"`;
};

export function downloadTransactions(transactions) {
  const rows = [
    ['Date', 'Type', 'Category', 'Description', 'Account', 'Amount (LKR)'],
    ...transactions.map(tx => [localDateString(new Date(tx.date)), tx.type, tx.category, tx.description, tx.account_name, tx.amount]),
  ];
  const text = `\uFEFF${rows.map(row => row.map(cell).join(',')).join('\r\n')}`;
  const url = URL.createObjectURL(new Blob([text], { type: 'text/csv' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = `blooming-barrels-${localDateString()}.csv`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
