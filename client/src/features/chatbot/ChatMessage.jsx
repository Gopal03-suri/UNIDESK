import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Check, ExternalLink, FileEdit, RotateCcw } from 'lucide-react';
import { toast } from 'sonner';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';

export const TypingDots = () => (
  <div className="inline-flex items-center gap-1 rounded-xl bg-slate-100 dark:bg-slate-800 px-3.5 py-2.5">
    {[0, 150, 300].map((d) => (
      <span key={d} style={{ animationDelay: `${d}ms` }} className="h-1.5 w-1.5 rounded-full bg-slate-400 animate-bounce" />
    ))}
  </div>
);

export const ChatMessage = ({ msg, onSuggestion, onRetry, onConfirmDraft, onClose }) => {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const isUser = msg.role === 'user';

  const submitDraft = async () => {
    setSubmitting(true);
    try {
      const t = await onConfirmDraft(msg.id, msg.draft);
      toast.success(`Ticket ${t.ticketNo} created`);
    } catch (e) {
      toast.error(e.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className={`space-y-1.5 ${isUser ? 'flex flex-col items-end' : ''}`}>
      <div
        className={`max-w-[85%] rounded-xl px-3 py-2 text-xs whitespace-pre-wrap leading-relaxed ${
          isUser
            ? 'bg-[#4F46E5] text-white'
            : msg.error
              ? 'bg-red-50 dark:bg-red-950/50 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-900'
              : 'bg-slate-100 dark:bg-slate-800 text-[var(--text)]'
        }`}
      >
        {msg.content}
        {msg.error && (
          <button type="button" onClick={() => onRetry(msg.id, msg.retryText)} className="mt-1.5 flex items-center gap-1 font-semibold underline cursor-pointer">
            <RotateCcw className="h-3 w-3" /> Retry
          </button>
        )}
      </div>

      {msg.ticket && (
        <div className="max-w-[90%] rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3 text-xs space-y-1.5 shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono font-semibold text-[#4F46E5]">{msg.ticket.ticketNo}</span>
            <Badge>{msg.ticket.status}</Badge>
          </div>
          <p className="font-medium truncate">{msg.ticket.title}</p>
          {msg.ticket._id && (
            <button
              type="button"
              onClick={() => { onClose?.(); navigate(`/student/tickets/${msg.ticket._id}`); }}
              className="inline-flex items-center gap-1 text-[#4F46E5] font-medium hover:underline cursor-pointer"
            >
              Open ticket <ExternalLink className="h-3 w-3" />
            </button>
          )}
        </div>
      )}

      {msg.draft && (
        <div className="max-w-[92%] rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3 text-xs space-y-2 shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <span className="font-semibold text-[#4F46E5]">Draft Ticket</span>
            <Badge tone={msg.draft.priority}>{msg.draft.priority}</Badge>
          </div>
          <p className="text-[var(--muted)]">{msg.draft.departmentName} · {msg.draft.category}</p>
          <p className="font-semibold">{msg.draft.title}</p>
          <p className="text-[var(--muted)] line-clamp-3">{msg.draft.description}</p>
          {msg.submittedTicket ? (
            <p className="font-semibold text-emerald-600 dark:text-emerald-400">Submitted as {msg.submittedTicket.ticketNo}</p>
          ) : (
            <div className="flex flex-wrap gap-2 pt-1">
              <Button loading={submitting} onClick={submitDraft} className="px-2.5 py-1 text-xs">
                <Check className="h-3.5 w-3.5" /> Confirm & Submit
              </Button>
              <Button
                variant="outline"
                onClick={() => { onClose?.(); navigate('/student/tickets/new', { state: { draft: msg.draft } }); }}
                className="px-2.5 py-1 text-xs"
              >
                <FileEdit className="h-3.5 w-3.5" /> Edit in form
              </Button>
            </div>
          )}
        </div>
      )}

      {msg.suggestions?.length > 0 && (
        <div className="flex flex-wrap gap-1.5 pt-0.5">
          {msg.suggestions.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => onSuggestion(s)}
              className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 text-[11px] font-medium hover:border-[#4F46E5] hover:text-[#4F46E5] transition cursor-pointer"
            >
              {s}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
