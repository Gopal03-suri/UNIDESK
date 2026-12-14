import { motion } from 'framer-motion';
import { useNavigate } from 'react-router';
import { AlertCircle, CheckCircle2, Clock, FolderOpen, Layers } from 'lucide-react';
import { Card } from '../../../components/ui/Card';

const items = [
  { key: 'total', label: 'Total', status: 'All', icon: Layers, color: 'text-indigo-600 bg-indigo-50 dark:bg-indigo-950/50' },
  { key: 'open', label: 'Open', status: 'Open', icon: FolderOpen, color: 'text-blue-600 bg-blue-50 dark:bg-blue-950/50' },
  { key: 'inProgress', label: 'In Progress', status: 'In Progress', icon: Clock, color: 'text-teal-600 bg-teal-50 dark:bg-teal-950/50' },
  { key: 'waitingForMe', label: 'Waiting for me', status: 'Waiting for Student', icon: AlertCircle, color: 'text-amber-600 bg-amber-50 dark:bg-amber-950/50' },
  { key: 'resolved', label: 'Resolved', status: 'Resolved', icon: CheckCircle2, color: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/50' },
];

export const StatCards = ({ summary }) => {
  const navigate = useNavigate();

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
      {items.map(({ key, label, status, icon: Icon, color }, idx) => (
        <motion.div
          key={key}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: idx * 0.04 }}
        >
          <Card
            onClick={() => navigate(`/student/tickets?status=${encodeURIComponent(status)}`)}
            className="p-4 hover:border-[#4F46E5] transition cursor-pointer"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[var(--muted)]">{label}</span>
              <span className={`flex h-8 w-8 items-center justify-center rounded-lg ${color}`}>
                <Icon className="h-4 w-4" />
              </span>
            </div>
            <p className="mt-2 text-2xl font-bold">{summary?.[key] ?? 0}</p>
          </Card>
        </motion.div>
      ))}
    </div>
  );
};
