import { useState } from 'react';
import { Calendar, Clock, MapPin, QrCode, User } from 'lucide-react';
import { toast } from 'sonner';
import { Badge } from '../../../components/ui/Badge';
import { Button } from '../../../components/ui/Button';
import { Card } from '../../../components/ui/Card';
import { updateAppointmentApi } from '../studentApi';

export const AppointmentCard = ({ appointment, onUpdated }) => {
  const [busy, setBusy] = useState(false);

  const handleAction = async (action) => {
    setBusy(true);
    try {
      await updateAppointmentApi(appointment._id, action);
      toast.success(action === 'confirm' ? 'Appointment confirmed' : 'Reschedule requested');
      onUpdated();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card id="appointments" className="p-5">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-sm font-semibold">Upcoming Appointment</h2>
        {appointment && <Badge tone={appointment.status === 'confirmed' ? 'Resolved' : 'Waiting for Student'}>{appointment.status}</Badge>}
      </div>
      {!appointment ? (
        <p className="text-sm text-[var(--muted)] py-6 text-center">No campus visits scheduled.</p>
      ) : (
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-2 text-xs">
            <p className="text-sm font-medium">{appointment.ticketId?.title || appointment.ticketId?.ticketNo}</p>
            <div className="flex flex-wrap gap-3 text-[var(--muted)]">
              <span className="inline-flex items-center gap-1"><Calendar className="h-3.5 w-3.5" /> {appointment.date}</span>
              <span className="inline-flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> {appointment.slot}</span>
              <span className="inline-flex items-center gap-1"><MapPin className="h-3.5 w-3.5" /> {appointment.room}</span>
              <span className="inline-flex items-center gap-1"><User className="h-3.5 w-3.5" /> {appointment.staffId?.name}</span>
            </div>
            {appointment.status === 'proposed' && (
              <div className="flex gap-2 pt-2">
                <Button loading={busy} onClick={() => handleAction('confirm')} className="px-3 py-1.5 text-xs">
                  Confirm
                </Button>
                <Button variant="outline" disabled={busy} onClick={() => handleAction('reschedule')} className="px-3 py-1.5 text-xs">
                  Reschedule
                </Button>
              </div>
            )}
          </div>
          <div className="flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-xl border border-dashed border-[var(--border)] bg-slate-50 dark:bg-slate-800/50 text-[var(--muted)]">
            <QrCode className="h-7 w-7" />
            <span className="text-[9px] mt-0.5">PASS QR</span>
          </div>
        </div>
      )}
    </Card>
  );
};
