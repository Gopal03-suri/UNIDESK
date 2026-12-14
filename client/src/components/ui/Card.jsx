export const Card = ({ children, className = '', ...props }) => (
  <div
    className={`rounded-xl border border-[var(--border)] bg-[var(--surface)] shadow-sm ${className}`}
    {...props}
  >
    {children}
  </div>
);
