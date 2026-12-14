import { useNavigate } from 'react-router';
import { AlertTriangle, CheckCircle2, Clock, Inbox, UserCheck } from 'lucide-react';
import { Card } from '../../../components/ui/Card';

const cards = [
  { key: 'newCount', label: 'New (unassigned)', query: 'assigned=unassigned', icon: Inbox, cls: 'text-blue-600 bg-blue-50 dark:bg-blue-950/50' },
  { key: 'assignedToMe', label: 'Assigned to me', query: 'assigned=me', icon: UserCheck, cls: 'text-indigo-600 bg-indigo-50 dark:bg-indigo-950/50' },
  { key: 'inProgress', label: 'In Progress', query: 'status=In%20Progress', icon: Clock, cls: 'text-teal-600 bg-teal-50 dark:bg-teal-950/50' },
  { key: 'overdue', label: 'OVERDUE', query: 'overdue=true', icon: AlertTriangle, cls: 'text-red-600 bg-red-50 dark:bg-red-950/50', danger: true },
  { key: 'resolvedToday', label: 'Resolved today', query: 'status=Resolved', icon: CheckCircle2, cls: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/50' },
];

export const StaffStats = ({ summary }) => {
  const navigate = useNavigate();

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
      {cards.map(({ key, label, query, icon: Icon, cls, danger }) => (
        <Card
          key={key}
          onClick={() => navigate(`/staff/tickets?${query}`)}
          className={`p-4 cursor-pointer transition hover:border-[#4F46E5] ${danger && summary?.[key] > 0 ? 'border-red-300 dark:border-red-900 bg-red-50/40 dark:bg-red-950/20' : ''}`}
        >
          <div className="flex items-center justify-between">
            <span className={`text-xs font-medium ${danger ? 'text-red-600 dark:text-red-400 font-semibold' : 'text-[var(--muted)]'}`}>{label}</span>
            <span className={`flex h-7 w-7 items-center justify-center rounded-lg ${cls}`}><Icon className="h-4 w-4" /></span>
          </div>
          <p className={`mt-2 text-2xl font-bold ${danger && summary?.[key] > 0 ? 'text-red-600 dark:text-red-400' : ''}`}>
            {summary?.[key] ?? 0}
          </p>
        </Card>
      ))}
    </div>
  );
};
