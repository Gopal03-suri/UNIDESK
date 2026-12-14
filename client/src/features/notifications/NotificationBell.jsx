import { useEffect, useState } from 'react';
import { Bell, CheckCheck } from 'lucide-react';
import { useNavigate } from 'react-router';
import { toast } from 'sonner';
import { connectSocket } from '../../lib/axios';
import { getUser } from '../auth/authApi';
import { getNotificationsApi, markAllReadApi } from './notificationsApi';

export const NotificationBell = () => {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState([]);
  const [unread, setUnread] = useState(0);

  const load = async () => {
    try {
      const data = await getNotificationsApi();
      setItems(data.notifications);
      setUnread(data.unreadCount);
    } catch {}
  };

  useEffect(() => {
    load();
    const openHandler = () => setOpen(true);
    window.addEventListener('unidesk:open-notifications', openHandler);
    const socket = connectSocket();
    socket?.on('notification', (notif) => {
      setItems((prev) => [notif, ...prev]);
      setUnread((u) => u + 1);
      toast.info(notif.message);
    });
    return () => {
      window.removeEventListener('unidesk:open-notifications', openHandler);
      socket?.disconnect();
    };
  }, []);

  const markAll = async () => {
    try {
      await markAllReadApi();
      setItems((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnread(0);
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label="Notifications"
        className="relative rounded-xl p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
      >
        <Bell className="h-5 w-5" />
        {unread > 0 && (
          <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>
      {open && (
        <div className="absolute right-0 mt-2 w-80 rounded-xl border border-[var(--border)] bg-[var(--surface)] shadow-lg z-50 overflow-hidden">
          <div className="flex items-center justify-between border-b border-[var(--border)] px-4 py-2.5">
            <span className="text-sm font-semibold">Notifications</span>
            {unread > 0 && (
              <button
                type="button"
                onClick={markAll}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#4F46E5] hover:underline cursor-pointer"
              >
                <CheckCheck className="h-3.5 w-3.5" /> Mark all read
              </button>
            )}
          </div>
          <div className="max-h-72 overflow-y-auto divide-y divide-[var(--border)]">
            {items.length === 0 ? (
              <p className="p-4 text-center text-xs text-[var(--muted)]">No notifications yet</p>
            ) : (
              items.map((n) => (
                <button
                  key={n._id}
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    const prefix = ['staff', 'hod'].includes(getUser()?.role) ? '/staff' : '/student';
                    if (n.ticketId) navigate(`${prefix}/tickets/${n.ticketId}`);
                  }}
                  className={`w-full px-4 py-3 text-left text-xs transition hover:bg-slate-50 dark:hover:bg-slate-800/60 cursor-pointer ${
                    !n.isRead ? 'bg-indigo-50/50 dark:bg-indigo-950/20 font-medium' : ''
                  }`}
                >
                  <p className="text-[var(--text)]">{n.message}</p>
                  <p className="mt-1 text-[10px] text-[var(--muted)]">
                    {new Date(n.createdAt).toLocaleString()}
                  </p>
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};
