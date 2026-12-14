import { useCallback, useEffect, useState } from 'react';
import { useParams } from 'react-router';
import { Paperclip, RotateCcw, Send, Star } from 'lucide-react';
import { toast } from 'sonner';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Skeleton } from '../../components/ui/Skeleton';
import { SERVER_URL, connectSocket } from '../../lib/axios';
import { addCommentApi, getCommentsApi, getTicketByIdApi, reopenTicketApi, submitFeedbackApi } from './ticketsApi';

const steps = ['Submitted', 'Assigned', 'In Progress', 'Resolved', 'Closed'];
const stepIdx = (s) => ({ Open: 0, Assigned: 1, 'In Progress': 2, 'Waiting for Student': 2, 'Visit Required': 2, Resolved: 3, Closed: 4 }[s] ?? 0);

export const TicketDetailsPage = ({ readOnly = false }) => {
  const { id } = useParams();
  const [ticket, setTicket] = useState(null);
  const [comments, setComments] = useState([]);
  const [msg, setMsg] = useState('');
  const [files, setFiles] = useState([]);
  const [rating, setRating] = useState(5);
  const [feedback, setFeedback] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const [t, c] = await Promise.all([getTicketByIdApi(id), getCommentsApi(id)]);
      setTicket(t);
      setComments(c);
    } catch (e) { toast.error(e.message); }
  }, [id]);

  useEffect(() => {
    load();
    const socket = connectSocket();
    socket?.on('ticket-updated', (p) => { if (p?.ticketId === id) load(); });
    return () => socket?.disconnect();
  }, [id, load]);

  const sendComment = async (e) => {
    e.preventDefault();
    if (!msg.trim() && files.length === 0) return;
    setBusy(true);
    try {
      const fd = new FormData();
      fd.append('message', msg);
      files.forEach((f) => fd.append('attachments', f));
      await addCommentApi(id, fd);
      setMsg('');
      setFiles([]);
      load();
    } catch (err) { toast.error(err.message); } finally { setBusy(false); }
  };

  const act = async (fn, text) => {
    setBusy(true);
    try { setTicket(await fn()); toast.success(text); } catch (e) { toast.error(e.message); } finally { setBusy(false); }
  };

  if (!ticket) return <DashboardLayout><Skeleton className="h-96" /></DashboardLayout>;
  const active = stepIdx(ticket.status);

  return (
    <DashboardLayout>
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div><p className="text-xs font-mono text-[var(--muted)]">{ticket.ticketNo} · {ticket.departmentId?.name}</p><h1 className="text-xl sm:text-2xl font-bold">{ticket.title}</h1></div>
          <div className="flex items-center gap-2">
            <Badge>{ticket.status}</Badge>
            {!readOnly && ['Resolved', 'Closed'].includes(ticket.status) && (
              <Button variant="outline" loading={busy} onClick={() => act(() => reopenTicketApi(id), 'Ticket reopened')} className="px-3 py-1.5 text-xs"><RotateCcw className="h-3.5 w-3.5" /> Reopen</Button>
            )}
          </div>
        </div>
        <Card className="p-4 overflow-x-auto">
          <div className="flex items-center justify-between min-w-[460px]">
            {steps.map((s, i) => (
              <div key={s} className="flex items-center flex-1 last:flex-none">
                <div className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${i <= active ? 'bg-[#4F46E5] text-white' : 'bg-slate-200 dark:bg-slate-800 text-[var(--muted)]'}`}>{i + 1}</div>
                <span className={`ml-2 text-xs font-medium ${i <= active ? '' : 'text-[var(--muted)]'}`}>{s}</span>
                {i < steps.length - 1 && <div className={`mx-3 h-0.5 flex-1 ${i < active ? 'bg-[#4F46E5]' : 'bg-slate-200 dark:bg-slate-800'}`} />}
              </div>
            ))}
          </div>
        </Card>
        <div className="grid sm:grid-cols-3 gap-4 text-xs">
          <Card className="p-4"><p className="text-[var(--muted)]">Assigned To</p><p className="mt-1 text-sm font-semibold">{ticket.assignedTo?.name || 'Unassigned'}</p></Card>
          <Card className="p-4"><p className="text-[var(--muted)]">SLA Deadline</p><p className="mt-1 text-sm font-semibold">{new Date(ticket.dueAt).toLocaleString()}</p></Card>
          <Card className="p-4"><p className="text-[var(--muted)]">Last Update</p><p className="mt-1 text-sm font-semibold">{new Date(ticket.updatedAt).toLocaleString()}</p></Card>
        </div>
        {!readOnly && ['Waiting for Student', 'Visit Required'].includes(ticket.status) && <Card className="p-4 border-l-4 border-l-amber-500 text-sm">Action required: Please reply in the thread below or confirm your visit.</Card>}
        <div className="grid lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-2 p-5 space-y-4">
            <p className="text-sm whitespace-pre-wrap">{ticket.description}</p>
            {ticket.attachments?.length > 0 && <div className="flex flex-wrap gap-2">{ticket.attachments.map((a, i) => <a key={i} href={`${SERVER_URL}${a.url}`} target="_blank" rel="noreferrer" className="text-xs text-[#4F46E5] underline">{a.name}</a>)}</div>}
            <div className="border-t border-[var(--border)] pt-4 space-y-3 max-h-80 overflow-y-auto">
              {comments.map((c) => (
                <div key={c._id} className="rounded-xl bg-slate-50 dark:bg-slate-800/50 p-3 text-xs space-y-1">
                  <div className="flex justify-between font-semibold"><span>{c.senderId?.name} ({c.senderId?.role})</span><span className="text-[var(--muted)] font-normal">{new Date(c.createdAt).toLocaleTimeString()}</span></div>
                  <p>{c.message}</p>
                  {c.attachments?.map((a, i) => <a key={i} href={`${SERVER_URL}${a.url}`} target="_blank" rel="noreferrer" className="block text-[#4F46E5] underline">{a.name}</a>)}
                </div>
              ))}
            </div>
            {!readOnly && (
              <form onSubmit={sendComment} className="flex gap-2 items-center">
                <input value={msg} onChange={(e) => setMsg(e.target.value)} placeholder="Write a reply..." className="flex-1 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm" />
                <label className="p-2 rounded-xl border border-[var(--border)] cursor-pointer"><Paperclip className="h-4 w-4" /><input type="file" multiple accept=".pdf,.jpg,.jpeg,.png" onChange={(e) => setFiles(Array.from(e.target.files || []).slice(0, 3))} className="hidden" /></label>
                <Button type="submit" loading={busy} className="px-3 py-2"><Send className="h-4 w-4" /></Button>
              </form>
            )}
            {!readOnly && ticket.status === 'Resolved' && (
              <div className="border-t border-[var(--border)] pt-4 space-y-3">
                <p className="text-sm font-semibold">Rate resolution & close ticket</p>
                <div className="flex gap-1">{[1, 2, 3, 4, 5].map((n) => <button key={n} type="button" onClick={() => setRating(n)} className="cursor-pointer"><Star className={`h-5 w-5 ${n <= rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'}`} /></button>)}</div>
                <input value={feedback} onChange={(e) => setFeedback(e.target.value)} placeholder="Optional feedback..." className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm" />
                <Button loading={busy} onClick={() => act(() => submitFeedbackApi(id, { rating, feedback }), 'Thank you for your feedback!')}>Submit Feedback & Close</Button>
              </div>
            )}
          </Card>
          <Card className="p-5 space-y-3">
            <h2 className="text-sm font-semibold">Timeline</h2>
            <div className="space-y-3 border-l-2 border-[var(--border)] pl-4">
              {ticket.timeline?.map((t, i) => <div key={i} className="text-xs"><p className="font-semibold">{t.action}</p><p className="text-[var(--muted)]">{t.by} · {new Date(t.at).toLocaleString()}</p></div>)}
            </div>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
};
