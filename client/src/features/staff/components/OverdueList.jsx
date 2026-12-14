import { useNavigate } from 'react-router';
import { AlertTriangle, MessageSquare } from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { Card } from '../../../components/ui/Card';
import { Countdown } from '../../../components/ui/Countdown';

export const OverdueList = ({ tickets = [] }) => {
  const navigate = useNavigate();

  return (
    <Card className="p-4 border-l-4 border-l-red-500">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2"><AlertTriangle className="h-4 w-4 text-red-500" /><h2 className="text-sm font-semibold">Overdue / Urgent</h2></div>
      </div>
      {tickets.length === 0 ? (
        <p className="py-6 text-center text-sm text-[var(--muted)]">No urgent deadlines right now.</p>
      ) : (
        <div className="space-y-2">
          {tickets.map((t) => (
            <div key={t._id} className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border)] px-3 py-2">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-mono text-[var(--muted)]">{t.ticketNo}</span>
                  <Countdown dueAt={t.dueAt} status={t.status} />
                </div>
                <p className="text-sm font-medium truncate">{t.title}</p>
              </div>
              <Button variant="outline" onClick={() => navigate(`/staff/tickets/${t._id}`)} className="shrink-0 px-2.5 py-1 text-xs">
                <MessageSquare className="h-3.5 w-3.5" /> Reply
              </Button>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
};
