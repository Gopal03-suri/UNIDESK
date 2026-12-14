import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { createAnnouncementApi, deleteAnnouncementApi, getAnnouncementsApi, updateAnnouncementApi } from './adminApi';
import { ConfirmDialog } from './components/ConfirmDialog';
import { DataTable } from './components/DataTable';
import { FormModal } from './components/FormModal';

const fields = [
  { name: 'title', label: 'Title', required: true },
  { name: 'body', label: 'Message', type: 'textarea', rows: 4, required: true },
  { name: 'expiresAt', label: 'Expires At (optional)', type: 'date' },
];

export const AnnouncementsPage = () => {
  const [params, setParams] = useSearchParams();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState({ open: false, item: null });
  const [delItem, setDelItem] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try { setRows((await getAnnouncementsApi()).announcements || []); } catch (e) { toast.error(e.message); } finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    if (params.get('new') === '1') {
      setModal({ open: true, item: null });
      setParams({}, { replace: true });
    }
  }, [params, setParams]);

  const save = async (vals) => {
    const body = { ...vals, expiresAt: vals.expiresAt || null };
    try {
      if (modal.item) await updateAnnouncementApi(modal.item._id, body);
      else await createAnnouncementApi(body);
      toast.success(modal.item ? 'Announcement updated' : 'Announcement broadcast');
      setModal({ open: false, item: null });
      load();
    } catch (e) { toast.error(e.message); }
  };

  const remove = async () => {
    try { await deleteAnnouncementApi(delItem._id); toast.success('Announcement deleted'); load(); } catch (e) { toast.error(e.message); }
  };

  const isExpired = (d) => d && new Date(d) < new Date();
  const columns = [
    { key: 'title', label: 'Title', render: (r) => <span className="font-semibold">{r.title}</span> },
    { key: 'body', label: 'Body', render: (r) => <span className="line-clamp-2 max-w-[280px] text-[var(--muted)]">{r.body}</span> },
    { key: 'expiresAt', label: 'Expires', render: (r) => (r.expiresAt ? new Date(r.expiresAt).toLocaleDateString() : 'Never') },
    { key: 'status', label: 'Status', render: (r) => <Badge tone={isExpired(r.expiresAt) ? 'Closed' : 'Resolved'}>{isExpired(r.expiresAt) ? 'Expired' : 'Active'}</Badge> },
    {
      key: 'actions',
      label: 'Actions',
      className: 'text-right',
      render: (r) => (
        <div className="inline-flex gap-1">
          <Button variant="ghost" onClick={() => setModal({ open: true, item: { ...r, expiresAt: r.expiresAt ? r.expiresAt.slice(0, 10) : '' } })} className="px-2 py-1 text-xs"><Pencil className="h-3.5 w-3.5" /></Button>
          <Button variant="ghost" onClick={() => setDelItem(r)} className="px-2 py-1 text-xs text-red-600"><Trash2 className="h-3.5 w-3.5" /></Button>
        </div>
      ),
    },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div><h1 className="text-xl font-bold">Announcements</h1><p className="text-xs text-[var(--muted)]">Broadcast campus notices to students</p></div>
          <Button onClick={() => setModal({ open: true, item: null })} className="text-xs"><Plus className="h-4 w-4" /> Post Announcement</Button>
        </div>
        <DataTable columns={columns} rows={rows} loading={loading} emptyText="No announcements yet." />
        <FormModal open={modal.open} onClose={() => setModal({ open: false, item: null })} title={modal.item ? 'Edit Announcement' : 'Post Announcement'} fields={fields} initialValues={modal.item || {}} onSubmit={save} />
        <ConfirmDialog open={!!delItem} onClose={() => setDelItem(null)} onConfirm={remove} title="Delete Announcement" message={`Delete "${delItem?.title}"?`} confirmLabel="Delete" />
      </div>
    </DashboardLayout>
  );
};
