import { useNavigate } from 'react-router';
import { AlertTriangle, MessageSquare } from 'lucide-react';
import { Badge } from '../../../components/ui/Badge';
import { Button } from '../../../components/ui/Button';
import { Card } from '../../../components/ui/Card';

export const ActionNeededCard = ({ tickets = [] }) => {
  const navigate = useNavigate();

  return (
    <Card className="p-5 border-l-4 border-l-red-500">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <AlertTriangle className="h-4 w-4 text-red-500" />
          <h2 className="text-sm font-semibold">Action Needed</h2>
        </div>
        <Badge tone="high">{tickets.length} pending</Badge>
      </div>
      {tickets.length === 0 ? (
        <p className="text-sm text-[var(--muted)] py-6 text-center">
          You're all caught up! No tickets waiting for your reply.
        </p>
      ) : (
        <div className="space-y-3">
          {tickets.map((t) => (
            <div
              key={t._id}
              className="flex items-center justify-between gap-3 rounded-xl border border-[var(--border)] p-3"
            >
              <div className="min-w-0">
                <p className="text-xs font-mono text-[var(--muted)]">{t.ticketNo}</p>
                <p className="text-sm font-medium truncate">{t.title}</p>
              </div>
              <Button
                variant="outline"
                onClick={() => navigate(`/student/tickets/${t._id}`)}
                className="shrink-0 px-3 py-1.5 text-xs"
              >
                <MessageSquare className="h-3.5 w-3.5" /> Reply
              </Button>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
};
