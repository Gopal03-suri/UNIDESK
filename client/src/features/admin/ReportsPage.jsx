import { useCallback, useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, Tooltip, XAxis, YAxis } from 'recharts';
import { toast } from 'sonner';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { downloadTicketsCsvApi, getAdminSummaryApi, getAuditLogsApi, getDepartmentsApi } from './adminApi';
import { ChartCard } from './components/ChartCard';
import { DataTable } from './components/DataTable';

const COLORS = ['#4F46E5', '#0D9488', '#6366F1', '#F59E0B', '#10B981', '#EF4444'];

export const ReportsPage = () => {
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [departmentId, setDepartmentId] = useState('All');
  const [depts, setDepts] = useState([]);
  const [summary, setSummary] = useState(null);
  const [logs, setLogs] = useState({ logs: [], totalPages: 1 });
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);

  const loadLogs = useCallback(async () => {
    setLoading(true);
    try { setLogs(await getAuditLogsApi(page)); } catch (e) { toast.error(e.message); } finally { setLoading(false); }
  }, [page]);

  useEffect(() => { loadLogs(); }, [loadLogs]);
  useEffect(() => {
    getDepartmentsApi().then((d) => setDepts(d.departments || [])).catch(() => {});
    getAdminSummaryApi(30).then(setSummary).catch(() => {});
  }, []);

  const exportCsv = async () => {
    setDownloading(true);
    try {
      await downloadTicketsCsvApi({ from: from || undefined, to: to || undefined, departmentId: departmentId === 'All' ? undefined : departmentId });
      toast.success('CSV report downloaded');
    } catch (e) { toast.error(e.message); } finally { setDownloading(false); }
  };

  const logCols = [
    { key: 'at', label: 'Timestamp', render: (r) => new Date(r.at).toLocaleString() },
    { key: 'userId', label: 'Admin', render: (r) => r.userId?.name || 'Admin' },
    { key: 'action', label: 'Action', render: (r) => <Badge tone="Assigned">{r.action}</Badge> },
    { key: 'entity', label: 'Entity' },
    { key: 'entityId', label: 'Target ID', render: (r) => <span className="font-mono text-[11px]">{String(r.entityId || '—')}</span> },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-5">
        <div><h1 className="text-xl font-bold">Reports & Audit Logs</h1><p className="text-xs text-[var(--muted)]">Export ticket datasets and inspect admin activity</p></div>
        <Card className="p-4 flex flex-wrap items-end gap-3">
          <div><label className="block text-xs text-[var(--muted)] mb-1">From</label><input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm" /></div>
          <div><label className="block text-xs text-[var(--muted)] mb-1">To</label><input type="date" value={to} onChange={(e) => setTo(e.target.value)} className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm" /></div>
          <div>
            <label className="block text-xs text-[var(--muted)] mb-1">Department</label>
            <select value={departmentId} onChange={(e) => setDepartmentId(e.target.value)} className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm">
              <option value="All">All Departments</option>
              {depts.map((d) => <option key={d._id} value={d._id}>{d.name}</option>)}
            </select>
          </div>
          <Button onClick={exportCsv} loading={downloading} className="text-xs"><Download className="h-4 w-4" /> Download CSV</Button>
        </Card>
        <div className="grid lg:grid-cols-2 gap-4">
          <ChartCard title="Tickets by department (30d)" height={200} loading={!summary} empty={!summary?.byDepartment?.length}>
            <BarChart data={summary?.byDepartment || []}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="name" tick={{ fontSize: 10, fill: 'var(--muted)' }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 10, fill: 'var(--muted)' }} />
              <Tooltip />
              <Bar dataKey="count" fill="#4F46E5" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ChartCard>
          <ChartCard title="Status breakdown (30d)" height={200} loading={!summary} empty={!summary?.byStatus?.length}>
            <PieChart>
              <Pie data={summary?.byStatus || []} dataKey="count" nameKey="status" innerRadius={45} outerRadius={75}>
                {(summary?.byStatus || []).map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip />
            </PieChart>
          </ChartCard>
        </div>
        <div className="space-y-2">
          <h2 className="text-sm font-semibold">Audit Logs</h2>
          <DataTable columns={logCols} rows={logs.logs} loading={loading} page={page} totalPages={logs.totalPages} onPageChange={setPage} emptyText="No audit logs yet." />
        </div>
      </div>
    </DashboardLayout>
  );
};
