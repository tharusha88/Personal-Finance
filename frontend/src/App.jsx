import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeftRight, Bell, Plus } from 'lucide-react';
import { BottomNav, Sidebar } from './components/Navigation';
import { Receipt } from './components/Receipt';
import { Button, IconButton } from './components/ui';
import { AlertsDialog } from './dialogs/AlertsDialog';
import { CustomerDialog } from './dialogs/CustomerDialog';
import { AmountDialog, ConfirmDialog } from './dialogs/SmallDialogs';
import { TransactionDialog } from './dialogs/TransactionDialog';
import { TransferDialog } from './dialogs/TransferDialog';
import { useAppData } from './hooks/useAppData';
import { useBillDraft } from './hooks/useBillDraft';
import { useStored } from './hooks/useStored';
import { buildAlerts } from './lib/alerts';
import { apiRequest } from './lib/api';
import { PAGE_TITLES } from './lib/constants';
import { isTransfer } from './lib/finance';
import { lkr } from './lib/format';
import { cancelOrder } from './lib/orders';
import { summarize } from './lib/stats';
import { AccountsPage } from './pages/AccountsPage';
import { BillsPage } from './pages/BillsPage';
import { CustomersPage } from './pages/CustomersPage';
import { FinancePage } from './pages/FinancePage';
import { HomePage } from './pages/HomePage';

const isPositive = (value) => typeof value === 'number' && value > 0;

const settleMonth = (amount) => {
  const now = new Date();
  const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);
  return apiRequest('/api/transfer', {
    method: 'POST',
    body: { from_account: 'Cash in Hand', to_account: 'Bank Account', amount, description: 'Month End Settlement', date: monthEnd.toISOString() },
  });
};

