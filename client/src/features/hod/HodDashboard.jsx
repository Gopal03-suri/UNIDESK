import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { AlertOctagon, Clock, Flame, Star, Ticket } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, Line, LineChart, Tooltip, XAxis, YAxis } from 'recharts';
import { toast } from 'sonner';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { Card } from '../../components/ui/Card';
import { Skeleton } from '../../components/ui/Skeleton';
import { connectSocket } from '../../lib/axios';
import { ChartCard } from '../admin/components/ChartCard';
import { formatDept, getUser } from '../auth/authApi';
import { getStaffTicketsApi } from '../staff/staffApi';
import { TicketRow } from '../student/components/RecentTicketsCard';
import { EscalatedRow } from './components/EscalatedRow';
import { ReassignModal } from './components/ReassignModal';
import { WorkloadChart } from './components/WorkloadChart';
import { getHodEscalatedApi, getHodSummaryApi } from './hodApi';
import { UniVoiceHod } from '../proposals/UniVoiceHod';

const STATS = [
  { key: 'deptTotal', label: 'Dept total', icon: Ticket, to: '/staff/tickets', cls: 'text-[#4F46E5] bg-indigo-50 dark:bg-indigo-950/60' },
  { key: 'escalated', label: 'ESCALATED', icon: Flame, to: '/hod/escalations', cls: 'text-red-600 bg-red-50 dark:bg-red-950/60', text: 'text-red-600 dark:text-red-400', border: 'border-red-200 dark:border-red-900/60' },
  { key: 'overdue', label: 'OVERDUE', icon: AlertOctagon, to: '/staff/tickets?overdue=true', cls: 'text-orange-600 bg-orange-50 dark:bg-orange-950/60', text: 'text-orange-600 dark:text-orange-400', border: 'border-orange-200 dark:border-orange-900/60' },
  { key: 'avgResolutionHours', label: 'Avg resolution', suffix: 'h', icon: Clock, to: '/hod/reports', cls: 'text-teal-600 bg-teal-50 dark:bg-teal-950/60' },
  { key: 'avgRating', label: 'Avg rating', suffix: ' / 5', icon: Star, to: '/hod/reports', cls: 'text-amber-600 bg-amber-50 dark:bg-amber-950/60' },
];

