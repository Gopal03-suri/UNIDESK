import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { Eye } from 'lucide-react';
import { toast } from 'sonner';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { connectSocket } from '../../lib/axios';
import { DataTable } from '../admin/components/DataTable';
import { getHodStaffApi } from './hodApi';

export const TeamPage = () => {
  const navigate = useNavigate();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try { setRows((await getHodStaffApi()).staff || []); } catch (e) { toast.error(e.message); } finally { setLoading(false); }
  }, []);

  useEffect(() => {
    load();
    const socket = connectSocket();
    socket?.on('ticket-updated', load);
    return () => socket?.disconnect();
  }, [load]);

  const columns = [
    { key: 'name', label: 'Staff Member', render: (r) => <div><p className="font-semibold">{r.name}</p><p className="text-[11px] text-[var(--muted)] capitalize">{r.role}</p></div> },
    { key: 'open', label: 'Open' },
    { key: 'overdue', label: 'Overdue', render: (r) => <span className={r.overdue > 0 ? 'font-semibold text-red-600 dark:text-red-400' : ''}>{r.overdue}</span> },
    { key: 'resolvedWeek', label: 'Resolved (7d)' },
    { key: 'avgRating', label: 'Avg Rating', render: (r) => (r.avgRating ? `${r.avgRating} / 5` : '—') },
    { key: 'isActive', label: 'Status', render: (r) => <Badge tone={r.isActive ? 'Resolved' : 'high'}>{r.isActive ? 'Active' : 'Inactive'}</Badge> },
    {
      key: 'actions',
      label: 'Action',
      className: 'text-right',
      render: (r) => (
        <Button variant="ghost" onClick={() => navigate(`/staff/tickets?assigned=${r.staffId}`)} className="px-2.5 py-1 text-xs">
          <Eye className="h-3.5 w-3.5" /> View tickets
        </Button>
      ),
    },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-4">
        <div>
          <h1 className="text-xl font-bold">Department Team</h1>
          <p className="text-xs text-[var(--muted)]">Staff workload, overdue counts, and resolution ratings</p>
        </div>
        <DataTable columns={columns} rows={rows} loading={loading} emptyText="No staff members in your department." />
      </div>
    </DashboardLayout>
  );
};
