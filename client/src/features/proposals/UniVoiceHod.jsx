import { useCallback, useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { connectSocket } from '../../lib/axios';
import { formatDept, getUser } from '../auth/authApi';
import { PollBar } from './PollBar';
import { decideProposalApi, getReviewProposalsApi, openVotingApi, reviewProposalApi } from './proposalsApi';

const fieldCls = 'rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-[#4F46E5]';

export const UniVoiceHod = () => {
  const user = getUser();
  const deptLabel = formatDept(user?.departmentId || user?.department);
  const [proposals, setProposals] = useState([]);
  const [notes, setNotes] = useState({});
  const [endAts, setEndAts] = useState({});
  const [decisions, setDecisions] = useState({});
  const [busyId, setBusyId] = useState(null);
  const socketRef = useRef(null);

  const load = useCallback(async () => {
    try {
      const res = await getReviewProposalsApi();
      setProposals(res.proposals || []);
    } catch (err) {
      toast.error(err.message);
    }
  }, []);

  useEffect(() => {
    load();
    const socket = connectSocket();
    socketRef.current = socket;
    socket?.on('poll:update', ({ proposalId, voting }) => {
      setProposals((prev) => prev.map((p) => (p._id === proposalId ? { ...p, voting } : p)));
    });
    return () => socket?.disconnect();
  }, [load]);

  useEffect(() => {
    proposals
      .filter((p) => p.status === 'VotingOpen')
      .forEach((p) => socketRef.current?.emit('poll:join', p._id));
  }, [proposals]);

  const act = async (id, fn, msg) => {
    setBusyId(id);
    try {
      await fn();
      toast.success(msg);
      load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <Card className="p-5 space-y-4">
      <h2 className="text-base font-bold">
        UniVoice — Proposal Review Queue{deptLabel ? ` (${deptLabel})` : ''}
      </h2>
      {!proposals.length ? (
        <p className="py-6 text-center text-xs text-[var(--muted)]">No branch proposals yet.</p>
      ) : (
        <div className="space-y-4">
          {proposals.map((p) => {
            const dec = decisions[p._id] || { result: 'Accepted', note: '' };
            return (
              <div key={p._id} className="rounded-xl border border-[var(--border)] p-4 space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold">{p.proposalNo} · {p.title}</p>
                    <p className="text-xs text-[var(--muted)]">
                      By {p.createdBy?.name || 'Student'} {p.createdBy?.enrollmentNo ? `(${p.createdBy.enrollmentNo})` : ''}
                    </p>
                  </div>
                  <Badge>{p.status}</Badge>
                </div>
                <p className="text-xs text-[var(--muted)]">{p.description}</p>
                <p className="text-xs"><span className="font-medium">Suggested Solution:</span> {p.suggestedSolution}</p>

                {['Submitted', 'NeedInfo'].includes(p.status) && (
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <input
                      value={notes[p._id] || ''}
                      onChange={(e) => setNotes((n) => ({ ...n, [p._id]: e.target.value }))}
                      placeholder="Review note (optional)"
                      className={`${fieldCls} flex-1 min-w-44`}
                    />
                    <Button variant="outline" loading={busyId === p._id} onClick={() => act(p._id, () => reviewProposalApi(p._id, { action: 'reject', note: notes[p._id] }), 'Proposal rejected')}>Reject</Button>
                    <Button variant="secondary" loading={busyId === p._id} onClick={() => act(p._id, () => reviewProposalApi(p._id, { action: 'need-info', note: notes[p._id] }), 'Requested info')}>Need Info</Button>
                    <Button variant="success" loading={busyId === p._id} onClick={() => act(p._id, () => reviewProposalApi(p._id, { action: 'approve', note: notes[p._id] }), 'Proposal approved')}>Approve</Button>
                  </div>
                )}

                {p.status === 'Approved' && (
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <input
                      type="datetime-local"
                      value={endAts[p._id] || ''}
                      onChange={(e) => setEndAts((v) => ({ ...v, [p._id]: e.target.value }))}
                      className={fieldCls}
                    />
                    <Button
                      loading={busyId === p._id}
                      onClick={() => act(p._id, () => openVotingApi(p._id, endAts[p._id]), 'Voting opened')}
                    >
                      Send to Voting
                    </Button>
                  </div>
                )}

                {['VotingOpen', 'VotingClosed', 'Accepted', 'Declined', 'Implemented'].includes(p.status) && (
                  <PollBar voting={p.voting} />
                )}

                {['VotingOpen', 'VotingClosed', 'Accepted', 'Declined'].includes(p.status) && (
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <select
                      value={dec.result}
                      onChange={(e) => setDecisions((d) => ({ ...d, [p._id]: { ...dec, result: e.target.value } }))}
                      className={fieldCls}
                    >
                      <option value="Accepted">Accepted</option>
                      <option value="Declined">Declined</option>
                      <option value="Implemented">Implemented</option>
                    </select>
                    <input
                      value={dec.note}
                      onChange={(e) => setDecisions((d) => ({ ...d, [p._id]: { ...dec, note: e.target.value } }))}
                      placeholder="Decision note (required if against majority)"
                      className={`${fieldCls} flex-1 min-w-52`}
                    />
                    <Button
                      loading={busyId === p._id}
                      onClick={() => act(p._id, () => decideProposalApi(p._id, dec), 'Decision posted')}
                    >
                      Post Decision
                    </Button>
                  </div>
                )}

                {p.finalDecision?.result && (
                  <p className="text-xs font-medium">
                    Final Decision: {p.finalDecision.result}{p.finalDecision.note ? ` — ${p.finalDecision.note}` : ''}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}
    </Card>
  );
};
