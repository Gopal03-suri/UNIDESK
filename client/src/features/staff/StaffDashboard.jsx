import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { Award, Calendar, Check, Clock, MessageSquare } from 'lucide-react';
import { toast } from 'sonner';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Countdown } from '../../components/ui/Countdown';
import { Skeleton } from '../../components/ui/Skeleton';
import { connectSocket } from '../../lib/axios';
import { getUser } from '../auth/authApi';
import { OverdueList } from './components/OverdueList';
import { QueueCard } from './components/QueueCard';
import { StaffStats } from './components/StaffStats';
import { checkInAppointmentApi, getStaffSummaryApi } from './staffApi';

export const StaffDashboard = () => {
  const navigate = useNavigate();
  const user = getUser();
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try { setSummary(await getStaffSummaryApi()); } catch (e) { toast.error(e.message); } finally { setLoading(false); }
  }, []);

  useEffect(() => {
    load();
    const socket = connectSocket();
    socket?.on('ticket-updated', load);
    socket?.on('notification', load);
    return () => socket?.disconnect();
  }, [load]);

  const checkIn = async (id) => {
    try { await checkInAppointmentApi(id, 'done'); toast.success('Checked in'); load(); } catch (e) { toast.error(e.message); }
  };

  return (
    <DashboardLayout>
      <div className="space-y-5">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Hello, {user?.name || 'Staff'}</h1>
          <p className="text-sm text-[var(--muted)]">{user?.department?.name || 'Department Desk'} · {user?.officeHours || 'Mon–Fri, 9:00 AM – 5:00 PM'}</p>
        </div>
        {loading ? (
          <div className="space-y-4">
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-24" />)}</div>
            <div className="grid lg:grid-cols-2 gap-4"><Skeleton className="h-52" /><Skeleton className="h-52" /></div>
            <Skeleton className="h-64" />
          </div>
        ) : (
          <>
            <StaffStats summary={summary} />
            <div className="grid lg:grid-cols-2 gap-4">
              <QueueCard tickets={summary?.newQueue} onAccepted={load} />
              <OverdueList tickets={summary?.overdueList} />
            </div>
            <div className="grid lg:grid-cols-3 gap-5 items-start">
              <Card className="lg:col-span-2 overflow-hidden">
                <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--border)]">
                  <h2 className="text-sm font-semibold">My Tickets</h2>
                  <Link to="/staff/tickets?assigned=me" className="text-xs font-medium text-[#4F46E5] hover:underline">View all</Link>
                </div>
                {!summary?.myTickets?.length ? (
                  <p className="p-8 text-center text-sm text-[var(--muted)]">No active tickets assigned to you.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left">
                      <thead className="hidden md:table-header-group bg-slate-50 dark:bg-slate-800/50 text-[11px] uppercase text-[var(--muted)]">
                        <tr><th className="px-3 py-2">Ticket #</th><th className="px-3 py-2">Student</th><th className="px-3 py-2">Category</th><th className="px-3 py-2">Priority</th><th className="px-3 py-2">Status</th><th className="px-3 py-2">Deadline</th><th className="px-3 py-2 text-right">Action</th></tr>
                      </thead>
                      <tbody>
                        {summary.myTickets.map((t) => (
                          <tr key={t._id} className="hidden md:table-row border-t border-[var(--border)] text-xs hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                            <td className="px-3 py-2.5 font-mono font-medium">{t.ticketNo}</td>
                            <td className="px-3 py-2.5">{t.studentId?.name || 'Student'}</td>
                            <td className="px-3 py-2.5 text-[var(--muted)]">{t.category}</td>
                            <td className="px-3 py-2.5"><Badge tone={t.priority}>{t.priority}</Badge></td>
                            <td className="px-3 py-2.5"><Badge>{t.status}</Badge></td>
                            <td className="px-3 py-2.5"><Countdown dueAt={t.dueAt} status={t.status} /></td>
                            <td className="px-3 py-2.5 text-right"><Button variant="ghost" onClick={() => navigate(`/staff/tickets/${t._id}`)} className="px-2 py-1 text-xs"><MessageSquare className="h-3.5 w-3.5" /> Reply</Button></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    <div className="md:hidden divide-y divide-[var(--border)]">
                      {summary.myTickets.map((t) => (
                        <div key={t._id} onClick={() => navigate(`/staff/tickets/${t._id}`)} className="p-3 space-y-1.5 cursor-pointer">
                          <div className="flex justify-between items-center"><span className="text-xs font-mono text-[var(--muted)]">{t.ticketNo}</span><Badge>{t.status}</Badge></div>
                          <p className="text-sm font-medium">{t.studentId?.name} · {t.category}</p>
                          <div className="flex justify-between items-center"><Badge tone={t.priority}>{t.priority}</Badge><Countdown dueAt={t.dueAt} status={t.status} /></div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </Card>
              <div className="space-y-4">
                <Card className="p-4 space-y-3">
                  <div className="flex items-center gap-2"><Calendar className="h-4 w-4 text-[#4F46E5]" /><h2 className="text-sm font-semibold">Today's Appointments</h2></div>
                  {!summary?.todayAppointments?.length ? (
                    <p className="text-xs text-[var(--muted)] py-3 text-center">No appointments today.</p>
                  ) : summary.todayAppointments.map((a) => (
                    <div key={a._id} className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border)] p-2.5 text-xs">
                      <div className="min-w-0"><p className="font-semibold truncate">{a.slot} · {a.studentId?.name}</p><p className="text-[var(--muted)] truncate">{a.ticketId?.ticketNo}</p></div>
                      <Button onClick={() => checkIn(a._id)} className="px-2.5 py-1 text-xs shrink-0"><Check className="h-3.5 w-3.5" /> Check-in</Button>
                    </div>
                  ))}
                </Card>
                <Card className="p-4 space-y-2.5 text-xs">
                  <div className="flex items-center gap-2"><Award className="h-4 w-4 text-teal-600" /><h2 className="text-sm font-semibold">My Performance</h2></div>
                  <div className="flex justify-between"><span className="text-[var(--muted)] inline-flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> Avg resolution</span><span className="font-semibold">{summary?.avgResolutionHours ?? 0}h</span></div>
                  <div className="flex justify-between"><span className="text-[var(--muted)]">Avg rating</span><span className="font-semibold">{summary?.avgRating || '—'} / 5</span></div>
                  <div className="flex justify-between"><span className="text-[var(--muted)]">Resolved today</span><span className="font-semibold">{summary?.resolvedToday ?? 0}</span></div>
                </Card>
              </div>
            </div>
          </>
        )}
      </div>
    </DashboardLayout>
  );
};
