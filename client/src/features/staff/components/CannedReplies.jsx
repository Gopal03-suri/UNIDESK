import { useEffect, useState } from 'react';
import { FileText, Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '../../../components/ui/Button';
import { Card } from '../../../components/ui/Card';
import { Input } from '../../../components/ui/Input';
import { createCannedReplyApi, deleteCannedReplyApi, getCannedRepliesApi } from '../staffApi';

export const CannedReplies = ({ mode = 'manage', onPick }) => {
  const [replies, setReplies] = useState([]);
  const [title, setTitle] = useState('');
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);

  const load = () => getCannedRepliesApi().then(setReplies).catch(() => {});
  useEffect(() => { load(); }, []);

  const add = async (e) => {
    e.preventDefault();
    if (!title.trim() || !text.trim()) return;
    setBusy(true);
    try {
      const reply = await createCannedReplyApi({ title, text });
      setReplies((r) => [reply, ...r]);
      setTitle('');
      setText('');
      toast.success('Canned reply saved');
    } catch (err) { toast.error(err.message); } finally { setBusy(false); }
  };

  const remove = async (id) => {
    try {
      await deleteCannedReplyApi(id);
      setReplies((r) => r.filter((x) => x._id !== id));
    } catch (err) { toast.error(err.message); }
  };

  if (mode === 'picker') {
    if (!replies.length) return null;
    return (
      <div className="flex flex-wrap gap-1.5">
        {replies.map((r) => (
          <button
            key={r._id}
            type="button"
            onClick={() => onPick(r.text)}
            className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1 text-[11px] font-medium hover:border-[#4F46E5] cursor-pointer"
          >
            <FileText className="h-3 w-3 text-[#4F46E5]" /> {r.title}
          </button>
        ))}
      </div>
    );
  }

  return (
    <Card id="canned" className="p-5 space-y-4">
      <h2 className="text-base font-bold">Canned Replies</h2>
      <form onSubmit={add} className="grid sm:grid-cols-3 gap-3 items-end">
        <Input label="Title" placeholder="e.g. Upload ID Proof" value={title} onChange={(e) => setTitle(e.target.value)} />
        <Input label="Reply Text" placeholder="Please upload a clear scan..." value={text} onChange={(e) => setText(e.target.value)} />
        <Button type="submit" loading={busy}><Plus className="h-4 w-4" /> Add Reply</Button>
      </form>
      <div className="divide-y divide-[var(--border)]">
        {replies.length === 0 ? (
          <p className="py-4 text-center text-xs text-[var(--muted)]">No saved canned replies yet.</p>
        ) : replies.map((r) => (
          <div key={r._id} className="flex items-center justify-between gap-3 py-2.5 text-xs">
            <div className="min-w-0">
              <p className="font-semibold">{r.title}</p>
              <p className="text-[var(--muted)] truncate">{r.text}</p>
            </div>
            <button type="button" onClick={() => remove(r._id)} aria-label="Delete" className="text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 p-1.5 rounded-lg cursor-pointer">
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </Card>
  );
};
