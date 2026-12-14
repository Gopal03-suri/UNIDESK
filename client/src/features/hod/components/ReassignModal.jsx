import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Button } from '../../../components/ui/Button';
import { Modal } from '../../../components/ui/Modal';
import { getSuggestAssigneeApi, reassignHodTicketApi } from '../hodApi';

export const ReassignModal = ({ open, onClose, ticket, onReassigned }) => {
  const [candidates, setCandidates] = useState([]);
  const [suggestedId, setSuggestedId] = useState('');
  const [selected, setSelected] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open) return;
    getSuggestAssigneeApi()
      .then((res) => {
        setCandidates(res.candidates || []);
        const best = res.staff?.staffId || '';
        setSuggestedId(best);
        setSelected(best);
      })
      .catch((e) => toast.error(e.message));
  }, [open]);

  const submit = async (e) => {
    e.preventDefault();
    if (!selected) return;
    setBusy(true);
    try {
      await reassignHodTicketApi(ticket._id, selected);
      toast.success('Ticket reassigned');
      onReassigned?.();
      onClose();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title={`Reassign ${ticket?.ticketNo || ''}`}>
      <form onSubmit={submit} className="space-y-4">
        <div className="space-y-1.5">
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Department Staff</label>
          {candidates.length === 0 ? (
            <p className="text-xs text-[var(--muted)]">No active staff available in this department.</p>
          ) : (
            <select
              value={selected}
              onChange={(e) => setSelected(e.target.value)}
              required
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#4F46E5]"
            >
              {candidates.map((c) => (
                <option key={c.staffId} value={c.staffId}>
                  {c.staffId === suggestedId ? `Suggested: ${c.name} (${c.open} open — least busy)` : `${c.name} (${c.open} open)`}
                </option>
              ))}
            </select>
          )}
        </div>
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={busy} disabled={!selected}>Reassign</Button>
        </div>
      </form>
    </Modal>
  );
};
