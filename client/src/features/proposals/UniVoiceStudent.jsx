import { useCallback, useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { connectSocket } from '../../lib/axios';
import { formatDept, getUser } from '../auth/authApi';
import { PollBar } from './PollBar';
import { createProposalApi, getActivePollsApi, getMyProposalsApi, votePollApi } from './proposalsApi';

const inputCls = 'w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#4F46E5]';

export const UniVoiceStudent = () => {
  const user = getUser();
  const deptLabel = formatDept(user?.departmentId || user?.department);
  const [form, setForm] = useState({ title: '', description: '', suggestedSolution: '' });
  const [submitting, setSubmitting] = useState(false);
  const [proposals, setProposals] = useState([]);
  const [polls, setPolls] = useState([]);
  const [votingId, setVotingId] = useState(null);
  const socketRef = useRef(null);

  const load = useCallback(async () => {
    try {
      const [myRes, pollRes] = await Promise.all([getMyProposalsApi(), getActivePollsApi()]);
      setProposals(myRes.proposals || []);
      setPolls(pollRes.polls || []);
    } catch (err) {
      toast.error(err.message);
    }
  }, []);

  useEffect(() => {
    load();
    const socket = connectSocket();
    socketRef.current = socket;
    socket?.on('poll:update', ({ proposalId, voting }) => {
      setPolls((prev) => prev.map((p) => (p._id === proposalId ? { ...p, voting } : p)));
    });
    return () => socket?.disconnect();
  }, [load]);

  useEffect(() => {
    polls.filter((p) => p.hasVoted).forEach((p) => socketRef.current?.emit('poll:join', p._id));
  }, [polls]);

  const submit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await createProposalApi(form);
      setForm({ title: '', description: '', suggestedSolution: '' });
      toast.success('Proposal submitted');
      load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const vote = async (id, choice) => {
    setVotingId(id);
    try {
      const res = await votePollApi(id, choice);
      setPolls((prev) => prev.map((p) => (p._id === id ? { ...p, voting: res.voting, hasVoted: true } : p)));
      socketRef.current?.emit('poll:join', id);
      toast.success('Vote recorded');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setVotingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid lg:grid-cols-2 gap-6 items-start">
        <Card className="p-5 space-y-4">
          <div>
            <h2 className="text-base font-bold">UniVoice — Submit Proposal</h2>
            <p className="text-xs text-[var(--muted)] mt-0.5">
              This proposal will go to the HOD of {deptLabel || 'your department'}
            </p>
          </div>
          <form onSubmit={submit} className="space-y-3">
            <Input
              label="Title"
              required
              minLength={3}
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              placeholder="Proposal title"
            />
            <div className="space-y-1">
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Description</label>
              <textarea
                required
                minLength={5}
                rows={3}
                value={form.description}
                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                placeholder="Describe the issue or idea for your branch"
                className={inputCls}
              />
            </div>
            <div className="space-y-1">
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Suggested Solution</label>
              <textarea
                required
                minLength={5}
                rows={2}
                value={form.suggestedSolution}
                onChange={(e) => setForm((f) => ({ ...f, suggestedSolution: e.target.value }))}
                placeholder="How should this be implemented?"
                className={inputCls}
              />
            </div>
            <Button type="submit" loading={submitting}>Submit Proposal</Button>
          </form>
        </Card>

        <Card className="p-5 space-y-3">
          <h2 className="text-base font-bold">Active Polls</h2>
          {!polls.length ? (
            <p className="py-6 text-center text-xs text-[var(--muted)]">No active branch polls right now.</p>
          ) : (
            <div className="space-y-4">
              {polls.map((p) => (
                <div key={p._id} className="rounded-xl border border-[var(--border)] p-4 space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold">{p.title}</p>
                      <p className="text-[11px] text-[var(--muted)]">
                        {p.proposalNo} · Closes {new Date(p.voting.endAt).toLocaleString()}
                      </p>
                    </div>
                    <Badge>{p.status}</Badge>
                  </div>
                  <p className="text-xs text-[var(--muted)]">{p.description}</p>
                  <p className="text-xs"><span className="font-medium">Solution:</span> {p.suggestedSolution}</p>
                  {p.hasVoted ? (
                    <PollBar voting={p.voting} />
                  ) : (
                    <div className="flex gap-2 pt-1">
                      <Button variant="success" loading={votingId === p._id} onClick={() => vote(p._id, 'yes')}>Yes</Button>
                      <Button variant="outline" loading={votingId === p._id} onClick={() => vote(p._id, 'no')}>No</Button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      <Card className="p-5 space-y-3">
        <h2 className="text-base font-bold">My Proposals</h2>
        {!proposals.length ? (
          <p className="py-4 text-center text-xs text-[var(--muted)]">You have not submitted any proposals yet.</p>
        ) : (
          <div className="divide-y divide-[var(--border)]">
            {proposals.map((p) => (
              <div key={p._id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-sm font-semibold">{p.proposalNo} · {p.title}</p>
                  <p className="text-xs text-[var(--muted)] truncate">{p.suggestedSolution}</p>
                  {p.reviewNote && <p className="text-xs text-amber-600 dark:text-amber-400">Note: {p.reviewNote}</p>}
                  {p.finalDecision?.result && (
                    <p className="text-xs font-medium">
                      Decision: {p.finalDecision.result}{p.finalDecision.note ? ` — ${p.finalDecision.note}` : ''}
                    </p>
                  )}
                </div>
                <Badge>{p.status}</Badge>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
};
