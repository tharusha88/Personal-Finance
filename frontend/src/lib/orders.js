import { apiRequest } from './api';

const LOCAL_KEY = 'pendingBills';
const BACKUP_KEY = 'pendingBillsBackup';

const toBill = (order) => ({
  id: order.id,
  customerName: order.customer_name,
  date: order.bill_date || '',
  addressLine1: order.address_line1 || '',
  addressLine2: order.address_line2 || '',
  city: order.city || '',
  gender: order.gender || 'Other',
  items: order.items.map((item, index) => ({ ...item, id: `${order.id}-${index}`, photo: null })),
  paymentMethod: order.payment_method,
  courierCharge: order.courier_charge,
  internalExpense: order.internal_expense,
  trackingNumber: order.tracking_number || '',
  profitAmount: order.items_total,
  total: order.total,
});

const toOrder = (bill) => ({
  id: String(bill.id),
  customer_name: (bill.customerName || '').trim() || 'Walk-in Customer',
  address_line1: bill.addressLine1 || null,
  address_line2: bill.addressLine2 || null,
  city: bill.city || null,
  gender: bill.gender || null,
  bill_date: bill.date || null,
  payment_method: bill.paymentMethod === 'COD' ? 'COD' : 'Direct',
  tracking_number: bill.trackingNumber || null,
  courier_charge: Number(bill.courierCharge) || 0,
  internal_expense: Number(bill.internalExpense) || 0,
  items: (bill.items || []).map(item => ({
    name: item.name || '',
    qty: Number(item.qty) || 0,
    price: Number(item.price) || 0,
  })),
});

const readLocalBills = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(LOCAL_KEY));
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
};

export const createOrder = (bill) => apiRequest('/api/orders', { method: 'POST', body: toOrder(bill) });
export const confirmOrder = (id) => apiRequest(`/api/orders/${id}/confirm`, { method: 'POST' });
export const cancelOrder = (id) => apiRequest(`/api/orders/${id}`, { method: 'DELETE' });
export const updateTracking = (id, trackingNumber) =>
  apiRequest(`/api/orders/${id}/tracking`, { method: 'PUT', body: { tracking_number: trackingNumber } });

export const fetchPendingBills = async () =>
  (await apiRequest('/api/orders?status=Pending')).map(toBill);

// Orders used to live only in this browser. Upload them once; ids make repeats harmless.
// Returns how many could not be uploaded (those stay in the browser and are tried again next time).
export async function uploadLocalBills() {
  const bills = readLocalBills();
  if (bills.length === 0) return 0;
  if (!localStorage.getItem(BACKUP_KEY)) {
    localStorage.setItem(BACKUP_KEY, JSON.stringify(bills));
  }
  const failed = [];
  for (const bill of [...bills].reverse()) { // Oldest first, so the newest stays on top
    try {
      await createOrder(bill);
    } catch {
      failed.unshift(bill);
    }
  }
  if (failed.length > 0) localStorage.setItem(LOCAL_KEY, JSON.stringify(failed));
  else localStorage.removeItem(LOCAL_KEY);
  return failed.length;
}
