import { useCallback, useEffect, useState } from 'react';
import { Download, Settings, X } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, Line, LineChart, Tooltip, XAxis, YAxis } from 'recharts';
import { toast } from 'sonner';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { connectSocket } from '../../lib/axios';
import { ChartCard } from '../admin/components/ChartCard';
import { FormModal } from '../admin/components/FormModal';
import { downloadHodCsvApi, getHodSummaryApi, updateHodSettingsApi } from './hodApi';

const settingsFields = [
  { name: 'officeHours', label: 'Office Hours', required: true },
  { name: 'room', label: 'Room' },
];

export const DeptReportsPage = () => {
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [cats, setCats] = useState([]);

  const load = useCallback(async () => {
    try { setSummary(await getHodSummaryApi()); } catch (e) { toast.error(e.message); } finally { setLoading(false); }
  }, []);

  useEffect(() => {
    load();
    const socket = connectSocket();
    socket?.on('ticket-updated', load);
    return () => socket?.disconnect();
  }, [load]);

  const exportCsv = async () => {
    setDownloading(true);
    try {
      await downloadHodCsvApi({ from: from || undefined, to: to || undefined });
      toast.success('Department CSV downloaded');
    } catch (e) { toast.error(e.message); } finally { setDownloading(false); }
  };

  const openSettings = () => {
    setCats((summary?.department?.categories || []).map((c) => ({ ...c })));
    setEditOpen(true);
  };

  const saveSettings = async (vals) => {
    const categories = cats.filter((c) => c.name.trim()).map((c) => ({ name: c.name.trim(), slaHours: Number(c.slaHours) || 48 }));
    try {
      await updateHodSettingsApi({ ...vals, categories });
      toast.success('Department settings updated');
      setEditOpen(false);
      load();
    } catch (e) { toast.error(e.message); }
  };

  return (
    <DashboardLayout>
      <div className="space-y-5">
        <div>
          <h1 className="text-xl font-bold">Department Reports & Settings</h1>
          <p className="text-xs text-[var(--muted)]">Export department tickets and configure SLA hours</p>
        </div>
        <Card className="p-4 flex flex-wrap items-end gap-3">
          <div><label className="block text-xs text-[var(--muted)] mb-1">From</label><input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm" /></div>
          <div><label className="block text-xs text-[var(--muted)] mb-1">To</label><input type="date" value={to} onChange={(e) => setTo(e.target.value)} className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm" /></div>
          <Button onClick={exportCsv} loading={downloading} className="text-xs"><Download className="h-4 w-4" /> Download CSV</Button>
        </Card>
        <div className="grid lg:grid-cols-2 gap-4">
          <ChartCard title="Top problem categories" height={220} loading={loading} empty={!summary?.topCategories?.length}>
            <BarChart data={summary?.topCategories || []}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="name" tick={{ fontSize: 10, fill: 'var(--muted)' }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 10, fill: 'var(--muted)' }} />
              <Tooltip />
              <Bar dataKey="count" fill="#4F46E5" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ChartCard>
          <ChartCard title="Rating trend (8 weeks)" height={220} loading={loading} empty={!summary?.ratingTrend?.length}>
            <LineChart data={summary?.ratingTrend || []}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="week" tick={{ fontSize: 10, fill: 'var(--muted)' }} />
              <YAxis domain={[0, 5]} tick={{ fontSize: 10, fill: 'var(--muted)' }} />
              <Tooltip />
              <Line type="monotone" dataKey="avgRating" stroke="#0D9488" strokeWidth={2} />
            </LineChart>
          </ChartCard>
        </div>
        <Card className="p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1.5 text-xs">
            <h2 className="text-sm font-semibold">{summary?.department?.name || 'Department'} Settings</h2>
            <p className="text-[var(--muted)]">Office Hours: {summary?.department?.officeHours || '—'} · Room: {summary?.department?.room || '—'}</p>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {(summary?.department?.categories || []).map((c) => <Badge key={c.name} tone="Assigned">{c.name}: {c.slaHours}h</Badge>)}
            </div>
          </div>
          <Button variant="outline" onClick={openSettings} className="text-xs"><Settings className="h-4 w-4" /> Edit Settings</Button>
        </Card>
      </div>
      <FormModal open={editOpen} onClose={() => setEditOpen(false)} title="Edit Department Settings" fields={settingsFields} initialValues={{ officeHours: summary?.department?.officeHours || '', room: summary?.department?.room || '' }} onSubmit={saveSettings}>
        <div className="space-y-2 pt-1">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Category SLA Hours</span>
            <button type="button" onClick={() => setCats((c) => [...c, { name: '', slaHours: 48 }])} className="text-xs font-medium text-[#4F46E5] hover:underline cursor-pointer">+ Add</button>
          </div>
          {cats.map((c, i) => (
            <div key={i} className="flex gap-2 items-center">
              <input value={c.name} onChange={(e) => setCats((arr) => arr.map((x, idx) => (idx === i ? { ...x, name: e.target.value } : x)))} className="flex-1 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs" />
              <input type="number" min={1} value={c.slaHours} onChange={(e) => setCats((arr) => arr.map((x, idx) => (idx === i ? { ...x, slaHours: e.target.value } : x)))} className="w-20 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs" />
              {cats.length > 1 && <button type="button" onClick={() => setCats((arr) => arr.filter((_, idx) => idx !== i))} className="p-1 text-red-500 cursor-pointer"><X className="h-4 w-4" /></button>}
            </div>
          ))}
        </div>
      </FormModal>
    </DashboardLayout>
  );
};
