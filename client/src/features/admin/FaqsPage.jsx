import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router';
import { Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { createFaqApi, deleteFaqApi, getDepartmentsApi, getFaqsApi, updateFaqApi } from './adminApi';
import { ConfirmDialog } from './components/ConfirmDialog';
import { DataTable } from './components/DataTable';
import { FormModal } from './components/FormModal';

export const FaqsPage = () => {
  const [params, setParams] = useSearchParams();
  const [q, setQ] = useState('');
  const [rows, setRows] = useState([]);
  const [depts, setDepts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState({ open: false, item: null });
  const [delItem, setDelItem] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try { setRows((await getFaqsApi(q)).faqs || []); } catch (e) { toast.error(e.message); } finally { setLoading(false); }
  }, [q]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => { getDepartmentsApi().then((d) => setDepts(d.departments || [])).catch(() => {}); }, []);
  useEffect(() => {
    if (params.get('new') === '1') {
      setModal({ open: true, item: null });
      setParams({}, { replace: true });
    }
  }, [params, setParams]);

  const fields = [
    { name: 'question', label: 'Question', required: true },
    { name: 'answer', label: 'Answer', type: 'textarea', rows: 4, required: true },
    { name: 'departmentId', label: 'Department (optional)', type: 'select', options: [{ value: '', label: 'General' }, ...depts.map((d) => ({ value: d._id, label: d.name }))] },
    { name: 'tags', label: 'Tags (comma separated)', placeholder: 'wifi, login, portal' },
  ];

  const save = async (vals) => {
    const body = { ...vals, departmentId: vals.departmentId || null, tags: String(vals.tags || '').split(',').map((t) => t.trim()).filter(Boolean) };
    try {
      if (modal.item) await updateFaqApi(modal.item._id, body);
      else await createFaqApi(body);
      toast.success(modal.item ? 'FAQ updated' : 'FAQ added');
      setModal({ open: false, item: null });
      load();
    } catch (e) { toast.error(e.message); }
  };

  const remove = async () => {
    try { await deleteFaqApi(delItem._id); toast.success('FAQ deleted'); load(); } catch (e) { toast.error(e.message); }
  };

  const columns = [
    { key: 'question', label: 'Question', render: (r) => <span className="font-semibold">{r.question}</span> },
    { key: 'answer', label: 'Answer', render: (r) => <span className="line-clamp-2 max-w-[260px] text-[var(--muted)]">{r.answer}</span> },
    { key: 'departmentId', label: 'Department', render: (r) => r.departmentId?.name || 'General' },
    { key: 'tags', label: 'Tags', render: (r) => <div className="flex flex-wrap gap-1">{(r.tags || []).map((t) => <Badge key={t} tone="low">{t}</Badge>)}</div> },
    {
      key: 'actions',
      label: 'Actions',
      className: 'text-right',
      render: (r) => (
        <div className="inline-flex gap-1">
          <Button variant="ghost" onClick={() => setModal({ open: true, item: { ...r, departmentId: r.departmentId?._id || '', tags: (r.tags || []).join(', ') } })} className="px-2 py-1 text-xs"><Pencil className="h-3.5 w-3.5" /></Button>
          <Button variant="ghost" onClick={() => setDelItem(r)} className="px-2 py-1 text-xs text-red-600"><Trash2 className="h-3.5 w-3.5" /></Button>
        </div>
      ),
    },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div><h1 className="text-xl font-bold">FAQs</h1><p className="text-xs text-[var(--muted)]">Manage student Help & chatbot knowledge base</p></div>
          <Button onClick={() => setModal({ open: true, item: null })} className="text-xs"><Plus className="h-4 w-4" /> Add FAQ</Button>
        </div>
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-[var(--muted)]" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search FAQs..." className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] pl-9 pr-3 py-2 text-sm" />
        </div>
        <DataTable columns={columns} rows={rows} loading={loading} emptyText="No FAQs yet." />
        <FormModal open={modal.open} onClose={() => setModal({ open: false, item: null })} title={modal.item ? 'Edit FAQ' : 'Add FAQ'} fields={fields} initialValues={modal.item || {}} onSubmit={save} />
        <ConfirmDialog open={!!delItem} onClose={() => setDelItem(null)} onConfirm={remove} title="Delete FAQ" message={`Delete "${delItem?.question}"?`} confirmLabel="Delete" />
      </div>
    </DashboardLayout>
  );
};
