import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';
import { Modal } from '../../../components/ui/Modal';
import { createStaffAppointmentApi } from '../staffApi';

export const ScheduleVisitModal = ({ open, onClose, ticketId, onScheduled }) => {
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [slot, setSlot] = useState('10:00 AM - 10:30 AM');
  const [room, setRoom] = useState('Admin Block, Room 204');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await createStaffAppointmentApi({ ticketId, date, slot, room });
      toast.success('Visit scheduled');
      onScheduled();
      onClose();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Schedule Campus Visit">
      <form onSubmit={submit} className="space-y-3">
        <Input label="Date" type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
        <Input label="Time Slot" placeholder="10:00 AM - 10:30 AM" value={slot} onChange={(e) => setSlot(e.target.value)} required />
        <Input label="Room / Desk" placeholder="Admin Block, Room 204" value={room} onChange={(e) => setRoom(e.target.value)} required />
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={busy}>Schedule Visit</Button>
        </div>
      </form>
    </Modal>
  );
};
