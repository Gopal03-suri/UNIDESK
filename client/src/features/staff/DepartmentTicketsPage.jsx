import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { Check, Search } from 'lucide-react';
import { toast } from 'sonner';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Countdown } from '../../components/ui/Countdown';
import { Skeleton } from '../../components/ui/Skeleton';
import { acceptTicketApi, getStaffTicketsApi } from './staffApi';

const statuses = ['All', 'Open', 'Assigned', 'In Progress', 'Waiting for Student', 'Visit Required', 'Resolved'];
const priorities = ['All', 'low', 'medium', 'high'];

export const DepartmentTicketsPage = () => {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [filters, setFilters] = useState({
    status: params.get('status') || 'All',
    priority: 'All',
    category: 'All',
    assigned: params.get('assigned') || '',
    overdue: params.get('overdue') || '',
    escalated: params.get('escalated') || '',
    q: params.get('q') || '',
    page: 1,
  });
  const [data, setData] = useState({ tickets: [], totalPages: 1, total: 0, department: null });
  const [selected, setSelected] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setFilters((f) => ({ ...f, status: params.get('status') || 'All', assigned: params.get('assigned') || '', overdue: params.get('overdue') || '', escalated: params.get('escalated') || '', q: params.get('q') || '', page: 1 }));
  }, [params]);

  const load = useCallback(() => {
    setLoading(true);
    getStaffTicketsApi(filters).then(setData).catch((e) => toast.error(e.message)).finally(() => setLoading(false));
  }, [filters]);

  useEffect(() => { load(); }, [load]);

  const toggle = (id) => setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  const bulkAccept = async () => {
    setBusy(true);
    try {
      await Promise.all(selected.map(acceptTicketApi));
      toast.success(`Accepted ${selected.length} ticket(s)`);
      setSelected([]);
      load();
    } catch (e) { toast.error(e.message); } finally { setBusy(false); }
  };

  return (
    <DashboardLayout>
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-xl sm:text-2xl font-bold">{data.department?.name || 'Department'} Tickets ({data.total})</h1>
          {selected.length > 0 && <Button loading={busy} onClick={bulkAccept} className="px-3 py-1.5 text-xs"><Check className="h-3.5 w-3.5" /> Accept selected ({selected.length})</Button>}
        </div>
        <Card className="sticky top-16 z-20 p-3 space-y-2.5">
          <div className="flex flex-wrap gap-2 items-center">
            <div className="relative flex-1 min-w-[180px]">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-[var(--muted)]" />
              <input value={filters.q} onChange={(e) => setFilters({ ...filters, q: e.target.value, page: 1 })} placeholder="Search ticket # or title..." className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] pl-9 pr-3 py-1.5 text-sm" />
            </div>
            <select value={filters.category} onChange={(e) => setFilters({ ...filters, category: e.target.value, page: 1 })} className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 text-xs">
              <option value="All">All Categories</option>
              {(data.department?.categories || []).map((c) => <option key={c.name} value={c.name}>{c.name}</option>)}
            </select>
            {[['', 'All'], ['me', 'Assigned to me'], ['unassigned', 'Unassigned']].map(([v, l]) => (
              <button key={l} type="button" onClick={() => setFilters({ ...filters, assigned: v, overdue: '', escalated: '', page: 1 })} className={`rounded-full px-3 py-1 text-xs font-medium cursor-pointer ${filters.assigned === v && !filters.overdue && !filters.escalated ? 'bg-[#4F46E5] text-white' : 'bg-slate-200/70 dark:bg-slate-800 text-[var(--muted)]'}`}>{l}</button>
            ))}
            <button type="button" onClick={() => setFilters((f) => ({ ...f, overdue: f.overdue === 'true' ? '' : 'true', page: 1 }))} className={`rounded-full px-3 py-1 text-xs font-medium cursor-pointer ${filters.overdue === 'true' ? 'bg-red-600 text-white' : 'bg-slate-200/70 dark:bg-slate-800 text-[var(--muted)]'}`}>Overdue</button>
          </div>
          <div className="flex flex-wrap gap-1.5 items-center">
            {statuses.map((s) => <button key={s} type="button" onClick={() => setFilters({ ...filters, status: s, overdue: '', page: 1 })} className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium cursor-pointer ${filters.status === s ? 'bg-teal-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-[var(--muted)]'}`}>{s}</button>)}
            <span className="mx-1 text-[var(--border)]">|</span>
            {priorities.map((p) => <button key={p} type="button" onClick={() => setFilters({ ...filters, priority: p, page: 1 })} className={`rounded-full px-2.5 py-0.5 text-[11px] capitalize font-medium cursor-pointer ${filters.priority === p ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900' : 'bg-slate-100 dark:bg-slate-800 text-[var(--muted)]'}`}>{p}</button>)}
          </div>
        </Card>
        <Card className="overflow-hidden">
          {loading ? <div className="p-4 space-y-2">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-10" />)}</div> : !data.tickets.length ? (
            <p className="p-8 text-center text-sm text-[var(--muted)]">No tickets match these filters.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-slate-800/50 text-[11px] uppercase text-[var(--muted)]">
                  <tr><th className="p-3 w-8"></th><th className="p-3">Ticket #</th><th className="p-3">Title</th><th className="p-3 hidden sm:table-cell">Student</th><th className="p-3">Priority</th><th className="p-3">Status</th><th className="p-3">Deadline</th></tr>
                </thead>
                <tbody>
                  {data.tickets.map((t) => (
                    <tr key={t._id} className="border-t border-[var(--border)] hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                      <td className="p-3"><input type="checkbox" checked={selected.includes(t._id)} onChange={() => toggle(t._id)} className="accent-[#4F46E5]" /></td>
                      <td onClick={() => navigate(`/staff/tickets/${t._id}`)} className="p-3 font-mono font-semibold text-[#4F46E5] cursor-pointer">{t.ticketNo}</td>
                      <td onClick={() => navigate(`/staff/tickets/${t._id}`)} className="p-3 font-medium cursor-pointer max-w-[200px] truncate">{t.title}</td>
                      <td className="p-3 hidden sm:table-cell text-[var(--muted)]">{t.studentId?.name || 'Student'}</td>
                      <td className="p-3"><Badge tone={t.priority}>{t.priority}</Badge></td>
                      <td className="p-3"><Badge>{t.status}</Badge></td>
                      <td className="p-3"><Countdown dueAt={t.dueAt} status={t.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
        {data.totalPages > 1 && (
          <div className="flex justify-end items-center gap-2 text-xs">
            <Button variant="outline" disabled={filters.page <= 1} onClick={() => setFilters((f) => ({ ...f, page: f.page - 1 }))} className="px-3 py-1 text-xs">Prev</Button>
            <span>Page {filters.page} of {data.totalPages}</span>
            <Button variant="outline" disabled={filters.page >= data.totalPages} onClick={() => setFilters((f) => ({ ...f, page: f.page + 1 }))} className="px-3 py-1 text-xs">Next</Button>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};
