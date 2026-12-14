import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { ArrowRightLeft, Search } from 'lucide-react';
import { toast } from 'sonner';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Countdown } from '../../components/ui/Countdown';
import { getAdminTicketsApi, getDepartmentsApi, getUsersApi, reassignTicketApi } from './adminApi';
import { DataTable } from './components/DataTable';
import { FormModal } from './components/FormModal';

const STATUSES = ['All', 'Open', 'Assigned', 'In Progress', 'Waiting for Student', 'Visit Required', 'Resolved', 'Closed'];

export const AllTicketsPage = () => {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [q, setQ] = useState(params.get('q') || '');
  const [departmentId, setDepartmentId] = useState('All');
  const [status, setStatus] = useState('All');
  const [overdue, setOverdue] = useState(params.get('overdue') === 'true');
  const [page, setPage] = useState(1);
  const [data, setData] = useState({ tickets: [], totalPages: 1 });
  const [depts, setDepts] = useState([]);
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reassign, setReassign] = useState(null);
  const [selDept, setSelDept] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setData(await getAdminTicketsApi({ q, departmentId, status, overdue: overdue ? 'true' : '', page }));
    } catch (e) { toast.error(e.message); } finally { setLoading(false); }
  }, [q, departmentId, status, overdue, page]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    getDepartmentsApi().then((d) => setDepts(d.departments || [])).catch(() => {});
    Promise.all([getUsersApi({ role: 'staff', all: 'true' }), getUsersApi({ role: 'hod', all: 'true' })])
      .then(([s, h]) => setStaff([...(s.users || []), ...(h.users || [])]))
      .catch(() => {});
  }, []);

  const deptStaff = staff.filter((u) => (u.department?._id || u.department) === selDept && u.isActive);
  const modalFields = [
    { name: 'departmentId', label: 'Department', type: 'select', required: true, options: depts.map((d) => ({ value: d._id, label: d.name })) },
    { name: 'assignedTo', label: 'Assign Staff (optional)', type: 'select', options: [{ value: '', label: 'Unassigned (Open queue)' }, ...deptStaff.map((u) => ({ value: u._id, label: `${u.name} (${u.role})` }))] },
  ];

  const handleReassign = async (vals) => {
    try {
      await reassignTicketApi(reassign._id, { departmentId: vals.departmentId, assignedTo: vals.assignedTo || null });
      toast.success('Ticket reassigned');
      setReassign(null);
      load();
    } catch (e) { toast.error(e.message); }
  };

  const columns = [
    { key: 'ticketNo', label: 'Ticket #', render: (r) => <span className="font-mono font-medium">{r.ticketNo}</span> },
    { key: 'title', label: 'Title', render: (r) => <span className="font-medium line-clamp-1 max-w-[200px]">{r.title}</span> },
    { key: 'departmentId', label: 'Department', render: (r) => r.departmentId?.name || '—' },
    { key: 'studentId', label: 'Student', render: (r) => (r.isAnonymous ? 'Anonymous' : r.studentId?.name || '—') },
    { key: 'assignedTo', label: 'Assignee', render: (r) => r.assignedTo?.name || 'Unassigned' },
    { key: 'status', label: 'Status', render: (r) => <Badge>{r.status}</Badge> },
    { key: 'dueAt', label: 'SLA', render: (r) => <Countdown dueAt={r.dueAt} status={r.status} /> },
    {
      key: 'actions',
      label: 'Action',
      className: 'text-right',
      render: (r) => (
        <Button
          variant="ghost"
          onClick={(e) => { e.stopPropagation(); setSelDept(r.departmentId?._id || ''); setReassign(r); }}
          className="px-2 py-1 text-xs"
        >
          <ArrowRightLeft className="h-3.5 w-3.5" /> Reassign
        </Button>
      ),
    },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-4">
        <div><h1 className="text-xl font-bold">All Tickets</h1><p className="text-xs text-[var(--muted)]">Click any row to inspect details or reassign across departments</p></div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-[var(--muted)]" />
            <input value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} placeholder="Search ticket # or title..." className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] pl-9 pr-3 py-2 text-sm" />
          </div>
          <select value={departmentId} onChange={(e) => { setDepartmentId(e.target.value); setPage(1); }} className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm">
            <option value="All">All Departments</option>
            {depts.map((d) => <option key={d._id} value={d._id}>{d.name}</option>)}
          </select>
          <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm">
            {STATUSES.map((s) => <option key={s} value={s}>{s === 'All' ? 'All Statuses' : s}</option>)}
          </select>
          <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer">
            <input type="checkbox" checked={overdue} onChange={(e) => { setOverdue(e.target.checked); setPage(1); }} className="rounded" /> Overdue only
          </label>
        </div>
        <DataTable columns={columns} rows={data.tickets} loading={loading} onRowClick={(r) => navigate(`/admin/tickets/${r._id}`)} page={page} totalPages={data.totalPages} onPageChange={setPage} />
        <FormModal
          open={!!reassign}
          onClose={() => setReassign(null)}
          title={`Reassign ${reassign?.ticketNo || ''}`}
          fields={modalFields}
          initialValues={{ departmentId: reassign?.departmentId?._id || '', assignedTo: reassign?.assignedTo?._id || '' }}
          onValuesChange={(vals, key) => { if (key === 'departmentId') setSelDept(vals.departmentId); }}
          onSubmit={handleReassign}
        />
      </div>
    </DashboardLayout>
  );
};
