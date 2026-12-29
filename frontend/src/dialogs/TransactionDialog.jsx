import { useState } from 'react';
import { Button, Dialog, Field, FormError, Segmented, SelectField } from '../components/ui';
import { apiRequest } from '../lib/api';
import { ACCOUNTS, CATEGORIES } from '../lib/constants';

const SAVE_LABELS = { Income: 'Add income', Expense: 'Add expense', Withdrawal: 'Record withdrawal' };

export function TransactionDialog({ initialKind = 'Income', onClose, onDone }) {
  const [kind, setKind] = useState(initialKind);
  const [form, setForm] = useState({ amount: '', category: CATEGORIES[initialKind][0], custom: '', account: ACCOUNTS[0], description: '' });
  const [error, setError] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const set = (changes) => setForm(prev => ({ ...prev, ...changes }));

  const submit = async (e) => {
    e.preventDefault();
    const category = form.category === 'Other' ? form.custom.trim() : form.category;
    if (!(parseFloat(form.amount) > 0)) return setError('Enter an amount greater than zero.');
    if (!category) return setError('Enter a name for the category.');
    setIsSaving(true);
    try {
      const isWithdrawal = kind === 'Withdrawal';
      await apiRequest('/api/transactions', {
        method: 'POST',
        body: {
          type: kind === 'Income' ? 'Income' : 'Expense',
          amount: parseFloat(form.amount),
          category: isWithdrawal ? `Withdrawal: ${category}` : category,
          description: form.description.trim(),
          account_name: form.account,
        },
      });
      onDone(`${kind} added`);
    } catch (err) {
      setError(err.message);
      setIsSaving(false);
    }
  };

  return (
    <Dialog title="Add transaction" onClose={onClose}>
      <form onSubmit={submit} noValidate className="space-y-4">
        <Segmented
          label="Type" options={Object.keys(CATEGORIES)} value={kind}
          onChange={(next) => { setKind(next); set({ category: CATEGORIES[next][0], custom: '' }); }}
        />
        <Field label="Amount (LKR)" type="number" inputMode="decimal" min="0" step="any" data-autofocus placeholder="2500" value={form.amount} onChange={(e) => set({ amount: e.target.value })} />
        <div className="grid gap-4 sm:grid-cols-2">
          <SelectField label="Category" options={CATEGORIES[kind]} value={form.category} onChange={(e) => set({ category: e.target.value })} />
          <SelectField label={kind === 'Income' ? 'Paid into' : 'Paid from'} options={ACCOUNTS} value={form.account} onChange={(e) => set({ account: e.target.value })} />
        </div>
        {form.category === 'Other' && (
          <Field label="Category name" placeholder="Packaging" value={form.custom} onChange={(e) => set({ custom: e.target.value })} />
        )}
        <Field label="Note (optional)" placeholder="50 terracotta pots from Kandy" value={form.description} onChange={(e) => set({ description: e.target.value })} />
        <FormError>{error}</FormError>
        <Button type="submit" disabled={isSaving} className="w-full">{isSaving ? 'Saving…' : SAVE_LABELS[kind]}</Button>
      </form>
    </Dialog>
  );
}
