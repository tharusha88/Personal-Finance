import { useState } from 'react';
import { ImagePlus, Plus, Trash2 } from 'lucide-react';
import { VIP_SPEND } from '../lib/constants';
import { plural } from '../lib/format';
import { Badge, Button, Field, IconButton, Panel, Segmented, SelectField } from './ui';

const PAYMENT_LABELS = { Direct: 'Direct payment', COD: 'Cash on delivery' };

function CustomerPicker({ draft, customers, onUpdate }) {
  const [isOpen, setIsOpen] = useState(false);
  const term = draft.customerName.trim().toLowerCase();
  const matches = customers
    .filter(c => (c.name || '').toLowerCase().includes(term))
    .sort((a, b) => (b.total_orders || 0) - (a.total_orders || 0))
    .slice(0, 5);
  const pick = (c) => {
    onUpdate({ customerName: c.name, addressLine1: c.address_line1 || '', addressLine2: c.address_line2 || '', city: c.city || '', gender: c.gender || 'Male' });
    setIsOpen(false);
  };

  return (
    <div
      className="relative" onFocus={(e) => { if (e.target.tagName === 'INPUT') setIsOpen(true); }}
      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setIsOpen(false); }}
      onKeyDown={(e) => { if (e.key === 'Escape') setIsOpen(false); }}
    >
      <Field label="Customer name" placeholder="Nimal Perera" autoComplete="off" value={draft.customerName} onChange={(e) => { onUpdate({ customerName: e.target.value }); setIsOpen(true); }} />
      {isOpen && matches.length > 0 && (
        <ul aria-label="Saved customers" className="absolute inset-x-0 top-full z-10 mt-1 overflow-hidden rounded-lg border border-line bg-white shadow-float">
          {matches.map(c => (
            <li key={c.id}>
              {/* Keeps focus on the input, so the list isn't closed before the click lands */}
              <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => pick(c)} className="flex w-full items-center justify-between gap-3 px-3 py-2.5 text-left text-sm hover:bg-canvas">
                <span className="min-w-0 truncate"><span className="font-medium">{c.name}</span>{c.city && <span className="text-muted">, {c.city}</span>}</span>
                <span className="flex shrink-0 items-center gap-2 text-xs text-muted">{plural(c.total_orders || 0, 'order')}{c.total_spent >= VIP_SPEND && <Badge tone="accent">VIP</Badge>}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function ItemRow({ item, index, isLast, canRemove, onUpdate, onRemove, onAdd }) {
  // Up, down and Enter move between rows, as in a spreadsheet
  const onKeyDown = (e) => {
    const step = { ArrowDown: 1, ArrowUp: -1, Enter: 1 }[e.key];
    if (!step) return;
    e.preventDefault();
    if (e.key === 'Enter' && isLast) return onAdd();
    document.querySelector(`[data-cell="${e.target.dataset.cell.split('-')[0]}-${index + step}"]`)?.focus();
  };
  const input = 'h-10 min-w-0 rounded-lg border border-line shadow-control px-3 text-base sm:text-sm';

  return (
    <li className="grid grid-cols-[2.5rem_1fr_1fr_2.5rem] items-center gap-2 sm:grid-cols-[2.5rem_1fr_5rem_8rem_2.5rem]">
      <label className="relative flex size-10 items-center justify-center overflow-hidden rounded-lg text-muted hover:bg-canvas has-focus-visible:ring-2 has-focus-visible:ring-brand" title="Add photo">
        {item.photo ? <img src={item.photo} alt="" className="size-full object-cover" /> : <ImagePlus size={18} aria-hidden="true" />}
        <input
          type="file" accept="image/*" aria-label={`Photo for item ${index + 1}`} className="absolute inset-0 cursor-pointer opacity-0"
          onChange={(e) => { if (e.target.files[0]) onUpdate({ photo: URL.createObjectURL(e.target.files[0]) }); }}
        />
      </label>
      <input
        aria-label={`Item ${index + 1} name`} placeholder="Item, such as Cactus pup" value={item.name} data-cell={`name-${index}`} autoFocus={index > 0 && isLast && !item.name}
        onChange={(e) => onUpdate({ name: e.target.value })} onKeyDown={onKeyDown} className={`${input} col-span-2 sm:col-span-1`}
      />
      <input
        type="number" min="1" aria-label={`Item ${index + 1} quantity`} placeholder="Qty" value={item.qty || ''} data-cell={`qty-${index}`}
        onChange={(e) => onUpdate({ qty: parseInt(e.target.value, 10) || 0 })} onKeyDown={onKeyDown} className={`${input} order-1 col-start-2 sm:order-none sm:col-start-auto`}
      />
      <input
        type="number" step="any" aria-label={`Item ${index + 1} price in LKR`} placeholder="Price" value={item.price || ''} data-cell={`price-${index}`}
        onChange={(e) => onUpdate({ price: parseFloat(e.target.value) || 0 })} onKeyDown={onKeyDown} className={`${input} order-1 sm:order-none`}
      />
      <IconButton label={`Remove item ${index + 1}`} icon={Trash2} disabled={!canRemove} onClick={onRemove} />
    </li>
  );
}

export function BillForm({ billDraft, customers }) {
  const { draft, update, updateItem, addItem, removeItem } = billDraft;
  const bind = (key) => ({ value: draft[key], onChange: (e) => update({ [key]: e.target.value }) });

  return (
    <Panel title="New bill" className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <CustomerPicker draft={draft} customers={customers} onUpdate={update} />
        <Field label="Date" type="date" {...bind('date')} />
        <Field label="Address line 1" placeholder="45/2, Orchid Lane" {...bind('addressLine1')} />
        <Field label="Address line 2" placeholder="Peradeniya Rd" {...bind('addressLine2')} />
        <Field label="City" placeholder="Kandy" {...bind('city')} />
        <SelectField label="Gender" options={['Male', 'Female', 'Other']} {...bind('gender')} />
      </div>

      <div>
        <h3 className="mb-2 text-[13px] font-medium">Items</h3>
        <ul className="space-y-3">
          {draft.items.map((item, index) => (
            <ItemRow
              key={item.id} item={item} index={index} isLast={index === draft.items.length - 1} canRemove={draft.items.length > 1}
              onUpdate={(changes) => updateItem(item.id, changes)} onRemove={() => removeItem(item.id)} onAdd={addItem}
            />
          ))}
        </ul>
        <Button variant="quiet" icon={Plus} className="mt-2" onClick={addItem}>Add item</Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <p className="mb-1.5 text-[13px] font-medium">Payment</p>
          <Segmented
            label="Payment" options={Object.values(PAYMENT_LABELS)} value={PAYMENT_LABELS[draft.paymentMethod]}
            onChange={(label) => update({ paymentMethod: label === PAYMENT_LABELS.COD ? 'COD' : 'Direct' })}
          />
        </div>
        {draft.paymentMethod === 'COD' && (
          <>
            <Field label="Courier charge (LKR)" type="number" min="0" step="any" placeholder="450" hint="Added to the customer's bill" {...bind('courierCharge')} />
            <Field label="Tracking number" placeholder="CD234857" hint="You can add this later" {...bind('trackingNumber')} />
          </>
        )}
        <Field label="Your postage cost (LKR)" type="number" min="0" step="any" placeholder="150" hint="Recorded as your expense, not shown on the receipt" {...bind('internalExpense')} />
      </div>
    </Panel>
  );
}
