import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router';
import { Building2, KeyRound, Power, Search, UserPlus } from 'lucide-react';
import { toast } from 'sonner';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { formatDept, getUser } from '../auth/authApi';
import { assignUserDepartmentApi, createUserApi, getDepartmentsApi, getUsersApi, resetUserPasswordApi, toggleUserActiveApi } from './adminApi';
import { ConfirmDialog } from './components/ConfirmDialog';
import { DataTable } from './components/DataTable';
import { FormModal } from './components/FormModal';

export const UsersPage = () => {
  const me = getUser();
  const [params, setParams] = useSearchParams();
  const [role, setRole] = useState('All');
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const [data, setData] = useState({ users: [], totalPages: 1 });
  const [depts, setDepts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [addOpen, setAddOpen] = useState(false);
  const [deptUser, setDeptUser] = useState(null);
  const [confirm, setConfirm] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try { setData(await getUsersApi({ role, q, page })); } catch (e) { toast.error(e.message); } finally { setLoading(false); }
  }, [role, q, page]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => { getDepartmentsApi().then((d) => setDepts(d.departments || [])).catch(() => {}); }, []);
  useEffect(() => {
    if (params.get('new') === '1') {
      setAddOpen(true);
      setParams({}, { replace: true });
    }
  }, [params, setParams]);

  const deptOptions = [{ value: '', label: 'Select department' }, ...depts.map((d) => ({ value: d._id, label: formatDept(d) }))];

  const fields = [
    { name: 'name', label: 'Full Name', required: true },
    { name: 'email', label: 'Email', type: 'email', required: true },
    { name: 'phone', label: 'Phone', placeholder: '+91...' },
    { name: 'role', label: 'Role', type: 'select', required: true, options: [{ value: 'staff', label: 'Staff' }, { value: 'hod', label: 'HOD' }] },
    { name: 'departmentId', label: 'Department', type: 'select', required: true, options: deptOptions },
  ];

  const createStaff = async (vals) => {
    try {
      await createUserApi(vals);
      toast.success('Staff account created & temporary password emailed');
      setAddOpen(false);
      load();
    } catch (e) { toast.error(e.message); }
  };

  const assignDept = async (vals) => {
    try {
      await assignUserDepartmentApi(deptUser._id, vals.departmentId);
      toast.success('Department updated');
      setDeptUser(null);
      load();
    } catch (e) { toast.error(e.message); }
  };

  const runConfirm = async () => {
    try {
      if (confirm.type === 'toggle') {
        await toggleUserActiveApi(confirm.user._id);
        toast.success(`User ${confirm.user.isActive ? 'deactivated' : 'activated'}`);
        load();
      } else {
        await resetUserPasswordApi(confirm.user._id);
        toast.success('Temporary password emailed');
      }
    } catch (e) { toast.error(e.message); }
  };

  const columns = [
    { key: 'name', label: 'Name', render: (r) => <span className="font-semibold">{r.name}</span> },
    { key: 'email', label: 'Email' },
    { key: 'role', label: 'Role', render: (r) => <Badge tone="Assigned" className="capitalize">{r.role}</Badge> },
    { key: 'department', label: 'Department', render: (r) => formatDept(r.departmentId || r.department) || '—' },
    { key: 'isActive', label: 'Status', render: (r) => <Badge tone={r.isActive ? 'Resolved' : 'high'}>{r.isActive ? 'Active' : 'Inactive'}</Badge> },
    {
      key: 'actions',
      label: 'Actions',
      className: 'text-right',
      render: (r) => (
        <div className="inline-flex gap-1">
          {['staff', 'hod'].includes(r.role) && (
            <Button variant="ghost" onClick={() => setDeptUser(r)} className="px-2 py-1 text-xs" title="Assign Department">
              <Building2 className="h-3.5 w-3.5 text-teal-600" />
            </Button>
          )}
          {r._id !== me?.id && (
            <Button variant="ghost" onClick={() => setConfirm({ type: 'toggle', user: r })} className="px-2 py-1 text-xs" title={r.isActive ? 'Deactivate' : 'Activate'}>
              <Power className={`h-3.5 w-3.5 ${r.isActive ? 'text-amber-600' : 'text-emerald-600'}`} />
            </Button>
          )}
          {r.email && (
            <Button variant="ghost" onClick={() => setConfirm({ type: 'reset', user: r })} className="px-2 py-1 text-xs" title="Reset password">
              <KeyRound className="h-3.5 w-3.5 text-[#4F46E5]" />
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div><h1 className="text-xl font-bold">Users</h1><p className="text-xs text-[var(--muted)]">Manage students, staff, and HOD accounts</p></div>
          <Button onClick={() => setAddOpen(true)} className="text-xs"><UserPlus className="h-4 w-4" /> Add Staff / HOD</Button>
        </div>
        <div className="flex flex-wrap gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-[var(--muted)]" />
            <input value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} placeholder="Search name, email, enrollment..." className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] pl-9 pr-3 py-2 text-sm" />
          </div>
          <select value={role} onChange={(e) => { setRole(e.target.value); setPage(1); }} className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm">
            {['All', 'student', 'staff', 'hod', 'admin'].map((r) => <option key={r} value={r}>{r === 'All' ? 'All Roles' : r.toUpperCase()}</option>)}
          </select>
        </div>
        <DataTable columns={columns} rows={data.users} loading={loading} page={page} totalPages={data.totalPages} onPageChange={setPage} />
        <FormModal open={addOpen} onClose={() => setAddOpen(false)} title="Add Staff / HOD" fields={fields} initialValues={{ role: 'staff' }} submitLabel="Create Account" onSubmit={createStaff} />
        <FormModal
          open={!!deptUser}
          onClose={() => setDeptUser(null)}
          title={`Assign Department — ${deptUser?.name || ''}`}
          fields={[{ name: 'departmentId', label: 'Department', type: 'select', required: true, options: deptOptions }]}
          initialValues={{ departmentId: deptUser?.departmentId?._id || deptUser?.department?._id || '' }}
          submitLabel="Save Department"
          onSubmit={assignDept}
        />
        <ConfirmDialog
          open={!!confirm}
          onClose={() => setConfirm(null)}
          onConfirm={runConfirm}
          danger={confirm?.type === 'toggle' && confirm?.user?.isActive}
          title={confirm?.type === 'toggle' ? (confirm.user.isActive ? 'Deactivate User' : 'Activate User') : 'Reset Password'}
          message={confirm?.type === 'toggle' ? `${confirm.user.isActive ? 'Deactivate' : 'Activate'} ${confirm.user.name}?` : `Send a new temporary password to ${confirm?.user?.email}?`}
        />
      </div>
    </DashboardLayout>
  );
};
