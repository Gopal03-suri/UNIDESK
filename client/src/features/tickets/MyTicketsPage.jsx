import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { Plus, Search } from 'lucide-react';
import { toast } from 'sonner';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Skeleton } from '../../components/ui/Skeleton';
import { TicketRow } from '../student/components/RecentTicketsCard';
import { getMyTicketsApi } from './ticketsApi';

const statuses = ['All', 'Open', 'Assigned', 'In Progress', 'Waiting for Student', 'Visit Required', 'Resolved', 'Closed'];

export const MyTicketsPage = () => {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const [status, setStatus] = useState(params.get('status') || 'All');
  const [q, setQ] = useState(params.get('q') || '');
  const [page, setPage] = useState(1);
  const [data, setData] = useState({ tickets: [], totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setStatus(params.get('status') || 'All');
    setQ(params.get('q') || '');
    setPage(1);
  }, [params]);

  useEffect(() => {
    setLoading(true);
    getMyTicketsApi({ status, q, page })
      .then(setData)
      .catch((e) => toast.error(e.message))
      .finally(() => setLoading(false));
  }, [status, q, page]);

  const selectStatus = (s) => {
    const next = new URLSearchParams(params);
    if (s === 'All') next.delete('status');
    else next.set('status', s);
    setParams(next);
  };

  return (
    <DashboardLayout>
      <div className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h1 className="text-2xl font-bold">My Tickets ({data.total})</h1>
          <Button variant="success" onClick={() => navigate('/student/tickets/new')}>
            <Plus className="h-4 w-4" /> Raise Problem
          </Button>
        </div>
        <div className="flex flex-col md:flex-row gap-3 md:items-center justify-between">
          <div className="flex flex-wrap gap-1.5">
            {statuses.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => selectStatus(s)}
                className={`rounded-full px-3 py-1 text-xs font-medium transition cursor-pointer ${
                  status === s ? 'bg-[#4F46E5] text-white' : 'bg-slate-200/70 dark:bg-slate-800 text-[var(--muted)] hover:text-[var(--text)]'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
          <div className="relative w-full md:w-64">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-[var(--muted)]" />
            <input
              value={q}
              onChange={(e) => { setQ(e.target.value); setPage(1); }}
              placeholder="Filter by # or title..."
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#4F46E5]"
            />
          </div>
        </div>
        <Card className="overflow-hidden">
          {loading ? (
            <div className="p-4 space-y-3">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-12" />)}</div>
          ) : data.tickets.length === 0 ? (
            <p className="p-10 text-center text-sm text-[var(--muted)]">No tickets match your filter.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="hidden md:table-header-group bg-slate-50 dark:bg-slate-800/50 text-[11px] uppercase text-[var(--muted)]">
                  <tr>
                    <th className="px-4 py-2.5">Ticket #</th><th className="px-4 py-2.5">Title</th>
                    <th className="px-4 py-2.5">Department</th><th className="px-4 py-2.5">Progress</th>
                    <th className="px-4 py-2.5">Status</th><th className="px-4 py-2.5">SLA</th><th className="px-4 py-2.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody>{data.tickets.map((t) => <TicketRow key={t._id} ticket={t} />)}</tbody>
              </table>
            </div>
          )}
        </Card>
        {data.totalPages > 1 && (
          <div className="flex items-center justify-end gap-2">
            <Button variant="outline" disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="px-3 py-1.5 text-xs">Prev</Button>
            <span className="text-xs text-[var(--muted)]">Page {page} of {data.totalPages}</span>
            <Button variant="outline" disabled={page >= data.totalPages} onClick={() => setPage((p) => p + 1)} className="px-3 py-1.5 text-xs">Next</Button>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};
