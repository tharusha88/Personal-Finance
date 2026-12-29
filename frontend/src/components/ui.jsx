import { useEffect, useId, useRef } from 'react';
import { X } from 'lucide-react';

const BUTTON_STYLES = {
  primary: 'bg-brand text-white shadow-control hover:bg-brand-dark',
  secondary: 'border border-line bg-white text-ink shadow-control hover:bg-canvas',
  danger: 'bg-danger text-white hover:bg-danger/90',
  quiet: 'text-muted hover:bg-canvas hover:text-ink',
};

export function Button({ variant = 'primary', icon: Icon, className = '', children, ...props }) {
  return (
    <button
      type="button"
      className={`inline-flex min-h-10 items-center justify-center gap-2 rounded-lg px-3.5 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${BUTTON_STYLES[variant]} ${className}`}
      {...props}
    >
      {Icon && <Icon size={16} strokeWidth={1.75} aria-hidden="true" />}
      {children}
    </button>
  );
}

export function IconButton({ label, icon: Icon, className = 'text-muted hover:bg-canvas hover:text-ink', ...props }) {
  return (
    <button
      type="button" aria-label={label} title={label}
      className={`inline-flex size-10 shrink-0 items-center justify-center rounded-lg transition-colors disabled:opacity-40 ${className}`}
      {...props}
    >
      <Icon size={16} strokeWidth={1.75} aria-hidden="true" />
    </button>
  );
}

export function Panel({ title, note, action, className = '', children }) {
  return (
    <section className={`min-w-0 rounded-xl border border-line bg-white p-5 shadow-panel sm:p-6 ${className}`}>
      {(title || action) && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <div>
            <h2 className="text-[15px] font-semibold tracking-tight">{title}</h2>
            {note && <p className="mt-0.5 text-[13px] text-muted">{note}</p>}
          </div>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

const CONTROL = 'h-10 w-full shadow-control rounded-lg border border-line bg-white px-3 text-base text-ink placeholder:text-muted/70 focus:border-brand focus:outline-none focus:ring-3 focus:ring-brand/10 sm:text-sm';

export function Field({ label, hint, className = '', ...props }) {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-[13px] font-medium">{label}</label>
      <input id={id} className={CONTROL} aria-describedby={hint ? `${id}-hint` : undefined} {...props} />
      {hint && <p id={`${id}-hint`} className="mt-1 text-xs text-muted">{hint}</p>}
    </div>
  );
}

export function SelectField({ label, options, className = '', ...props }) {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-[13px] font-medium">{label}</label>
      <select id={id} className={CONTROL} {...props}>
        {options.map(option => {
          const [value, text] = Array.isArray(option) ? option : [option, option];
          return <option key={value} value={value}>{text}</option>;
        })}
      </select>
    </div>
  );
}

export function Segmented({ label, options, value, onChange, className = '' }) {
  return (
    <div role="group" aria-label={label} className={`flex max-w-full gap-1 overflow-x-auto rounded-lg bg-ink/5 p-0.5 ${className}`}>
      {options.map(option => (
        <button
          key={option} type="button" aria-pressed={value === option} onClick={() => onChange(option)}
          className={`min-h-9 flex-1 whitespace-nowrap rounded-[7px] px-3 text-[13px] font-medium transition-colors ${value === option ? 'bg-white text-ink shadow-control' : 'text-muted hover:text-ink'}`}
        >
          {option}
        </button>
      ))}
    </div>
  );
}

const TONES = {
  neutral: 'bg-ink/5 text-muted',
  good: 'bg-leaf-soft text-leaf',
  warning: 'bg-warn-soft text-warn',
  accent: 'bg-brass-soft text-warn',
};

export const Badge = ({ tone = 'neutral', children }) => (
  <span className={`inline-block whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-medium ${TONES[tone]}`}>{children}</span>
);

export const Empty = ({ title, children }) => (
  <div className="rounded-lg border border-dashed border-line px-4 py-10 text-center">
    <p className="text-sm font-medium">{title}</p>
    {children && <div className="mx-auto mt-1 max-w-sm text-sm text-muted">{children}</div>}
  </div>
);

export const FormError = ({ children }) => (
  children ? <p role="alert" className="rounded-lg bg-danger-soft px-3 py-2 text-sm font-medium text-danger">{children}</p> : null
);

// Native dialog: keeps focus inside, closes with Esc and returns focus afterwards.
export function Dialog({ title, onClose, side = false, children }) {
  const ref = useRef(null);
  const titleId = useId();
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog.open) dialog.showModal();
    dialog.querySelector('[data-autofocus]')?.focus(); // Otherwise the Close button gets focus
    return () => dialog.close();
  }, []);

  const shape = side
    ? 'ml-auto mr-0 h-dvh max-h-none w-full max-w-sm sm:rounded-l-xl'
    : 'm-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-md rounded-2xl';
  return (
    <dialog
      ref={ref} aria-labelledby={titleId}
      onCancel={(e) => { e.preventDefault(); onClose(); }}
      onMouseDown={(e) => { if (e.target === ref.current) onClose(); }}
      className={`overflow-y-auto bg-white p-0 text-ink shadow-float print:hidden ${shape}`}
    >
      <div className="p-5 sm:p-6">
        <div className="mb-5 flex items-center justify-between gap-4">
          <h2 id={titleId} className="text-lg font-semibold tracking-tight">{title}</h2>
          <IconButton label="Close" icon={X} onClick={onClose} />
        </div>
        {children}
      </div>
    </dialog>
  );
}
