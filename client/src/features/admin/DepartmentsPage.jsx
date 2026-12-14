import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router';
import { Pencil, Plus, Trash2, X } from 'lucide-react';
import { toast } from 'sonner';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { PROGRAMS } from '../../components/ui/ProgramDepartmentSelect';
import { createDepartmentApi, deleteDepartmentApi, getDepartmentsApi, updateDepartmentApi } from './adminApi';
import { ConfirmDialog } from './components/ConfirmDialog';
import { DataTable } from './components/DataTable';
import { FormModal } from './components/FormModal';

const fields = [
  { name: 'program', label: 'Program (optional)', type: 'select', options: [{ value: '', label: 'None / General Service' }, ...PROGRAMS.map((p) => ({ value: p, label: p }))] },
  { name: 'name', label: 'Department Name', required: true, placeholder: 'e.g. AI/ML or Academics & Exams' },
  { name: 'email', label: 'Email', type: 'email', placeholder: 'dept@university.edu' },
  { name: 'officeHours', label: 'Office Hours', placeholder: 'Mon–Fri, 9:00 AM – 5:00 PM' },
  { name: 'room', label: 'Room', placeholder: 'Block A, Room 102' },
];

export const DepartmentsPage = () => {
  const [params, setParams] = useSearchParams();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState({ open: false, item: null });
  const [cats, setCats] = useState([{ name: '', slaHours: 48 }]);
  const [delItem, setDelItem] = useState(null);

  const load = useCallback(async () => {
    try { setRows((await getDepartmentsApi()).departments || []); } catch (e) { toast.error(e.message); } finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    if (params.get('new') === '1') {
      openForm(null);
      setParams({}, { replace: true });
    }
  }, [params, setParams]);

  const openForm = (item) => {
    setCats(item?.categories?.length ? item.categories.map((c) => ({ ...c })) : [{ name: '', slaHours: 48 }]);
    setModal({ open: true, item });
  };

  const save = async (vals) => {
    const categories = cats.filter((c) => c.name.trim()).map((c) => ({ name: c.name.trim(), slaHours: Number(c.slaHours) || 48 }));
    try {
      if (modal.item) await updateDepartmentApi(modal.item._id, { ...vals, categories });
      else await createDepartmentApi({ ...vals, categories });
      toast.success(modal.item ? 'Department updated' : 'Department created');
      setModal({ open: false, item: null });
      load();
    } catch (e) { toast.error(e.message); }
  };

  const remove = async () => {
    try {
      await deleteDepartmentApi(delItem._id);
      toast.success('Department deleted');
      load();
    } catch (e) { toast.error(e.message); }
  };

  const columns = [
    { key: 'program', label: 'Program', render: (r) => r.program || '—' },
    { key: 'name', label: 'Name', render: (r) => <span className="font-semibold">{r.name}</span> },
    { key: 'email', label: 'Email' },
    { key: 'room', label: 'Room' },
    { key: 'officeHours', label: 'Office Hours' },
    { key: 'categories', label: 'Categories', render: (r) => <div className="flex flex-wrap gap-1">{(r.categories || []).map((c) => <Badge key={c.name} tone="Assigned">{c.name} ({c.slaHours}h)</Badge>)}</div> },
    {
      key: 'actions',
      label: 'Actions',
      className: 'text-right',
      render: (r) => (
        <div className="inline-flex gap-1">
          <Button variant="ghost" onClick={() => openForm(r)} className="px-2 py-1 text-xs"><Pencil className="h-3.5 w-3.5" /></Button>
          <Button variant="ghost" onClick={() => setDelItem(r)} className="px-2 py-1 text-xs text-red-600"><Trash2 className="h-3.5 w-3.5" /></Button>
        </div>
      ),
    },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div><h1 className="text-xl font-bold">Departments</h1><p className="text-xs text-[var(--muted)]">Manage campus departments and category SLAs</p></div>
          <Button onClick={() => openForm(null)} className="text-xs"><Plus className="h-4 w-4" /> Add Department</Button>
        </div>
        <DataTable columns={columns} rows={rows} loading={loading} emptyText="No departments found." />
        <FormModal open={modal.open} onClose={() => setModal({ open: false, item: null })} title={modal.item ? 'Edit Department' : 'Add Department'} fields={fields} initialValues={modal.item || { officeHours: 'Mon–Fri, 9:00 AM – 5:00 PM' }} onSubmit={save}>
          <div className="space-y-2 pt-1">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Categories & SLA (hrs)</span>
              <button type="button" onClick={() => setCats((c) => [...c, { name: '', slaHours: 48 }])} className="text-xs font-medium text-[#4F46E5] hover:underline cursor-pointer">+ Add Category</button>
            </div>
            {cats.map((c, i) => (
              <div key={i} className="flex gap-2 items-center">
                <input value={c.name} onChange={(e) => setCats((arr) => arr.map((x, idx) => (idx === i ? { ...x, name: e.target.value } : x)))} placeholder="Category name" className="flex-1 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs" />
                <input type="number" min={1} value={c.slaHours} onChange={(e) => setCats((arr) => arr.map((x, idx) => (idx === i ? { ...x, slaHours: e.target.value } : x)))} className="w-20 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs" />
                {cats.length > 1 && <button type="button" onClick={() => setCats((arr) => arr.filter((_, idx) => idx !== i))} className="p-1 text-red-500 cursor-pointer"><X className="h-4 w-4" /></button>}
              </div>
            ))}
          </div>
        </FormModal>
        <ConfirmDialog open={!!delItem} onClose={() => setDelItem(null)} onConfirm={remove} title="Delete Department" message={`Delete "${delItem?.name}"? Blocked if tickets exist.`} confirmLabel="Delete" />
      </div>
    </DashboardLayout>
  );
};
