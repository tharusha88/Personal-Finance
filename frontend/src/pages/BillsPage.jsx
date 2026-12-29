import { useState } from 'react';
import { Printer, RotateCcw } from 'lucide-react';
import { BillForm } from '../components/BillForm';
import { PendingBills } from '../components/PendingBills';
import { Receipt } from '../components/Receipt';
import { Button, Empty, FormError, Panel } from '../components/ui';

export function BillsPage({ data, billDraft, onPrint, onRemove, onDone, notify }) {
  const [error, setError] = useState('');
  const { bill, isStarted, isSaving, reset, save } = billDraft;

  const saveAndPrint = async () => {
    if (!bill.customerName.trim()) return setError("Enter the customer's name first.");
    setError('');
    try {
      onPrint(await save()); // Saved before printing; if saving fails the form keeps everything
      onDone('Bill saved, waiting for delivery');
    } catch (err) {
      setError(`Bill not saved. ${err.message}`);
    }
  };

  return (
    <div className="grid items-start gap-5 xl:grid-cols-5">
      <div className="min-w-0 xl:col-span-3"><BillForm billDraft={billDraft} customers={data.customers} /></div>
      <Panel title="Receipt preview" className="xl:sticky xl:top-24 xl:col-span-2">
        {isStarted ? (
          <>
            <Receipt bill={bill} />
            <div className="mt-6 space-y-3">
              <FormError>{error}</FormError>
              <Button icon={Printer} disabled={isSaving} onClick={saveAndPrint} className="w-full">{isSaving ? 'Saving…' : 'Save and print bill'}</Button>
              <Button variant="quiet" icon={RotateCcw} onClick={() => { reset(); setError(''); }} className="w-full">Clear this bill</Button>
            </div>
          </>
        ) : <Empty title="Your receipt appears here">Enter a customer or an item to start.</Empty>}
      </Panel>
      <div className="min-w-0 xl:col-span-5">
        <PendingBills bills={data.pendingBills} onPrint={onPrint} onRemove={onRemove} onDone={onDone} notify={notify} />
      </div>
    </div>
  );
}
