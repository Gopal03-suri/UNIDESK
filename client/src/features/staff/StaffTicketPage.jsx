import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { ArrowRightLeft, CalendarPlus, FileQuestion, Paperclip, Send, UserCheck } from 'lucide-react';
import { toast } from 'sonner';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Countdown } from '../../components/ui/Countdown';
import { Input } from '../../components/ui/Input';
import { Modal } from '../../components/ui/Modal';
import { Skeleton } from '../../components/ui/Skeleton';
import { SERVER_URL, connectSocket } from '../../lib/axios';
import { getUser } from '../auth/authApi';
import { ReassignModal } from '../hod/components/ReassignModal';
import { addCommentApi, getCommentsApi, getDepartmentsApi, getTicketByIdApi } from '../tickets/ticketsApi';
import { CannedReplies } from './components/CannedReplies';
import { ScheduleVisitModal } from './components/ScheduleVisitModal';
import { acceptTicketApi, addInternalNoteApi, requestDocumentApi, transferTicketApi, updateStaffStatusApi } from './staffApi';

const steps = ['Submitted', 'Assigned', 'In Progress', 'Resolved', 'Closed'];
const stepIdx = (s) => ({ Open: 0, Assigned: 1, 'In Progress': 2, 'Waiting for Student': 2, 'Visit Required': 2, Resolved: 3, Closed: 4 }[s] ?? 0);

