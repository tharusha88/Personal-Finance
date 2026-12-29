import { Search } from 'lucide-react';

// Columns marked "wide" fold into the first cell on phones.
export function Table({ label, columns, children }) {
  return (
    <table className="w-full table-fixed border-collapse text-left text-sm">
      <caption className="sr-only">{label}</caption>
      <thead>
        <tr className="border-b border-line text-xs text-muted">
          {columns.map(({ name, className = '', hideName }) => (
            <th key={name} scope="col" className={`h-9 px-2 font-medium first:pl-0 last:pr-0 ${className}`}>
              {hideName ? <span className="sr-only">{name}</span> : name}
            </th>
          ))}
        </tr>
      </thead>
      <tbody className="divide-y divide-line/70">{children}</tbody>
    </table>
  );
}

export const Row = ({ children }) => <tr className="group transition-colors hover:bg-canvas/70">{children}</tr>;

export const Cell = ({ className = '', children }) => <td className={`px-2 py-3 first:pl-0 last:pr-0 ${className}`}>{children}</td>;

// Quiet until the row is used. Always visible on touch screens and for keyboard users.
export const RowActions = ({ children }) => (
  <div className="flex justify-end transition-opacity md:pointer-fine:opacity-40 md:pointer-fine:group-hover:opacity-100 md:pointer-fine:focus-within:opacity-100">{children}</div>
);

export const WIDE = 'hidden md:table-cell';

export function SearchBox({ label, className = '', ...props }) {
  return (
    <div className={`relative ${className}`}>
      <Search size={16} strokeWidth={1.75} aria-hidden="true" className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
      <input
        type="search" aria-label={label}
        className="h-10 w-full rounded-lg border border-line bg-white pl-9 pr-3 text-base shadow-control placeholder:text-muted/70 focus:border-brand focus:outline-none focus:ring-3 focus:ring-brand/10 sm:text-sm"
        {...props}
      />
    </div>
  );
}
