const number = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 });

const cents = new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const lkr = (value) => {
  const amount = Math.round(Math.abs(value || 0) * 100) / 100;
  return `${value < 0 && amount > 0 ? '−' : ''}LKR ${(Number.isInteger(amount) ? number : cents).format(amount)}`;
};

export const compact = (value) => (Math.abs(value) >= 1000 ? `${number.format(value / 1000)}k` : String(value));

export const formatDate = (value) => {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '' : date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
};

export const formatTime = (value) => {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '' : date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
};

export const plural = (count, word) => `${number.format(count)} ${word}${count === 1 ? '' : 's'}`;
