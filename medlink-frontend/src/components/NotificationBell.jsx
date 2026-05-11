import { Bell, CheckCheck } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { notificationApi } from '../services/api';

export default function NotificationBell() {
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const mounted = useRef(true);

  const loadNotifications = async () => {
    const response = await notificationApi.list();
    if (!mounted.current) return;
    setNotifications(response.data.notifications || []);
    setUnreadCount(response.data.unread_count || 0);
  };

  useEffect(() => {
    mounted.current = true;
    loadNotifications().catch(() => {});
    const interval = window.setInterval(() => {
      loadNotifications().catch(() => {});
    }, 3000);

    return () => {
      mounted.current = false;
      window.clearInterval(interval);
    };
  }, []);

  const markAllRead = async () => {
    await notificationApi.markRead();
    await loadNotifications();
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        className="relative grid h-10 w-10 place-items-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:border-med/40 hover:text-med"
        aria-label="Notifications"
      >
        <Bell size={18} />
        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-coral px-1 text-[11px] font-bold text-white">
            {unreadCount}
          </span>
        )}
      </button>
      {open && (
        <section className="absolute right-0 top-12 z-40 w-[min(22rem,calc(100vw-2rem))] rounded-lg border border-slate-200 bg-white shadow-panel">
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
            <p className="font-semibold text-ink">Notifications</p>
            <button type="button" onClick={markAllRead} className="inline-flex items-center gap-1 text-xs font-semibold text-med hover:text-teal-800">
              <CheckCheck size={14} />
              Mark read
            </button>
          </div>
          <div className="max-h-96 overflow-y-auto p-2">
            {notifications.length === 0 ? (
              <p className="px-3 py-8 text-center text-sm text-slate-500">No notifications yet.</p>
            ) : (
              notifications.map((notification) => (
                <div
                  key={notification.id}
                  className={`rounded-lg px-3 py-3 text-sm ${Number(notification.is_read) ? 'text-slate-600' : 'bg-teal-50 text-ink'}`}
                >
                  <p className="font-medium">{notification.message}</p>
                  <p className="mt-1 text-xs text-slate-500">{notification.created_at}</p>
                </div>
              ))
            )}
          </div>
        </section>
      )}
    </div>
  );
}
