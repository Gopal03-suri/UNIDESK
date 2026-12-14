import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { AlertTriangle, Building2, GraduationCap, HelpCircle, Megaphone, Plus, Ticket, UserPlus, Users } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart, Pie, PieChart, Tooltip, XAxis, YAxis } from 'recharts';
import { toast } from 'sonner';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Countdown } from '../../components/ui/Countdown';
import { Skeleton } from '../../components/ui/Skeleton';
import { getAdminSummaryApi } from './adminApi';
import { ChartCard } from './components/ChartCard';
import { UniVoiceAdmin } from '../proposals/UniVoiceAdmin';

const CHART_COLORS = ['#4F46E5', '#0D9488', '#6366F1', '#F59E0B', '#10B981', '#EF4444', '#64748B'];
const STAT_CARDS = [
  { key: 'totalTickets', label: 'Total tickets', icon: Ticket, tone: 'text-[#4F46E5] bg-indigo-50 dark:bg-indigo-950/60' },
  { key: 'departments', label: 'Departments', icon: Building2, tone: 'text-teal-600 bg-teal-50 dark:bg-teal-950/60' },
  { key: 'staff', label: 'Staff', icon: Users, tone: 'text-indigo-600 bg-indigo-50 dark:bg-indigo-950/60' },
  { key: 'students', label: 'Students', icon: GraduationCap, tone: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/60' },
  { key: 'overdue', label: 'OVERDUE', icon: AlertTriangle, tone: 'text-red-600 bg-red-50 dark:bg-red-950/60', danger: true },
];
const QUICK_ACTIONS = [
  { label: 'Add Department', icon: Building2, to: '/admin/departments?new=1' },
  { label: 'Add Staff', icon: UserPlus, to: '/admin/users?new=1' },
  { label: 'Post Announcement', icon: Megaphone, to: '/admin/announcements?new=1' },
  { label: 'Add FAQ', icon: HelpCircle, to: '/admin/faqs?new=1' },
];

export const AdminDashboard = () => {
  const navigate = useNavigate();
  const [days, setDays] = useState(30);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try { setData(await getAdminSummaryApi(days)); } catch (e) { toast.error(e.message); } finally { setLoading(false); }
  }, [days]);

  useEffect(() => { load(); }, [load]);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">University overview</h1>
            <p className="text-sm text-[var(--muted)]">Campus-wide SLA, department load, and live operations</p>
          </div>
          <select value={days} onChange={(e) => setDays(Number(e.target.value))} className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#4F46E5]">
            <option value={7}>Last 7 days</option>
            <option value={30}>Last 30 days</option>
            <option value={90}>Last 90 days</option>
          </select>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          {loading ? Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-24" />) : STAT_CARDS.map((s) => {
            const Icon = s.icon;
            return (
              <Card key={s.key} className={`p-4 flex items-center justify-between ${s.danger ? 'border-red-200 dark:border-red-900/60' : ''}`}>
                <div>
                  <p className={`text-xs font-medium ${s.danger ? 'text-red-600 dark:text-red-400 font-semibold' : 'text-[var(--muted)]'}`}>{s.label}</p>
                  <p className={`mt-1 text-2xl font-bold ${s.danger ? 'text-red-600 dark:text-red-400' : ''}`}>{data?.[s.key] ?? 0}</p>
                </div>
                <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${s.tone}`}><Icon className="h-5 w-5" /></span>
              </Card>
            );
          })}
        </div>

        <div className="grid lg:grid-cols-2 gap-5">
          <ChartCard title="Tickets per department" loading={loading} empty={!data?.byDepartment?.length}>
            <BarChart data={data?.byDepartment || []}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: 'var(--muted)' }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: 'var(--muted)' }} />
              <Tooltip />
              <Bar dataKey="count" fill="#4F46E5" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ChartCard>
          <ChartCard title="Status distribution" loading={loading} empty={!data?.byStatus?.length}>
            <PieChart>
              <Pie data={data?.byStatus || []} dataKey="count" nameKey="status" innerRadius={55} outerRadius={85} paddingAngle={2}>
                {(data?.byStatus || []).map((_, i) => <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />)}
              </Pie>
              <Tooltip />
              <Legend wrapperStyle={{ fontSize: 11 }} />
            </PieChart>
          </ChartCard>
        </div>

        <div className="grid lg:grid-cols-2 gap-5">
          <ChartCard title="Tickets per day" subtitle="Last 14 days" loading={loading} empty={!data?.perDay?.length}>
            <LineChart data={data?.perDay || []}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="date" tickFormatter={(d) => d.slice(5)} tick={{ fontSize: 11, fill: 'var(--muted)' }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: 'var(--muted)' }} />
              <Tooltip />
              <Line type="monotone" dataKey="count" stroke="#4F46E5" strokeWidth={2} dot={{ r: 3 }} />
            </LineChart>
          </ChartCard>
          <ChartCard title="Avg resolution time by department" subtitle="Hours" loading={loading} empty={!data?.avgResolutionByDept?.length}>
            <BarChart data={data?.avgResolutionByDept || []} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis type="number" tick={{ fontSize: 11, fill: 'var(--muted)' }} />
              <YAxis type="category" dataKey="name" width={110} tick={{ fontSize: 11, fill: 'var(--muted)' }} />
              <Tooltip />
              <Bar dataKey="hours" fill="#0D9488" radius={[0, 6, 6, 0]} />
            </BarChart>
          </ChartCard>
        </div>

        <div className="grid lg:grid-cols-2 gap-5">
          <Card className="p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold">Overdue tickets</h2>
              <Link to="/admin/tickets?overdue=true" className="text-xs font-medium text-[#4F46E5] hover:underline">View all</Link>
            </div>
            {loading ? <Skeleton className="h-40" /> : !data?.overdueList?.length ? (
              <p className="py-6 text-center text-xs text-[var(--muted)]">No overdue tickets.</p>
            ) : (
              <div className="divide-y divide-[var(--border)]">
                {data.overdueList.map((t) => (
                  <div key={t._id} onClick={() => navigate(`/admin/tickets?q=${t.ticketNo}`)} className="py-2.5 flex items-center justify-between gap-3 text-xs cursor-pointer hover:bg-slate-50/70 dark:hover:bg-slate-800/40 rounded-lg px-2">
                    <div className="min-w-0">
                      <p className="font-medium truncate">{t.ticketNo} · {t.title}</p>
                      <p className="text-[var(--muted)] truncate">{t.departmentId?.name} · {t.isAnonymous ? 'Anonymous' : t.studentId?.name}</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0"><Badge>{t.status}</Badge><Countdown dueAt={t.dueAt} status={t.status} /></div>
                  </div>
                ))}
              </div>
            )}
          </Card>

          <Card className="p-5 space-y-3">
            <h2 className="text-sm font-semibold">Recent activity</h2>
            {loading ? <Skeleton className="h-40" /> : !data?.recentActivity?.length ? (
              <p className="py-6 text-center text-xs text-[var(--muted)]">No recent admin activity.</p>
            ) : (
              <div className="divide-y divide-[var(--border)]">
                {data.recentActivity.map((a) => (
                  <div key={a._id} className="py-2 flex items-center justify-between gap-2 text-xs">
                    <div className="min-w-0">
                      <span className="font-semibold">{a.userId?.name || 'Admin'}</span>{' '}
                      <span className="text-[var(--muted)]">{a.action.replace(/_/g, ' ').toLowerCase()}</span>{' '}
                      <span className="font-mono text-[11px]">{a.entity}</span>
                    </div>
                    <span className="text-[var(--muted)] shrink-0">{new Date(a.at).toLocaleString()}</span>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>

        <Card className="p-4 flex flex-wrap items-center gap-3">
          <span className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)] mr-2">Quick Actions</span>
          {QUICK_ACTIONS.map((q) => {
            const Icon = q.icon;
            return (
              <Button key={q.label} variant="outline" onClick={() => navigate(q.to)} className="text-xs py-2">
                <Plus className="h-3.5 w-3.5" /><Icon className="h-3.5 w-3.5" /> {q.label}
              </Button>
            );
          })}
        </Card>
        <UniVoiceAdmin />
      </div>
    </DashboardLayout>
  );
};
