import { ArrowDownLeft, ArrowLeftRight, ArrowUpRight, Pencil, Trash2 } from 'lucide-react';
import { isTransfer } from '../lib/finance';
import { formatDate, formatTime, lkr } from '../lib/format';
import { Cell, Row, RowActions, Table, WIDE } from './table';
import { IconButton } from './ui';

export function TransactionTable({ label, rows, onEdit, onDelete }) {
  const columns = [
    { name: 'Details' },
    { name: 'Account', className: `${WIDE} w-36` },
    { name: 'Date', className: `${WIDE} w-40` },
    { name: 'Amount', className: 'w-28 text-right sm:w-36' },
    ...(onEdit ? [{ name: 'Actions', className: 'w-10 md:w-24', hideName: true }] : []),
  ];
  return (
    <Table label={label} columns={columns}>
      {rows.map(tx => {
        const isIncome = tx.type === 'Income';
        const transfer = isTransfer(tx);
        // Money in points down into the account, money out points up and away
        const Icon = transfer ? ArrowLeftRight : isIncome ? ArrowDownLeft : ArrowUpRight;
        return (
          <Row key={tx.id}>
            <Cell>
              <div className="flex items-center gap-3">
                <span className={`hidden size-8 shrink-0 items-center sm:flex justify-center rounded-full ${isIncome && !transfer ? 'bg-leaf-soft text-leaf' : 'bg-ink/5 text-muted'}`}>
                  <Icon size={15} strokeWidth={1.75} aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="font-medium sm:truncate">{tx.category.replace('Withdrawal: ', 'Withdrawal, ')}</p>
                  {tx.description && <p className="truncate text-[13px] text-muted" title={tx.description}>{tx.description}</p>}
                  <p className="text-xs text-muted md:hidden">{formatDate(tx.date)}, {tx.account_name}</p>
                </div>
              </div>
            </Cell>
            <Cell className={`${WIDE} text-[13px] text-muted`}>{tx.account_name}</Cell>
            <Cell className={`${WIDE} text-[13px] text-muted`}>{formatDate(tx.date)}<span className="block text-xs">{formatTime(tx.date)}</span></Cell>
            <Cell className={`text-right text-[13px] font-medium sm:text-sm ${isIncome && !transfer ? 'text-leaf' : ''}`}>{isIncome ? '+' : '−'}{lkr(tx.amount)}</Cell>
            {onEdit && (
              <Cell>
                <RowActions>
                  <div className="flex flex-col md:flex-row">
                    <IconButton label={`Change amount of ${tx.category}`} icon={Pencil} onClick={() => onEdit(tx)} />
                    <IconButton label={`Delete ${tx.category}`} icon={Trash2} onClick={() => onDelete(tx)} className="text-muted hover:bg-danger-soft hover:text-danger" />
                  </div>
                </RowActions>
              </Cell>
            )}
          </Row>
        );
      })}
    </Table>
  );
}
