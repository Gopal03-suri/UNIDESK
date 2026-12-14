export const PollBar = ({ voting }) => {
  const yes = voting?.yesCount || 0;
  const no = voting?.noCount || 0;
  const total = yes + no;
  const eligible = voting?.eligibleCount || 0;
  const yesPct = total ? Math.round((yes / total) * 100) : 0;
  const noPct = total ? 100 - yesPct : 0;

  return (
    <div className="space-y-1.5 text-xs">
      <div className="flex justify-between font-medium">
        <span className="text-emerald-600 dark:text-emerald-400">Yes: {yes} ({yesPct}%)</span>
        <span className="text-[var(--muted)]">Turnout: {total} of {eligible}</span>
        <span className="text-red-600 dark:text-red-400">No: {no} ({noPct}%)</span>
      </div>
      <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800 flex">
        {yes > 0 && <div className="bg-emerald-500 transition-all" style={{ width: `${yesPct}%` }} />}
        {no > 0 && <div className="bg-red-500 transition-all" style={{ width: `${noPct}%` }} />}
      </div>
    </div>
  );
};
