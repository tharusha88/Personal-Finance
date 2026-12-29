import { useState } from 'react';
import { Button, Dialog, Field, FormError } from '../components/ui';
import { apiRequest } from '../lib/api';
import { isTransfer } from '../lib/finance';

export function ConfirmDialog({ title, message, confirmLabel, isDanger = false, onConfirm, onClose, onDone, doneMessage }) {
  const [error, setError] = useState('');
  const [isBusy, setIsBusy] = useState(false);
  const confirm = async () => {
    setIsBusy(true);
    try {
      await onConfirm();
      onDone(doneMessage);
    } catch (err) {
      setError(err.message);
      setIsBusy(false);
    }
  };
  return (
    <Dialog title={title} onClose={onClose}>
      <p className="mb-5 text-sm text-muted">{message}</p>
      <FormError>{error}</FormError>
      <div className="mt-5 flex justify-end gap-3">
        <Button variant="secondary" onClick={onClose}>Cancel</Button>
        <Button variant={isDanger ? 'danger' : 'primary'} disabled={isBusy} onClick={confirm}>{confirmLabel}</Button>
      </div>
    </Dialog>
  );
}

export function AmountDialog({ tx, onClose, onDone }) {
  const [amount, setAmount] = useState(String(tx.amount));
  const [error, setError] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    if (!(parseFloat(amount) > 0)) return setError('Enter an amount greater than zero.');
    setIsSaving(true);
    try {
      await apiRequest(`/api/transactions/${tx.id}`, { method: 'PUT', body: { amount: parseFloat(amount) } });
      onDone('Amount changed');
    } catch (err) {
      setError(err.message);
      setIsSaving(false);
    }
  };
  return (
    <Dialog title="Change amount" onClose={onClose}>
      <form onSubmit={submit} noValidate className="space-y-4">
        <p className="text-sm text-muted">{tx.category}{tx.description ? `: ${tx.description}` : ''}</p>
        <Field
          label="Amount (LKR)" type="number" inputMode="decimal" min="0" step="any" data-autofocus value={amount} onChange={(e) => setAmount(e.target.value)}
          hint={isTransfer(tx) ? 'Both sides of this transfer will change.' : undefined}
        />
        <FormError>{error}</FormError>
        <Button type="submit" disabled={isSaving} className="w-full">{isSaving ? 'Saving…' : 'Change amount'}</Button>
      </form>
    </Dialog>
  );
}
