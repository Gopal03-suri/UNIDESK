const tones = {
  Open: 'bg-blue-100 text-blue-700 dark:bg-blue-950/70 dark:text-blue-300',
  Assigned: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300',
  'In Progress': 'bg-teal-100 text-teal-700 dark:bg-teal-950/70 dark:text-teal-300',
  'Waiting for Student': 'bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300',
  'Visit Required': 'bg-orange-100 text-orange-700 dark:bg-orange-950/70 dark:text-orange-300',
  Resolved: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300',
  Closed: 'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
  low: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
  medium: 'bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300',
  high: 'bg-red-100 text-red-700 dark:bg-red-950/70 dark:text-red-300',
  Submitted: 'bg-blue-100 text-blue-700 dark:bg-blue-950/70 dark:text-blue-300',
  NeedInfo: 'bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300',
  Rejected: 'bg-red-100 text-red-700 dark:bg-red-950/70 dark:text-red-300',
  Approved: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300',
  VotingOpen: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300',
  VotingClosed: 'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
  Accepted: 'bg-teal-100 text-teal-700 dark:bg-teal-950/70 dark:text-teal-300',
  Declined: 'bg-red-100 text-red-700 dark:bg-red-950/70 dark:text-red-300',
  Implemented: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300',
};

export const Badge = ({ children, tone, className = '' }) => (
  <span
    className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
      tones[tone || children] || tones.Closed
    } ${className}`}
  >
    {children}
  </span>
);
