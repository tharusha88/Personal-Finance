import { useRef, useState } from 'react';
import { localDateString } from '../lib/finance';
import { createOrder } from '../lib/orders';

const newItem = () => ({ id: crypto.randomUUID(), name: '', qty: 1, price: 0, photo: null });

const emptyBill = () => ({
  customerName: '', date: localDateString(), addressLine1: '', addressLine2: '', city: '', gender: 'Male',
  paymentMethod: 'Direct', courierCharge: '', trackingNumber: '', internalExpense: '', items: [newItem()],
});

const withTotals = (draft) => {
  const isCod = draft.paymentMethod === 'COD';
  const courierCharge = isCod ? parseFloat(draft.courierCharge) || 0 : 0;
  const profitAmount = draft.items.reduce((sum, item) => sum + item.qty * item.price, 0);
  return {
    ...draft,
    courierCharge,
    trackingNumber: isCod ? draft.trackingNumber : '',
    internalExpense: parseFloat(draft.internalExpense) || 0,
    profitAmount,
    total: profitAmount + courierCharge,
  };
};

// Lives above the pages, so a half-written bill survives switching screens.
export function useBillDraft() {
  const [draft, setDraft] = useState(emptyBill);
  const [isSaving, setIsSaving] = useState(false);
  const idRef = useRef(null); // Reused when a save is retried, so it can't create a duplicate

  const update = (changes) => setDraft(prev => ({ ...prev, ...changes }));
  const updateItem = (id, changes) => setDraft(prev => ({
    ...prev, items: prev.items.map(item => (item.id === id ? { ...item, ...changes } : item)),
  }));
  const addItem = () => setDraft(prev => ({ ...prev, items: [...prev.items, newItem()] }));
  const removeItem = (id) => setDraft(prev => ({ ...prev, items: prev.items.filter(item => item.id !== id) }));
  const reset = () => {
    idRef.current = null;
    setDraft(emptyBill());
  };

  // Resolves with the saved bill. If it throws, the form keeps everything.
  const save = async () => {
    setIsSaving(true);
    idRef.current = idRef.current || crypto.randomUUID();
    const bill = { ...withTotals(draft), id: idRef.current };
    try {
      await createOrder(bill);
      reset();
      return bill;
    } finally {
      setIsSaving(false);
    }
  };

  const isStarted = draft.customerName.trim() !== '' || draft.items.some(i => i.name.trim() || i.price > 0 || i.photo);
  return { draft, bill: withTotals(draft), isStarted, isSaving, update, updateItem, addItem, removeItem, reset, save };
}