export default function App() {
  const [page, setPage] = useState('home');
  const [dialog, setDialog] = useState(null); // { name, ...details }
  const [toast, setToast] = useState(null);
  const [printBill, setPrintBill] = useState(null);
  const toastTimer = useRef(null);

  const notify = useCallback((message, tone = 'success') => {
    clearTimeout(toastTimer.current);
    setToast({ message, tone });
    toastTimer.current = setTimeout(() => setToast(null), tone === 'error' ? 7000 : 3500);
  }, []);

  const data = useAppData(notify);
  const billDraft = useBillDraft();
  const [target, setTarget] = useStored('monthlyTarget', 100000, isPositive);
  const [limit, setLimit] = useStored('monthlyExpenseLimit', 30000, isPositive);
  const [dismissed, setDismissed] = useStored('dismissedNotifications', [], Array.isArray);

  const summary = summarize(data.transactions);
  const alerts = buildAlerts({ ...data, summary, target, limit }).filter(alert => !dismissed.includes(alert.id));

  const close = () => setDialog(null);
  const done = async (message) => {
    close();
    if (message) notify(message);
    await data.reload();
  };
  const navigate = (next) => {
    close();
    setPage(next);
    window.scrollTo({ top: 0 });
  };

  // Prints once the receipt is on the page
  useEffect(() => {
    if (!printBill) return undefined;
    const clear = () => setPrintBill(null);
    window.addEventListener('afterprint', clear);
    const timer = setTimeout(() => window.print(), 100);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('afterprint', clear);
    };
  }, [printBill]);

  const confirmDelete = {
    tx: (tx) => setDialog({
      name: 'confirm', title: 'Delete transaction?', isDanger: true, confirmLabel: 'Delete', doneMessage: 'Transaction deleted',
      message: `${tx.category}, ${lkr(tx.amount)}. ${isTransfer(tx) ? 'Both sides of this transfer will be deleted. ' : ''}This can't be undone.`,
      onConfirm: () => apiRequest(`/api/transactions/${tx.id}`, { method: 'DELETE' }),
    }),
    customer: (customer) => setDialog({
      name: 'confirm', title: `Delete ${customer.name}?`, isDanger: true, confirmLabel: 'Delete', doneMessage: 'Customer deleted',
      message: "Their details and order totals will be removed. This can't be undone. Your transactions stay.",
      onConfirm: () => apiRequest(`/api/customers/${customer.id}`, { method: 'DELETE' }),
    }),
    bill: (bill) => setDialog({
      name: 'confirm', title: `Remove ${bill.customerName}'s bill?`, isDanger: true, confirmLabel: 'Remove bill', doneMessage: 'Bill removed',
      message: `${lkr(bill.total)} will not be recorded as a sale.`,
      onConfirm: () => cancelOrder(bill.id),
    }),
  };
  const confirmSettle = (amount) => setDialog({
    name: 'confirm', title: 'Settle cash to bank?', confirmLabel: 'Settle cash', doneMessage: `${lkr(amount)} moved to Bank Account`,
    message: `${lkr(amount)} will move from Cash in Hand to Bank Account.`,
    onConfirm: () => settleMonth(amount),
  });
  const editAmount = (tx) => setDialog({ name: 'amount', tx });

  return (
    <>
      <div className={`flex min-h-dvh ${printBill ? 'print:hidden' : ''}`}>
        <Sidebar page={page} onNavigate={navigate} pendingCount={data.pendingBills.length} />
        <div className="min-w-0 flex-1 pb-24 lg:pb-8">
          <header className="sticky top-0 z-20 flex h-16 items-center gap-2 border-b border-line bg-canvas px-4 sm:px-8 print:hidden">
            <h1 className="flex-1 text-lg font-semibold tracking-tight">{PAGE_TITLES[page]}</h1>
            <span className="relative">
              <IconButton label={alerts.length ? `Alerts, ${alerts.length} new` : 'Alerts'} icon={Bell} onClick={() => setDialog({ name: 'alerts' })} className="text-muted hover:bg-ink/5 hover:text-ink" />
              {alerts.length > 0 && <span className="pointer-events-none absolute right-2 top-2 size-2 rounded-full bg-bloom ring-2 ring-canvas" />}
            </span>
            <span className="hidden sm:block"><Button variant="secondary" icon={ArrowLeftRight} onClick={() => setDialog({ name: 'transfer' })}>Transfer</Button></span>
            <Button icon={Plus} onClick={() => setDialog({ name: 'transaction' })}><span>Add<span className="hidden sm:inline"> transaction</span></span></Button>
          </header>

          <main className="mx-auto max-w-[84rem] px-4 py-5 sm:px-8 sm:py-6">
            {data.loadError && (
              <div role="alert" className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-danger-soft p-4 text-sm text-danger">
                <p><strong>Your data could not be loaded.</strong> {data.loadError} The figures below may be missing or out of date.</p>
                <Button variant="secondary" onClick={data.reload}>Try again</Button>
              </div>
            )}
            {data.isLoading ? <p role="status" className="py-20 text-center text-muted">Loading your records…</p> : (
              <>
                {page === 'home' && <HomePage data={data} summary={summary} goals={{ target, setTarget, limit, setLimit }} onNavigate={navigate} onAdd={() => setDialog({ name: 'transaction' })} />}
                {page === 'bills' && <BillsPage data={data} billDraft={billDraft} onPrint={setPrintBill} onRemove={confirmDelete.bill} onDone={done} notify={notify} />}
                {page === 'customers' && <CustomersPage data={data} onAdd={() => setDialog({ name: 'customer' })} onEdit={(customer) => setDialog({ name: 'customer', customer })} onDelete={confirmDelete.customer} />}
                {page === 'finance' && <FinancePage data={data} summary={summary} onWithdraw={() => setDialog({ name: 'transaction', kind: 'Withdrawal' })} onEdit={editAmount} onDelete={confirmDelete.tx} />}
                {page === 'accounts' && <AccountsPage data={data} summary={summary} onTransfer={() => setDialog({ name: 'transfer' })} onSettle={confirmSettle} onEdit={editAmount} onDelete={confirmDelete.tx} />}
              </>
            )}
          </main>
        </div>
        <BottomNav page={page} onNavigate={navigate} pendingCount={data.pendingBills.length} />
      </div>

      {printBill && <div className="hidden print:block"><Receipt bill={printBill} /></div>}

      {dialog?.name === 'transaction' && <TransactionDialog initialKind={dialog.kind} onClose={close} onDone={done} />}
      {dialog?.name === 'transfer' && <TransferDialog transactions={data.transactions} onClose={close} onDone={done} />}
      {dialog?.name === 'customer' && <CustomerDialog customer={dialog.customer} onClose={close} onDone={done} />}
      {dialog?.name === 'amount' && <AmountDialog tx={dialog.tx} onClose={close} onDone={done} />}
      {dialog?.name === 'confirm' && <ConfirmDialog {...dialog} onClose={close} onDone={done} />}
      {dialog?.name === 'alerts' && <AlertsDialog alerts={alerts} onOpen={navigate} onClose={close} onDismiss={(ids) => setDismissed([...dismissed, ...ids])} />}

      <div role="status" className="pointer-events-none fixed inset-x-4 bottom-20 z-30 flex justify-center lg:bottom-6 print:hidden">
        {toast && <p className={`rounded-lg px-4 py-3 text-sm font-medium text-white shadow-float ${toast.tone === 'error' ? 'bg-danger' : 'bg-ink'}`}>{toast.message}</p>}
      </div>
    </>
  );
}
