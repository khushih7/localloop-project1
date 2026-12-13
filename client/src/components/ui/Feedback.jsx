import Icon from './Icon';

export function Spinner({ size = 18, className = '' }) {
  return <Icon name="loader" size={size} className={`animate-spin ${className}`} strokeWidth={2.2} />;
}

export function PageLoader({ label = 'Loading…' }) {
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3 text-navy-400">
      <Spinner size={28} className="text-leaf-500" />
      <p className="text-sm font-medium">{label}</p>
    </div>
  );
}

export function EmptyState({ icon = 'info', title, description, action, className = '' }) {
  return (
    <div className={`card flex flex-col items-center justify-center gap-3 px-6 py-14 text-center ${className}`}>
      <span className="rounded-2xl bg-navy-50 p-3 text-navy-400">
        <Icon name={icon} size={26} />
      </span>
      <h3 className="text-lg font-bold text-navy-900">{title}</h3>
      {description ? <p className="max-w-md text-sm text-navy-500">{description}</p> : null}
      {action}
    </div>
  );
}

export function StatusBadge({ status }) {
  const styles = {
    new: 'bg-sky-100 text-sky-700',
    read: 'bg-amber-100 text-amber-700',
    replied: 'bg-leaf-100 text-leaf-700',
    closed: 'bg-navy-100 text-navy-600',
    pending: 'bg-amber-100 text-amber-700',
    confirmed: 'bg-leaf-100 text-leaf-700',
    completed: 'bg-sky-100 text-sky-700',
    cancelled: 'bg-red-100 text-red-600',
  };
  return (
    <span className={`badge capitalize ${styles[status] || 'bg-navy-100 text-navy-600'}`}>
      <span className="h-1.5 w-1.5 rounded-full bg-current opacity-70" />
      {status}
    </span>
  );
}

export function CardSkeleton({ count = 3 }) {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className="card overflow-hidden">
          <div className="skeleton h-36 rounded-none" />
          <div className="space-y-3 p-5">
            <div className="skeleton h-4 w-2/3" />
            <div className="skeleton h-3 w-full" />
            <div className="skeleton h-3 w-4/5" />
            <div className="skeleton h-9 w-32 rounded-full" />
          </div>
        </div>
      ))}
    </div>
  );
}
