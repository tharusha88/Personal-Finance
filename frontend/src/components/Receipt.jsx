import { formatDate, lkr } from '../lib/format';

export function Receipt({ bill }) {
  const items = bill.items.filter(item => item.name || item.price > 0 || item.photo);
  const isCod = bill.paymentMethod === 'COD';
  const address = [bill.addressLine1, bill.addressLine2, bill.city].filter(Boolean).join(', ');

  return (
    <article className="text-ink">
      <header className="flex items-start justify-between gap-4 border-b border-ink pb-4">
        <div>
          <p className="text-lg font-semibold tracking-tight">Blooming Barrels</p>
          <p className="text-sm text-muted">bloomingbarrels.lk</p>
        </div>
        <div className="text-right text-sm">
          <p className="font-semibold">Receipt</p>
          <p className="text-muted">{formatDate(bill.date)}</p>
        </div>
      </header>

      <div className="flex justify-between gap-4 py-4 text-sm">
        <div className="min-w-0">
          <p className="text-muted">Billed to</p>
          <p className="break-words font-semibold">{bill.customerName || 'Walk-in Customer'}</p>
          {address && <p className="break-words">{address}</p>}
        </div>
        <div className="shrink-0 text-right">
          <p className="text-muted">{isCod ? 'Cash on delivery' : 'Direct payment'}</p>
          {isCod && bill.trackingNumber && <p className="font-semibold">Tracking {bill.trackingNumber}</p>}
        </div>
      </div>

      <ul className="divide-y divide-line border-y border-line text-sm">
        {items.map(item => (
          <li key={item.id} className="flex items-center gap-3 py-2.5">
            {item.photo && <img src={item.photo} alt="" className="size-10 rounded object-cover" />}
            <div className="min-w-0 flex-1">
              <p className="break-words font-medium">{item.name || 'Unnamed item'}</p>
              <p className="text-muted">{item.qty} × {lkr(item.price)}</p>
            </div>
            <p className="font-medium">{lkr(item.qty * item.price)}</p>
          </li>
        ))}
        {bill.courierCharge > 0 && (
          <li className="flex justify-between py-2.5"><span>Courier charge</span><span className="font-medium">{lkr(bill.courierCharge)}</span></li>
        )}
      </ul>

      <div className="flex items-baseline justify-between pt-4">
        <p className="font-semibold">Total due</p>
        <p className="figure text-2xl font-medium tracking-[-0.03em]">{lkr(bill.total)}</p>
      </div>
      <p className="mt-6 hidden text-center text-sm text-muted print:block">Thank you for your business.</p>
    </article>
  );
}
