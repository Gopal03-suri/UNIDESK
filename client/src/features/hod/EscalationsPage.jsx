import { useCallback, useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { toast } from 'sonner';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Skeleton } from '../../components/ui/Skeleton';
import { connectSocket } from '../../lib/axios';
import { EscalatedRow } from './components/EscalatedRow';
import { ReassignModal } from './components/ReassignModal';
import { getHodEscalatedApi } from './hodApi';

export const EscalationsPage = () => {
  const [page, setPage] = useState(1);
  const [data, setData] = useState({ tickets: [], totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [reassign, setReassign] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try { setData(await getHodEscalatedApi(page)); } catch (e) { toast.error(e.message); } finally { setLoading(false); }
  }, [page]);

  useEffect(() => {
    load();
    const socket = connectSocket();
    socket?.on('ticket-updated', load);
    return () => socket?.disconnect();
  }, [load]);

  return (
    <DashboardLayout>
      <div className="space-y-4">
        <div>
          <h1 className="text-xl font-bold">Escalations & Overdue ({data.total})</h1>
          <p className="text-xs text-[var(--muted)]">Oldest breached tickets first — reassign or nudge assigned staff</p>
        </div>
        <Card className="p-4">
          {loading ? (
            <div className="space-y-2.5">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-14" />)}</div>
          ) : !data.tickets.length ? (
            <p className="py-12 text-center text-sm text-[var(--muted)]">No escalations - team is on track</p>
          ) : (
            <div className="divide-y divide-[var(--border)]">
              {data.tickets.map((t) => <EscalatedRow key={t._id} ticket={t} onReassign={setReassign} onNudged={load} />)}
            </div>
          )}
          {data.totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-[var(--border)] pt-3 mt-3 text-xs">
              <span className="text-[var(--muted)]">Page {page} of {data.totalPages}</span>
              <div className="flex gap-2">
                <Button variant="outline" disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="px-2.5 py-1 text-xs"><ChevronLeft className="h-3.5 w-3.5" /> Prev</Button>
                <Button variant="outline" disabled={page >= data.totalPages} onClick={() => setPage((p) => p + 1)} className="px-2.5 py-1 text-xs">Next <ChevronRight className="h-3.5 w-3.5" /></Button>
              </div>
            </div>
          )}
        </Card>
      </div>
      <ReassignModal open={!!reassign} onClose={() => setReassign(null)} ticket={reassign} onReassigned={load} />
    </DashboardLayout>
  );
};
