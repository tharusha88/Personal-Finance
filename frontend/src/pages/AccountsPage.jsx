import { ArrowLeftRight, Landmark } from 'lucide-react';
import { BalancePanel } from '../components/BalancePanel';
import { TransactionTable } from '../components/TransactionTable';
import { Button, Empty, Panel } from '../components/ui';
import { isTransfer } from '../lib/finance';
import { lkr } from '../lib/format';
import { accountBalance } from '../lib/stats';

export function AccountsPage({ data, summary, onTransfer, onSettle, onEdit, onDelete }) {
  const { transactions } = data;
  const cash = accountBalance(transactions, 'Cash in Hand');
  const transfers = transactions.filter(isTransfer);

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="lg:col-span-2"><BalancePanel transactions={transactions} summary={summary} /></div>
      <Panel title="Move money">
        <p className="mb-4 text-sm leading-relaxed text-muted">Record money moving between accounts, such as the courier paying your COD money into the bank.</p>
        <Button variant="secondary" icon={ArrowLeftRight} onClick={onTransfer}>Transfer money</Button>
      </Panel>
      <Panel title="Month-end settlement">
        <p className="mb-4 text-sm leading-relaxed text-muted">
          {cash > 0 ? `Move all ${lkr(cash)} of your cash in hand to the bank, dated the last day of this month.` : 'There is no cash in hand to settle.'}
        </p>
        <Button variant="secondary" icon={Landmark} disabled={cash <= 0} onClick={() => onSettle(cash)}>Settle cash to bank</Button>
      </Panel>
      <Panel title="Transfers" className="lg:col-span-2">
        {transfers.length === 0 ? <Empty title="No transfers yet" /> : <TransactionTable label="Transfers" rows={transfers.slice(0, 20)} onEdit={onEdit} onDelete={onDelete} />}
      </Panel>
    </div>
  );
}
