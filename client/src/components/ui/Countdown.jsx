export const Countdown = ({ dueAt, status }) => {
  if (['Resolved', 'Closed'].includes(status)) {
    return <span className="text-xs text-[var(--muted)]">Completed</span>;
  }
  const hrs = Math.round((new Date(dueAt) - Date.now()) / 3600000);
  if (hrs < 0) {
    return <span className="text-xs font-semibold text-red-600 dark:text-red-400">overdue {Math.abs(hrs)}h</span>;
  }
  if (hrs < 24) {
    return <span className="text-xs font-semibold text-amber-600 dark:text-amber-400">due in {hrs}h</span>;
  }
  return <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">due in {Math.ceil(hrs / 24)}d</span>;
};