export const HodDashboard = () => {
  const navigate = useNavigate();
  const user = getUser();
  const [summary, setSummary] = useState(null);
  const [escalated, setEscalated] = useState([]);
  const [myTickets, setMyTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reassign, setReassign] = useState(null);

  const load = useCallback(async () => {
    try {
      const [s, e, m] = await Promise.all([getHodSummaryApi(), getHodEscalatedApi(1), getStaffTicketsApi({ assigned: 'me' })]);
      setSummary(s);
      setEscalated((e.tickets || []).slice(0, 5));
      setMyTickets((m.tickets || []).slice(0, 6));
    } catch (err) { toast.error(err.message); } finally { setLoading(false); }
  }, []);

  useEffect(() => {
    load();
    const socket = connectSocket();
    socket?.on('ticket-updated', load);
    return () => socket?.disconnect();
  }, [load]);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Hello, {user?.name || 'HOD'}</h1>
          <p className="text-sm text-[var(--muted)]">{formatDept(user?.departmentId || user?.department) || summary?.department?.name || 'Department Head'}</p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          {loading ? Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-24" />) : STATS.map((s) => {
            const Icon = s.icon;
            return (
              <Card key={s.key} onClick={() => navigate(s.to)} className={`p-4 flex items-center justify-between cursor-pointer hover:shadow-md transition ${s.border || ''}`}>
                <div>
                  <p className={`text-xs font-medium ${s.text || 'text-[var(--muted)]'}`}>{s.label}</p>
                  <p className={`mt-1 text-2xl font-bold ${s.text || ''}`}>{summary?.[s.key] ?? 0}{s.suffix || ''}</p>
                </div>
                <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${s.cls}`}><Icon className="h-5 w-5" /></span>
              </Card>
            );
          })}
        </div>

        <div className="grid lg:grid-cols-2 gap-5">
          <WorkloadChart workload={summary?.workload} loading={loading} />
          <ChartCard title="Top problem categories" loading={loading} empty={!summary?.topCategories?.length}>
            <BarChart data={summary?.topCategories || []}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: 'var(--muted)' }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: 'var(--muted)' }} />
              <Tooltip />
              <Bar dataKey="count" fill="#4F46E5" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ChartCard>
        </div>

        <div className="grid lg:grid-cols-2 gap-5">
          <Card className="p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold">Escalated tickets</h2>
              <Link to="/hod/escalations" className="text-xs font-medium text-[#4F46E5] hover:underline">View all</Link>
            </div>
            {loading ? <Skeleton className="h-44" /> : !escalated.length ? (
              <p className="py-10 text-center text-xs text-[var(--muted)]">No escalations - team is on track</p>
            ) : (
              <div className="divide-y divide-[var(--border)]">
                {escalated.map((t) => <EscalatedRow key={t._id} ticket={t} onReassign={setReassign} onNudged={load} />)}
              </div>
            )}
          </Card>
          <ChartCard title="Rating trend" subtitle="Last 8 weeks" loading={loading} empty={!summary?.ratingTrend?.length}>
            <LineChart data={summary?.ratingTrend || []}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="week" tick={{ fontSize: 11, fill: 'var(--muted)' }} />
              <YAxis domain={[0, 5]} tick={{ fontSize: 11, fill: 'var(--muted)' }} />
              <Tooltip />
              <Line type="monotone" dataKey="avgRating" stroke="#0D9488" strokeWidth={2} dot={{ r: 3 }} />
            </LineChart>
          </ChartCard>
        </div>

        <ChartCard title="Tickets per day" subtitle="Last 14 days" height={200} loading={loading} empty={!summary?.perDay?.length}>
          <LineChart data={summary?.perDay || []}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
            <XAxis dataKey="date" tickFormatter={(d) => d.slice(5)} tick={{ fontSize: 11, fill: 'var(--muted)' }} />
            <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: 'var(--muted)' }} />
            <Tooltip />
            <Line type="monotone" dataKey="count" stroke="#4F46E5" strokeWidth={2} dot={{ r: 3 }} />
          </LineChart>
        </ChartCard>

        <Card className="overflow-hidden">
          <div className="flex items-center justify-between px-5 py-3.5 border-b border-[var(--border)]">
            <h2 className="text-sm font-semibold">My tickets</h2>
            <Link to="/staff/tickets?assigned=me" className="text-xs font-medium text-[#4F46E5] hover:underline">View all</Link>
          </div>
          {loading ? <div className="p-4"><Skeleton className="h-32" /></div> : !myTickets.length ? (
            <p className="p-6 text-center text-xs text-[var(--muted)]">No tickets assigned to you.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="hidden md:table-header-group bg-slate-50 dark:bg-slate-800/50 text-[11px] uppercase text-[var(--muted)]">
                  <tr><th className="px-4 py-2">Ticket #</th><th className="px-4 py-2">Title</th><th className="px-4 py-2">Department</th><th className="px-4 py-2">Progress</th><th className="px-4 py-2">Status</th><th className="px-4 py-2">SLA</th><th className="px-4 py-2 text-right">Action</th></tr>
                </thead>
                <tbody>{myTickets.map((t) => <TicketRow key={t._id} ticket={t} basePath="/staff/tickets" />)}</tbody>
              </table>
            </div>
          )}
        </Card>
        <UniVoiceHod />
      </div>
      <ReassignModal open={!!reassign} onClose={() => setReassign(null)} ticket={reassign} onReassigned={load} />
    </DashboardLayout>
  );
};
