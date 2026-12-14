import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { Calendar, Check, Clock, MapPin, XCircle } from 'lucide-react';
import { toast } from 'sonner';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Skeleton } from '../../components/ui/Skeleton';
import { CannedReplies } from './components/CannedReplies';
import { checkInAppointmentApi, getStaffAppointmentsApi } from './staffApi';

export const AppointmentsPage = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => getStaffAppointmentsApi().then(setItems).catch((e) => toast.error(e.message)).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const mark = async (id, status) => {
    try {
      await checkInAppointmentApi(id, status);
      toast.success(status === 'done' ? 'Marked checked in' : 'Marked missed');
      load();
    } catch (e) { toast.error(e.message); }
  };

  const grouped = items.reduce((acc, a) => { (acc[a.date] ||= []).push(a); return acc; }, {});

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <h1 className="text-xl sm:text-2xl font-bold">Appointments</h1>
        {loading ? <Skeleton className="h-64" /> : Object.keys(grouped).length === 0 ? (
          <Card className="p-8 text-center text-sm text-[var(--muted)]">No campus visits scheduled yet.</Card>
        ) : Object.entries(grouped).map(([date, list]) => (
          <div key={date} className="space-y-2.5">
            <h2 className="text-xs font-semibold uppercase tracking-wide text-[var(--muted)] inline-flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5" /> {date}
            </h2>
            <div className="space-y-2">
              {list.map((a) => (
                <Card key={a._id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1 text-xs">
                    <div className="flex items-center gap-2">
                      <Link to={`/staff/tickets/${a.ticketId?._id}`} className="font-mono font-semibold text-[#4F46E5] hover:underline">{a.ticketId?.ticketNo}</Link>
                      <Badge tone={a.status === 'done' ? 'Resolved' : a.status === 'missed' ? 'high' : 'Waiting for Student'}>{a.status}</Badge>
                    </div>
                    <p className="text-sm font-medium">{a.studentId?.name} — {a.ticketId?.title}</p>
                    <p className="text-[var(--muted)] inline-flex items-center gap-3">
                      <span className="inline-flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> {a.slot}</span>
                      <span className="inline-flex items-center gap-1"><MapPin className="h-3.5 w-3.5" /> {a.room}</span>
                    </p>
                  </div>
                  {['proposed', 'confirmed', 'reschedule'].includes(a.status) && (
                    <div className="flex gap-2 shrink-0">
                      <Button onClick={() => mark(a._id, 'done')} className="px-3 py-1.5 text-xs"><Check className="h-3.5 w-3.5" /> Check-in</Button>
                      <Button variant="outline" onClick={() => mark(a._id, 'missed')} className="px-3 py-1.5 text-xs"><XCircle className="h-3.5 w-3.5" /> Mark missed</Button>
                    </div>
                  )}
                </Card>
              ))}
            </div>
          </div>
        ))}
        <CannedReplies mode="manage" />
      </div>
    </DashboardLayout>
  );
};
