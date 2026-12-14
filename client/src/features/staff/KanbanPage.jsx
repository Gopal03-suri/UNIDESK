import { useEffect, useState } from 'react';
import { DndContext, PointerSensor, useDraggable, useDroppable, useSensor, useSensors } from '@dnd-kit/core';
import { useNavigate } from 'react-router';
import { toast } from 'sonner';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { Badge } from '../../components/ui/Badge';
import { Card } from '../../components/ui/Card';
import { Countdown } from '../../components/ui/Countdown';
import { Skeleton } from '../../components/ui/Skeleton';
import { getStaffTicketsApi, updateStaffStatusApi } from './staffApi';

const columns = ['Open', 'Assigned', 'In Progress', 'Waiting for Student', 'Resolved'];

const KanbanCard = ({ ticket }) => {
  const navigate = useNavigate();
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({ id: ticket._id });
  const style = transform ? { transform: `translate3d(${transform.x}px, ${transform.y}px, 0)` } : undefined;

  return (
    <div ref={setNodeRef} style={style} {...listeners} {...attributes} className={`rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3 shadow-xs space-y-1.5 cursor-grab active:cursor-grabbing ${isDragging ? 'opacity-60 shadow-lg' : ''}`}>
      <div className="flex items-center justify-between gap-2">
        <button type="button" onPointerDown={(e) => e.stopPropagation()} onClick={() => navigate(`/staff/tickets/${ticket._id}`)} className="text-[11px] font-mono font-semibold text-[#4F46E5] hover:underline cursor-pointer">
          {ticket.ticketNo}
        </button>
        <Badge tone={ticket.priority}>{ticket.priority}</Badge>
      </div>
      <p className="text-xs font-medium line-clamp-2">{ticket.title}</p>
      <div className="flex justify-between items-center pt-1">
        <span className="text-[10px] text-[var(--muted)] truncate">{ticket.studentId?.name}</span>
        <Countdown dueAt={ticket.dueAt} status={ticket.status} />
      </div>
    </div>
  );
};

const KanbanColumn = ({ status, tickets }) => {
  const { setNodeRef, isOver } = useDroppable({ id: status });
  return (
    <Card ref={setNodeRef} className={`p-3 min-w-[240px] flex-1 space-y-2.5 bg-slate-100/60 dark:bg-slate-900/40 ${isOver ? 'ring-2 ring-[#4F46E5]' : ''}`}>
      <div className="flex items-center justify-between"><Badge>{status}</Badge><span className="text-xs font-semibold text-[var(--muted)]">{tickets.length}</span></div>
      <div className="space-y-2 min-h-[160px]">{tickets.map((t) => <KanbanCard key={t._id} ticket={t} />)}</div>
    </Card>
  );
};

export const KanbanPage = () => {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));

  useEffect(() => {
    getStaffTicketsApi({ all: 'true' }).then((d) => setTickets(d.tickets)).catch((e) => toast.error(e.message)).finally(() => setLoading(false));
  }, []);

  const onDragEnd = async ({ active, over }) => {
    if (!over) return;
    const nextStatus = over.id;
    const prev = tickets;
    const current = tickets.find((t) => t._id === active.id);
    if (!current || current.status === nextStatus) return;
    setTickets((list) => list.map((t) => (t._id === active.id ? { ...t, status: nextStatus } : t)));
    try {
      await updateStaffStatusApi(active.id, { status: nextStatus });
      toast.success(`${current.ticketNo} moved to ${nextStatus}`);
    } catch (err) {
      setTickets(prev);
      toast.error(err.message);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-4">
        <h1 className="text-xl sm:text-2xl font-bold">Kanban Board</h1>
        {loading ? <Skeleton className="h-96" /> : (
          <DndContext sensors={sensors} onDragEnd={onDragEnd}>
            <div className="flex gap-3 overflow-x-auto pb-4">
              {columns.map((col) => <KanbanColumn key={col} status={col} tickets={tickets.filter((t) => t.status === col)} />)}
            </div>
          </DndContext>
        )}
      </div>
    </DashboardLayout>
  );
};
