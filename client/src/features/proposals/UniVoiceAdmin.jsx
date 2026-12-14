import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '../../components/ui/Badge';
import { Card } from '../../components/ui/Card';
import { formatDept } from '../auth/authApi';
import { PollBar } from './PollBar';
import { getAdminProposalsApi } from './proposalsApi';

export const UniVoiceAdmin = () => {
  const [proposals, setProposals] = useState([]);

  useEffect(() => {
    getAdminProposalsApi().then((r) => setProposals(r.proposals || [])).catch((e) => toast.error(e.message));
  }, []);

  return (
    <Card className="p-5 space-y-3">
      <h2 className="text-sm font-semibold">UniVoice — Branch Proposals</h2>
      {!proposals.length ? (
        <p className="py-4 text-center text-xs text-[var(--muted)]">No proposals yet.</p>
      ) : (
        <div className="divide-y divide-[var(--border)]">
          {proposals.map((p) => (
            <div key={p._id} className="py-3 space-y-2">
              <div className="flex items-center justify-between gap-2 text-xs">
                <div>
                  <p className="font-semibold">{p.proposalNo} · {p.title}</p>
                  <p className="text-[var(--muted)]">
                    {formatDept(p.departmentId)} · {p.createdBy?.name}
                    {!p.hasHod && <span className="text-amber-600 dark:text-amber-400"> · No HOD assigned</span>}
                  </p>
                </div>
                <Badge>{p.status}</Badge>
              </div>
              {['VotingOpen', 'VotingClosed', 'Accepted', 'Declined', 'Implemented'].includes(p.status) && (
                <PollBar voting={p.voting} />
              )}
            </div>
          ))}
        </div>
      )}
    </Card>
  );
};
