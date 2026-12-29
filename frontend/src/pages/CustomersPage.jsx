import { useState } from 'react';
import { Pencil, Trash2, UserPlus } from 'lucide-react';
import { BarList } from '../components/charts';
import { Cell, Row, RowActions, SearchBox, Table, WIDE } from '../components/table';
import { Badge, Button, Empty, IconButton, Panel } from '../components/ui';
import { VIP_SPEND } from '../lib/constants';
import { formatDate, lkr, plural } from '../lib/format';
import { ageGroups, countBy } from '../lib/stats';

const COLUMNS = [
  { name: 'Customer' },
  { name: 'Address', className: WIDE },
  { name: 'Last order', className: `${WIDE} w-32` },
  { name: 'Spent', className: 'w-28 text-right' },
  { name: 'Actions', className: 'w-12 md:w-24', hideName: true },
];
const initials = (name) => (name || '?').trim().split(/\s+/).slice(0, 2).map(word => word[0]).join('').toUpperCase();

export function CustomersPage({ data, onAdd, onEdit, onDelete }) {
  const { customers } = data;
  const [search, setSearch] = useState('');
  const term = search.trim().toLowerCase();
  const rows = customers.filter(c => [c.name, c.city].some(text => (text || '').toLowerCase().includes(term)));
  const cities = countBy(customers, c => c.city?.trim() || 'No city').slice(0, 5);

  return (
    <div className="grid gap-5 lg:grid-cols-3">
      <Panel title="Top cities"><BarList rows={cities} empty="Add customers to see where they live." /></Panel>
      <Panel title="Gender"><BarList rows={countBy(customers, c => c.gender || 'Other')} empty="Add customers to see this." /></Panel>
      <Panel title="Age"><BarList rows={ageGroups(customers)} empty="Add birthdays to your customers to see their ages." /></Panel>

      <Panel title="Customers" note={plural(rows.length, 'customer')} className="lg:col-span-3" action={<Button variant="secondary" icon={UserPlus} onClick={onAdd}>Add customer</Button>}>
        <SearchBox label="Search customers" placeholder="Search name or city" className="mb-3 sm:max-w-sm" value={search} onChange={(e) => setSearch(e.target.value)} />
        {rows.length === 0 ? (
          <Empty title={customers.length === 0 ? 'No customers yet' : 'No matching customers'}>
            {customers.length === 0 ? 'They are added for you when you confirm a delivery.' : 'Try another name or city.'}
          </Empty>
        ) : (
          <Table label="Customers" columns={COLUMNS}>
            {rows.map(c => (
              <Row key={c.id}>
                <Cell>
                  <div className="flex items-center gap-3">
                    <span aria-hidden="true" className="flex size-8 shrink-0 items-center justify-center rounded-full bg-ink/5 text-xs font-medium text-muted">{initials(c.name)}</span>
                    <div className="min-w-0">
                      <p className="flex items-center gap-2 font-medium"><span className="truncate">{c.name}</span>{c.total_spent >= VIP_SPEND && <Badge tone="accent">VIP</Badge>}</p>
                      <p className="truncate text-xs text-muted">{c.gender}<span className="md:hidden">{c.city ? `, ${c.city}` : ''}</span></p>
                    </div>
                  </div>
                </Cell>
                <Cell className={`${WIDE} text-[13px] text-muted`}><span className="block truncate">{[c.address_line1, c.address_line2, c.city].filter(Boolean).join(', ') || 'No address'}</span></Cell>
                <Cell className={`${WIDE} text-[13px] text-muted`}>{c.last_order ? formatDate(c.last_order) : 'No orders yet'}</Cell>
                <Cell className="text-right">
                  <span className="font-medium">{lkr(c.total_spent)}</span>
                  <span className="block text-xs text-muted">{plural(c.total_orders || 0, 'order')}</span>
                </Cell>
                <Cell>
                  <RowActions>
                    <div className="flex flex-col md:flex-row">
                      <IconButton label={`Edit ${c.name}`} icon={Pencil} onClick={() => onEdit(c)} />
                      <IconButton label={`Delete ${c.name}`} icon={Trash2} onClick={() => onDelete(c)} className="text-muted hover:bg-danger-soft hover:text-danger" />
                    </div>
                  </RowActions>
                </Cell>
              </Row>
            ))}
          </Table>
        )}
      </Panel>
    </div>
  );
}
