import { localDateString } from './finance';
import { lkr } from './format';

const DAY = 24 * 60 * 60 * 1000;

const daysToBirthday = (dob, today) => {
  const [, month, date] = (dob || '').split('-').map(Number);
  if (!month || !date) return null;
  const next = new Date(today.getFullYear(), month - 1, date);
  if (next < today) next.setFullYear(today.getFullYear() + 1);
  return { days: Math.round((next - today) / DAY), year: next.getFullYear() };
};

// Ids include the month or year, so a dismissed alert returns when it applies again.
export function buildAlerts({ pendingBills, customers, summary, target, limit, now = new Date() }) {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const month = localDateString(now).slice(0, 7);
  const alerts = [];

  pendingBills.forEach(bill => {
    const days = Math.floor((now - new Date(bill.date)) / DAY);
    if (days > 2) {
      alerts.push({
        id: `bill-${bill.id}`, tone: 'warning', page: 'bills', title: 'Delivery not confirmed',
        message: `${bill.customerName}'s order has been waiting for ${days} days.`,
      });
    }
  });

  customers.forEach(customer => {
    const birthday = daysToBirthday(customer.dob, today);
    if (birthday && birthday.days <= 3) {
      const when = birthday.days === 0 ? 'today' : birthday.days === 1 ? 'tomorrow' : `in ${birthday.days} days`;
      alerts.push({
        id: `bday-${customer.id}-${birthday.year}`, tone: 'birthday', page: 'customers',
        title: `${customer.name}'s birthday is ${when}`, message: 'A good time to send a greeting or an offer.',
      });
    }
  });

  if (summary.monthExpense > limit) {
    alerts.push({
      id: `expense-limit-exceeded-${month}`, tone: 'danger', page: 'finance', title: 'Over your expense limit',
      message: `You have spent ${lkr(summary.monthExpense)} this month. Your limit is ${lkr(limit)}.`,
    });
  } else if (summary.monthExpense > limit * 0.8) {
    alerts.push({
      id: `expense-limit-warning-${month}`, tone: 'warning', page: 'finance', title: 'Close to your expense limit',
      message: `You have used ${((summary.monthExpense / limit) * 100).toFixed(0)}% of ${lkr(limit)} this month.`,
    });
  }

  if (summary.monthIncome >= target) {
    alerts.push({
      id: `target-reached-${month}`, tone: 'success', page: 'finance', title: 'Monthly target reached',
      message: `You have earned ${lkr(summary.monthIncome)} against a target of ${lkr(target)}.`,
    });
  }
  return alerts;
}
