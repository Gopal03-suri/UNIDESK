import { useState } from 'react';
import { Button } from '../../../components/ui/Button';
import { Modal } from '../../../components/ui/Modal';

export const ConfirmDialog = ({ open, onClose, onConfirm, title = 'Confirm action', message, confirmLabel = 'Confirm', danger = true }) => {
  const [busy, setBusy] = useState(false);

  const run = async () => {
    setBusy(true);
    try {
      await onConfirm();
      onClose();
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title={title}>
      <p className="text-sm text-[var(--muted)]">{message}</p>
      <div className="flex justify-end gap-2 pt-2">
        <Button variant="outline" onClick={onClose}>Cancel</Button>
        <Button
          loading={busy}
          onClick={run}
          className={danger ? 'bg-red-600 hover:bg-red-700 text-white' : ''}
        >
          {confirmLabel}
        </Button>
      </div>
    </Modal>
  );
};
