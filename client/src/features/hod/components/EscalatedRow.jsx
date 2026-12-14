import { useState } from 'react';
import { useNavigate } from 'react-router';
import { ArrowRightLeft, BellRing } from 'lucide-react';
import { toast } from 'sonner';
import { Badge } from '../../../components/ui/Badge';
import { Button } from '../../../components/ui/Button';
import { Countdown } from '../../../components/ui/Countdown';
import { nudgeHodTicketApi } from '../hodApi';

export const EscalatedRow = ({ ticket, onReassign, onNudged }) => {
  const navigate = useNavigate();
  const [nudging, setNudging] = useState(false);

  const nudge = async () => {
    setNudging(true);
    try {
      await nudgeHodTicketApi(ticket._id);
      toast.success(`Nudged staff for ${ticket.ticketNo}`);
      onNudged?.();
    } catch (e) {
      toast.error(e.message);
    } finally {
      setNudging(false);
    }
  };

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 py-2.5 px-2 rounded-xl hover:bg-slate-50/70 dark:hover:bg-slate-800/40 text-xs">
      <div onClick={() => navigate(`/staff/tickets/${ticket._id}`)} className="min-w-0 flex-1 cursor-pointer">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="font-mono font-semibold text-[#4F46E5]">{ticket.ticketNo}</span>
          <Badge>{ticket.status}</Badge>
          <Countdown dueAt={ticket.dueAt} status={ticket.status} />
        </div>
        <p className="mt-0.5 text-sm font-medium truncate">{ticket.title}</p>
        <p className="text-[var(--muted)] truncate">
          {ticket.assignedTo?.name || 'Unassigned'} · {ticket.studentId?.name || 'Student'}
        </p>
      </div>
      <div className="flex items-center gap-1.5 shrink-0">
        <Button variant="outline" onClick={() => onReassign(ticket)} className="px-2.5 py-1 text-xs">
          <ArrowRightLeft className="h-3.5 w-3.5" /> Reassign
        </Button>
        <Button variant="outline" loading={nudging} disabled={!ticket.assignedTo} onClick={nudge} className="px-2.5 py-1 text-xs">
          <BellRing className="h-3.5 w-3.5" /> Nudge
        </Button>
      </div>
    </div>
  );
};
