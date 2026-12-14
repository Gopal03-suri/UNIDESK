import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { Plus } from 'lucide-react';
import { toast } from 'sonner';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { Button } from '../../components/ui/Button';
import { Skeleton } from '../../components/ui/Skeleton';
import { connectSocket } from '../../lib/axios';
import { getUser } from '../auth/authApi';
import { ActionNeededCard } from './components/ActionNeededCard';
import { AppointmentCard } from './components/AppointmentCard';
import { RecentTicketsCard } from './components/RecentTicketsCard';
import { RightSidebar } from './components/RightSidebar';
import { StatCards } from './components/StatCards';
import { getStudentSummaryApi } from './studentApi';
import { UniVoiceStudent } from '../proposals/UniVoiceStudent';

export const StudentDashboard = () => {
  const navigate = useNavigate();
  const user = getUser();
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      setSummary(await getStudentSummaryApi());
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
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
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Hello, {user?.name || 'Student'}</h1>
            <p className="text-sm text-[var(--muted)]">
              {user?.enrollmentNo ? `Enrollment: ${user.enrollmentNo}` : 'University Help Desk Portal'}
            </p>
          </div>
          <Button variant="success" onClick={() => navigate('/student/tickets/new')} className="px-5 py-3">
            <Plus className="h-4 w-4" /> Raise New Problem
          </Button>
        </div>
        {loading ? (
          <div className="space-y-4">
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
              {Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-24" />)}
            </div>
            <div className="grid md:grid-cols-2 gap-4">
              <Skeleton className="h-44" />
              <Skeleton className="h-44" />
            </div>
            <Skeleton className="h-64" />
          </div>
        ) : (
          <>
            <StatCards summary={summary} />
            <div className="grid lg:grid-cols-2 gap-4">
              <ActionNeededCard tickets={summary?.actionNeeded} />
              <AppointmentCard appointment={summary?.upcomingAppointment} onUpdated={load} />
            </div>
            <div className="grid lg:grid-cols-3 gap-6 items-start">
              <div className="lg:col-span-2">
                <RecentTicketsCard tickets={summary?.recentTickets} />
              </div>
              <RightSidebar />
            </div>
            <UniVoiceStudent />
          </>
        )}
      </div>
    </DashboardLayout>
  );
};
