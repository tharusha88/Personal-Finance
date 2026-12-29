import { useState } from 'react';
import { Button, Dialog, Field, FormError, SelectField } from '../components/ui';
import { apiRequest } from '../lib/api';
import { ACCOUNTS } from '../lib/constants';
import { lkr } from '../lib/format';
import { accountBalance } from '../lib/stats';

export function TransferDialog({ transactions, onClose, onDone }) {
  const [form, setForm] = useState({ from: ACCOUNTS[0], to: ACCOUNTS[1], amount: '', note: '' });
  const [error, setError] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const set = (changes) => setForm(prev => ({ ...prev, ...changes }));

  const submit = async (e) => {
    e.preventDefault();
    const amount = parseFloat(form.amount);
    if (!(amount > 0)) return setError('Enter an amount greater than zero.');
    if (form.from === form.to) return setError('Choose two different accounts.');
    setIsSaving(true);
    try {
      await apiRequest('/api/transfer', {
        method: 'POST', body: { from_account: form.from, to_account: form.to, amount, description: form.note.trim() || null },
      });
      onDone(`${lkr(amount)} moved to ${form.to}`);
    } catch (err) {
      setError(err.message);
      setIsSaving(false);
    }
  };

  return (
    <Dialog title="Transfer money" onClose={onClose}>
      <form onSubmit={submit} noValidate className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <SelectField label="From" options={ACCOUNTS} value={form.from} onChange={(e) => set({ from: e.target.value })} />
          <SelectField label="To" options={ACCOUNTS} value={form.to} onChange={(e) => set({ to: e.target.value })} />
        </div>
        <Field
          label="Amount (LKR)" type="number" inputMode="decimal" min="0" step="any" placeholder="5000" value={form.amount}
          onChange={(e) => set({ amount: e.target.value })} hint={`${form.from} has ${lkr(accountBalance(transactions, form.from))}`}
        />
        <Field label="Note (optional)" placeholder="Courier paid COD money" value={form.note} onChange={(e) => set({ note: e.target.value })} />
        <FormError>{error}</FormError>
        <Button type="submit" disabled={isSaving} className="w-full">{isSaving ? 'Moving…' : 'Transfer money'}</Button>
      </form>
    </Dialog>
  );
}
