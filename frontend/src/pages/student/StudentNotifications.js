import React, { useEffect, useState } from 'react';
import { notificationAPI } from '../../services/api';
import { Spinner, EmptyState, PageHeader } from '../../components/common/UI';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import { MdInfo, MdCheckCircle, MdWarning, MdEvent, MdDoneAll } from 'react-icons/md';

const typeIcons = {
  info: <MdInfo className="text-blue-500" size={20} />,
  success: <MdCheckCircle className="text-green-500" size={20} />,
  warning: <MdWarning className="text-yellow-500" size={20} />,
  event: <MdEvent className="text-violet-500" size={20} />,
};

const typeBg = {
  info: 'bg-blue-50 border-blue-100',
  success: 'bg-green-50 border-green-100',
  warning: 'bg-yellow-50 border-yellow-100',
  event: 'bg-violet-50 border-violet-100',
};

export default function StudentNotifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    notificationAPI.getAll()
      .then(r => setNotifications(r.data))
      .catch(() => toast.error('Failed to load notifications'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const markRead = async (id) => {
    await notificationAPI.markRead(id);
    setNotifications(prev => prev.map(n => n._id === id ? { ...n, isRead: true } : n));
  };

  const markAllRead = async () => {
    await notificationAPI.markAllRead();
    setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
    toast.success('All marked as read');
  };

  const unreadCount = notifications.filter(n => !n.isRead).length;

  if (loading) return <Spinner />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Notifications"
        subtitle={unreadCount > 0 ? `${unreadCount} unread notifications` : 'All caught up!'}
        action={
          unreadCount > 0 && (
            <button onClick={markAllRead} className="btn-secondary flex items-center gap-2 text-sm">
              <MdDoneAll size={18} /> Mark All Read
            </button>
          )
        }
      />

      {notifications.length === 0 ? (
        <EmptyState icon="🔔" title="No notifications yet" description="You'll see announcements from admins here." />
      ) : (
        <div className="space-y-3">
          {notifications.map(n => (
            <div key={n._id}
              onClick={() => !n.isRead && markRead(n._id)}
              className={`card p-5 flex gap-4 border cursor-pointer transition-all hover:shadow-card-hover ${
                n.isRead ? 'bg-white border-gray-100' : `${typeBg[n.type] || 'bg-blue-50 border-blue-100'}`
              }`}>
              <div className="flex-shrink-0 mt-0.5">{typeIcons[n.type]}</div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <h3 className={`text-sm font-semibold ${n.isRead ? 'text-gray-700' : 'text-gray-900'}`}>
                    {n.title}
                    {!n.isRead && <span className="ml-2 inline-block w-2 h-2 bg-blue-500 rounded-full align-middle" />}
                  </h3>
                  <span className="text-xs text-gray-400 flex-shrink-0">{format(new Date(n.createdAt), 'MMM d, h:mm a')}</span>
                </div>
                <p className={`text-sm mt-1 ${n.isRead ? 'text-gray-500' : 'text-gray-700'}`}>{n.message}</p>
                {n.event && (
                  <p className="text-xs text-violet-600 font-medium mt-2">📅 {n.event.title}</p>
                )}
                <p className="text-xs text-gray-400 mt-1">From: {n.sentBy?.name}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
