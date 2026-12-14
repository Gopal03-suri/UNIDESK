import { Link, useNavigate } from 'react-router';
import { Eye } from 'lucide-react';
import { Badge } from '../../../components/ui/Badge';
import { Button } from '../../../components/ui/Button';
import { Card } from '../../../components/ui/Card';

const progressMap = {
  Open: 20,
  Assigned: 40,
  'In Progress': 65,
  'Waiting for Student': 70,
  'Visit Required': 75,
  Resolved: 90,
  Closed: 100,
};

const countdown = (dueAt, status) => {
  if (['Resolved', 'Closed'].includes(status)) return 'Completed';
  const hrs = Math.ceil((new Date(dueAt) - Date.now()) / 3600000);
  if (hrs <= 0) return 'Overdue';
  return hrs < 24 ? `${hrs}h left` : `${Math.ceil(hrs / 24)}d left`;
};

export const TicketRow = ({ ticket, basePath = '/student/tickets' }) => {
  const navigate = useNavigate();
  const pct = progressMap[ticket.status] || 20;

  return (
    <>
      <tr className="hidden md:table-row border-t border-[var(--border)] hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
        <td className="px-4 py-3 text-xs font-mono font-medium">{ticket.ticketNo}</td>
        <td className="px-4 py-3 text-sm font-medium max-w-[200px] truncate">{ticket.title}</td>
        <td className="px-4 py-3 text-xs text-[var(--muted)]">{ticket.departmentId?.name}</td>
        <td className="px-4 py-3 w-28">
          <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-800">
            <div className="h-1.5 rounded-full bg-[#4F46E5]" style={{ width: `${pct}%` }} />
          </div>
        </td>
        <td className="px-4 py-3"><Badge>{ticket.status}</Badge></td>
        <td className="px-4 py-3 text-xs text-[var(--muted)]">{countdown(ticket.dueAt, ticket.status)}</td>
        <td className="px-4 py-3 text-right">
          <Button variant="ghost" onClick={() => navigate(`${basePath}/${ticket._id}`)} className="px-2.5 py-1 text-xs">
            <Eye className="h-3.5 w-3.5" /> View
          </Button>
        </td>
      </tr>
      <div
        onClick={() => navigate(`${basePath}/${ticket._id}`)}
        className="md:hidden border-t border-[var(--border)] p-4 space-y-2 cursor-pointer"
      >
        <div className="flex items-center justify-between">
          <span className="text-xs font-mono text-[var(--muted)]">{ticket.ticketNo}</span>
          <Badge>{ticket.status}</Badge>
        </div>
        <p className="text-sm font-medium">{ticket.title}</p>
        <div className="flex items-center justify-between text-xs text-[var(--muted)]">
          <span>{ticket.departmentId?.name}</span>
          <span>{countdown(ticket.dueAt, ticket.status)}</span>
        </div>
      </div>
    </>
  );
};

export const RecentTicketsCard = ({ tickets = [] }) => (
  <Card className="overflow-hidden">
    <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--border)]">
      <h2 className="text-sm font-semibold">Recent Tickets</h2>
      <Link to="/student/tickets" className="text-xs font-medium text-[#4F46E5] hover:underline">
        View all
      </Link>
    </div>
    {tickets.length === 0 ? (
      <p className="p-8 text-center text-sm text-[var(--muted)]">
        No tickets yet. Raise a problem to get started.
      </p>
    ) : (
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead className="hidden md:table-header-group bg-slate-50 dark:bg-slate-800/50 text-[11px] uppercase text-[var(--muted)]">
            <tr>
              <th className="px-4 py-2.5">Ticket #</th>
              <th className="px-4 py-2.5">Title</th>
              <th className="px-4 py-2.5">Department</th>
              <th className="px-4 py-2.5">Progress</th>
              <th className="px-4 py-2.5">Status</th>
              <th className="px-4 py-2.5">SLA</th>
              <th className="px-4 py-2.5 text-right">Action</th>
            </tr>
          </thead>
          <tbody>
            {tickets.map((t) => <TicketRow key={t._id} ticket={t} />)}
          </tbody>
        </table>
      </div>
    )}
  </Card>
);
