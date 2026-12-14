import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Check, Inbox } from 'lucide-react';
import { toast } from 'sonner';
import { Badge } from '../../../components/ui/Badge';
import { Button } from '../../../components/ui/Button';
import { Card } from '../../../components/ui/Card';
import { acceptTicketApi } from '../staffApi';

export const QueueCard = ({ tickets = [], onAccepted }) => {
  const navigate = useNavigate();
  const [busyId, setBusyId] = useState(null);

  const accept = async (id) => {
    setBusyId(id);
    try {
      await acceptTicketApi(id);
      toast.success('Ticket assigned to you');
      onAccepted();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <Card className="p-4">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2"><Inbox className="h-4 w-4 text-[#4F46E5]" /><h2 className="text-sm font-semibold">New Tickets Queue</h2></div>
        <Badge tone="Open">{tickets.length}</Badge>
      </div>
      {tickets.length === 0 ? (
        <p className="py-6 text-center text-sm text-[var(--muted)]">No new tickets - great job!</p>
      ) : (
        <div className="space-y-2">
          {tickets.map((t) => (
            <div key={t._id} className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border)] px-3 py-2">
              <button type="button" onClick={() => navigate(`/staff/tickets/${t._id}`)} className="min-w-0 text-left cursor-pointer">
                <p className="text-[11px] font-mono text-[var(--muted)]">{t.ticketNo} · {t.category}</p>
                <p className="text-sm font-medium truncate hover:underline">{t.title}</p>
              </button>
              <div className="flex items-center gap-2 shrink-0">
                <Badge tone={t.priority}>{t.priority}</Badge>
                <Button loading={busyId === t._id} onClick={() => accept(t._id)} className="px-2.5 py-1 text-xs">
                  <Check className="h-3.5 w-3.5" /> Accept
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
};
