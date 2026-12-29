import { useState } from 'react';
import { Check, Pencil, Printer, Trash2, X } from 'lucide-react';
import { formatDate, lkr } from '../lib/format';
import { confirmOrder, updateTracking } from '../lib/orders';
import { Badge, Button, Empty, IconButton, Panel } from './ui';

function Tracking({ bill, onDone, notify }) {
  const [draft, setDraft] = useState(null);
  const save = async (e) => {
    e.preventDefault();
    try {
      await updateTracking(bill.id, draft.trim());
      setDraft(null);
      onDone('Tracking number saved');
    } catch (error) {
      notify(error.message, 'error');
    }
  };
  if (draft === null) {
    return (
      <p className="flex items-center text-sm text-muted">
        {bill.trackingNumber ? `Tracking ${bill.trackingNumber}` : 'No tracking number'}
        <IconButton label={`Edit tracking for ${bill.customerName}`} icon={Pencil} onClick={() => setDraft(bill.trackingNumber)} />
      </p>
    );
  }
  return (
    <form onSubmit={save} className="flex items-center">
      <input autoFocus aria-label="Tracking number" maxLength={100} value={draft} onChange={(e) => setDraft(e.target.value)} className="h-10 w-40 rounded-lg border border-line px-3 text-base sm:text-sm" />
      <IconButton type="submit" label="Save tracking number" icon={Check} />
      <IconButton label="Cancel" icon={X} onClick={() => setDraft(null)} />
    </form>
  );
}

export function PendingBills({ bills, onPrint, onRemove, onDone, notify }) {
  const [confirmingId, setConfirmingId] = useState(null);
  const confirm = async (bill) => {
    setConfirmingId(bill.id);
    try {
      await confirmOrder(bill.id);
      await onDone(`Sale of ${lkr(bill.profitAmount)} added`);
    } catch (error) {
      await onDone();
      notify(error.message, 'error');
    }
    setConfirmingId(null);
  };

  return (
    <Panel title="Waiting for delivery" note="Confirm a bill once it is delivered. The sale and postage are then recorded.">
      {bills.length === 0 ? (
        <Empty title="Nothing to deliver">Saved bills wait here until you confirm them.</Empty>
      ) : (
        <ul className="divide-y divide-line">
          {bills.map(bill => (
            <li key={bill.id} className="flex flex-col gap-3 py-4 md:flex-row md:items-center">
              <div className="min-w-0 flex-1">
                <p className="flex flex-wrap items-center gap-2 text-sm font-medium">
                  <span className="break-words">{bill.customerName}</span>
                  <Badge tone={bill.paymentMethod === 'COD' ? 'warning' : 'neutral'}>{bill.paymentMethod}</Badge>
                  <span className="text-sm font-normal text-muted">{formatDate(bill.date)}</span>
                </p>
                <Tracking bill={bill} onDone={onDone} notify={notify} />
              </div>
              <dl className="flex gap-6 text-sm md:text-right">
                <div><dt className="text-xs text-muted">Customer pays</dt><dd className="font-medium">{lkr(bill.total)}</dd></div>
                <div><dt className="text-xs text-muted">After postage</dt><dd className="font-medium">{lkr(bill.profitAmount - bill.internalExpense)}</dd></div>
              </dl>
              <div className="flex items-center gap-1">
                <Button disabled={confirmingId !== null} onClick={() => confirm(bill)} className="flex-1">{confirmingId === bill.id ? 'Confirming…' : 'Confirm delivery'}</Button>
                <IconButton label={`Print receipt for ${bill.customerName}`} icon={Printer} onClick={() => onPrint(bill)} />
                <IconButton label={`Remove bill for ${bill.customerName}`} icon={Trash2} onClick={() => onRemove(bill)} className="text-muted hover:bg-danger-soft hover:text-danger" />
              </div>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}