export const StaffTicketPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isHod = getUser()?.role === 'hod';
  const [ticket, setTicket] = useState(null);
  const [comments, setComments] = useState([]);
  const [depts, setDepts] = useState([]);
  const [status, setStatus] = useState('Assigned');
  const [msg, setMsg] = useState('');
  const [files, setFiles] = useState([]);
  const [internal, setInternal] = useState(false);
  const [modal, setModal] = useState(null);
  const [docMsg, setDocMsg] = useState('Please upload the required supporting document.');
  const [transfer, setTransfer] = useState({ departmentId: '', reason: '' });
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const [t, c] = await Promise.all([getTicketByIdApi(id), getCommentsApi(id)]);
      setTicket(t); setStatus(t.status); setComments(c);
    } catch (e) { toast.error(e.message); }
  }, [id]);

  useEffect(() => {
    load(); getDepartmentsApi().then(setDepts).catch(() => {});
    const socket = connectSocket();
    socket?.on('ticket-updated', (p) => { if (p?.ticketId === id) load(); });
    return () => socket?.disconnect();
  }, [id, load]);

  const sendReply = async (e) => {
    e.preventDefault();
    if (!msg.trim() && !files.length) return;
    setBusy(true);
    try {
      if (internal) await addInternalNoteApi(id, msg);
      else { const fd = new FormData(); fd.append('message', msg); files.forEach((f) => fd.append('attachments', f)); await addCommentApi(id, fd); }
      setMsg(''); setFiles([]); load();
    } catch (err) { toast.error(err.message); } finally { setBusy(false); }
  };

  const run = async (fn, text, redir) => {
    setBusy(true);
    try { await fn(); toast.success(text); setModal(null); redir ? navigate(redir) : load(); } catch (e) { toast.error(e.message); } finally { setBusy(false); }
  };

  if (!ticket) return <DashboardLayout><Skeleton className="h-96" /></DashboardLayout>;
  const active = stepIdx(ticket.status);

  return (
    <DashboardLayout>
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div><p className="text-xs font-mono text-[var(--muted)]">{ticket.ticketNo} · {ticket.category}</p><h1 className="text-xl font-bold">{ticket.title}</h1></div>
          <div className="flex items-center gap-2"><Countdown dueAt={ticket.dueAt} status={ticket.status} /><Badge>{ticket.status}</Badge>{!ticket.assignedTo && <Button onClick={() => run(() => acceptTicketApi(id), 'Accepted')} className="px-3 py-1.5 text-xs">Accept</Button>}</div>
        </div>
        <div className="grid lg:grid-cols-2 gap-5 items-start">
          <div className="space-y-4">
            <Card className="p-4 overflow-x-auto"><div className="flex items-center justify-between min-w-[400px]">{steps.map((s, i) => <div key={s} className="flex items-center flex-1 last:flex-none"><div className={`flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-bold ${i <= active ? 'bg-[#4F46E5] text-white' : 'bg-slate-200 dark:bg-slate-800 text-[var(--muted)]'}`}>{i + 1}</div><span className="ml-1.5 text-[11px]">{s}</span>{i < steps.length - 1 && <div className={`mx-2 h-0.5 flex-1 ${i < active ? 'bg-[#4F46E5]' : 'bg-slate-200 dark:bg-slate-800'}`} />}</div>)}</div></Card>
            <Card className="p-4 text-xs space-y-1">
              <p className="font-semibold text-sm">Student Info</p>
              {ticket.isAnonymous ? <p className="text-[var(--muted)]">Submitted anonymously</p> : <><p>{ticket.studentId?.name} ({ticket.studentId?.enrollmentNo || 'N/A'})</p><p className="text-[var(--muted)]">{ticket.studentId?.email} · {ticket.studentId?.phone}</p></>}
            </Card>
            <Card className="p-4 space-y-3">
              <p className="text-sm whitespace-pre-wrap">{ticket.description}</p>
              {ticket.attachments?.length > 0 && <div className="flex flex-wrap gap-2">{ticket.attachments.map((a, i) => <a key={i} href={`${SERVER_URL}${a.url}`} target="_blank" rel="noreferrer" className="text-xs text-[#4F46E5] underline">{a.name}</a>)}</div>}
            </Card>
            <Card className="p-4 space-y-3"><h2 className="text-sm font-semibold">Timeline</h2><div className="space-y-2.5 border-l-2 border-[var(--border)] pl-4">{ticket.timeline?.map((t, i) => <div key={i} className="text-xs"><p className="font-semibold">{t.action}</p><p className="text-[var(--muted)]">{t.by} · {new Date(t.at).toLocaleString()}</p></div>)}</div></Card>
          </div>
          <div className="space-y-4">
            <Card className="p-4 space-y-3">
              <div className="flex flex-wrap gap-2 items-center">
                <select value={status} onChange={(e) => setStatus(e.target.value)} className="flex-1 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs">
                  {['Open', 'Assigned', 'In Progress', 'Waiting for Student', 'Resolved'].map((s) => <option key={s}>{s}</option>)}
                </select>
                <Button loading={busy} onClick={() => run(() => updateStaffStatusApi(id, { status }), 'Status updated')} className="px-3 py-2 text-xs">Save</Button>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button variant="outline" onClick={() => setModal('doc')} className="px-2.5 py-1.5 text-xs"><FileQuestion className="h-3.5 w-3.5" /> Request Document</Button>
                <Button variant="outline" onClick={() => setModal('visit')} className="px-2.5 py-1.5 text-xs"><CalendarPlus className="h-3.5 w-3.5" /> Schedule Visit</Button>
                <Button variant="outline" onClick={() => setModal('transfer')} className="px-2.5 py-1.5 text-xs"><ArrowRightLeft className="h-3.5 w-3.5" /> Transfer</Button>
                {isHod && <Button variant="outline" onClick={() => setModal('reassign')} className="px-2.5 py-1.5 text-xs"><UserCheck className="h-3.5 w-3.5" /> Reassign</Button>}
              </div>
            </Card>
            <Card className="p-4 space-y-3">
              <div className="space-y-2.5 max-h-80 overflow-y-auto">
                {comments.map((c) => (
                  <div key={c._id} className={`rounded-xl p-3 text-xs space-y-1 ${c.isInternalNote ? 'bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800' : 'bg-slate-50 dark:bg-slate-800/50'}`}>
                    <div className="flex justify-between font-semibold"><span>{c.senderId?.name} {c.isInternalNote && '· Internal Note'}</span><span className="text-[var(--muted)] font-normal">{new Date(c.createdAt).toLocaleTimeString()}</span></div>
                    <p>{c.message}</p>
                    {c.attachments?.map((a, i) => <a key={i} href={`${SERVER_URL}${a.url}`} target="_blank" rel="noreferrer" className="block text-[#4F46E5] underline">{a.name}</a>)}
                  </div>
                ))}
              </div>
              <CannedReplies mode="picker" onPick={(t) => setMsg((m) => (m ? `${m} ${t}` : t))} />
              <label className="inline-flex items-center gap-2 text-xs font-medium text-amber-700 dark:text-amber-400 cursor-pointer"><input type="checkbox" checked={internal} onChange={(e) => setInternal(e.target.checked)} className="accent-amber-500" /> Internal note (hidden from student)</label>
              <form onSubmit={sendReply} className="flex gap-2 items-center">
                <input value={msg} onChange={(e) => setMsg(e.target.value)} placeholder={internal ? 'Add internal staff note...' : 'Reply to student (Enter to send)...'} className="flex-1 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm" />
                {!internal && <label className="p-2 rounded-xl border border-[var(--border)] cursor-pointer"><Paperclip className="h-4 w-4" /><input type="file" multiple accept=".pdf,.jpg,.jpeg,.png" onChange={(e) => setFiles(Array.from(e.target.files || []).slice(0, 3))} className="hidden" /></label>}
                <Button type="submit" loading={busy} className="px-3 py-2"><Send className="h-4 w-4" /></Button>
              </form>
            </Card>
          </div>
        </div>
      </div>
      <ScheduleVisitModal open={modal === 'visit'} onClose={() => setModal(null)} ticketId={id} onScheduled={load} />
      {isHod && <ReassignModal open={modal === 'reassign'} onClose={() => setModal(null)} ticket={ticket} onReassigned={load} />}
      <Modal open={modal === 'doc'} onClose={() => setModal(null)} title="Request Document">
        <div className="space-y-3"><Input label="Instructions for student" value={docMsg} onChange={(e) => setDocMsg(e.target.value)} /><Button loading={busy} onClick={() => run(() => requestDocumentApi(id, docMsg), 'Document requested')} className="w-full">Send Request</Button></div>
      </Modal>
      <Modal open={modal === 'transfer'} onClose={() => setModal(null)} title="Transfer Department">
        <div className="space-y-3">
          <select value={transfer.departmentId} onChange={(e) => setTransfer({ ...transfer, departmentId: e.target.value })} className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm">
            <option value="">Select department...</option>
            {depts.filter((d) => d._id !== ticket.departmentId?._id).map((d) => <option key={d._id} value={d._id}>{d.name}</option>)}
          </select>
          <Input label="Reason" placeholder="Explain transfer reason..." value={transfer.reason} onChange={(e) => setTransfer({ ...transfer, reason: e.target.value })} />
          <Button loading={busy} disabled={!transfer.departmentId || transfer.reason.length < 3} onClick={() => run(() => transferTicketApi(id, transfer), 'Ticket transferred', '/staff/tickets')} className="w-full">Transfer Ticket</Button>
        </div>
      </Modal>
    </DashboardLayout>
  );
};
