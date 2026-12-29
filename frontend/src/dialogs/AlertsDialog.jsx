import { Cake, CircleCheck, TriangleAlert, X } from 'lucide-react';
import { Button, Dialog, Empty, IconButton } from '../components/ui';

const LOOKS = {
  warning: [TriangleAlert, 'bg-warn-soft text-warn'],
  danger: [TriangleAlert, 'bg-danger-soft text-danger'],
  success: [CircleCheck, 'bg-leaf-soft text-leaf'],
  birthday: [Cake, 'bg-brass-soft text-warn'],
};

export function AlertsDialog({ alerts, onDismiss, onOpen, onClose }) {
  return (
    <Dialog title="Alerts" side onClose={onClose}>
      {alerts.length === 0 ? (
        <Empty title="No alerts">Late deliveries, birthdays and spending warnings show up here.</Empty>
      ) : (
        <>
          <ul className="divide-y divide-line">
            {alerts.map(alert => {
              const [Icon, tone] = LOOKS[alert.tone];
              return (
                <li key={alert.id} className="flex gap-3 py-4">
                  <span className={`flex size-9 shrink-0 items-center justify-center rounded-lg ${tone}`}><Icon size={17} aria-hidden="true" /></span>
                  <button type="button" onClick={() => onOpen(alert.page)} className="min-w-0 flex-1 text-left">
                    <span className="block text-sm font-semibold">{alert.title}</span>
                    <span className="block text-sm text-muted">{alert.message}</span>
                  </button>
                  <IconButton label={`Dismiss: ${alert.title}`} icon={X} onClick={() => onDismiss([alert.id])} />
                </li>
              );
            })}
          </ul>
          <Button variant="secondary" className="mt-4 w-full" onClick={() => onDismiss(alerts.map(a => a.id))}>Dismiss all</Button>
        </>
      )}
    </Dialog>
  );
}
