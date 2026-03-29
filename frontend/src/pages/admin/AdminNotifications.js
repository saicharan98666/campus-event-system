import React, { useEffect, useState } from 'react';
import { notificationAPI } from '../../services/api';
import { Modal, Spinner, PageHeader, EmptyState } from '../../components/common/UI';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import { MdAdd, MdNotifications, MdInfo, MdCheckCircle, MdWarning, MdEvent } from 'react-icons/md';

const typeIcons = {
  info: <MdInfo className="text-blue-500" size={18} />,
  success: <MdCheckCircle className="text-green-500" size={18} />,
  warning: <MdWarning className="text-yellow-500" size={18} />,
  event: <MdEvent className="text-violet-500" size={18} />,
};

const typeBg = {
  info: 'bg-blue-50',
  success: 'bg-green-50',
  warning: 'bg-yellow-50',
  event: 'bg-violet-50',
};

export default function AdminNotifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ title: '', message: '', type: 'info', recipients: 'all' });
  const [sending, setSending] = useState(false);

  useEffect(() => {
    notificationAPI.getAll()
      .then(r => setNotifications(r.data))
      .catch(() => toast.error('Failed to load notifications'))
      .finally(() => setLoading(false));
  }, []);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!form.title || !form.message) return toast.error('Please fill all fields');
    setSending(true);
    try {
      const { data } = await notificationAPI.send(form);
      setNotifications([data, ...notifications]);
      toast.success('Notification sent!');
      setModalOpen(false);
      setForm({ title: '', message: '', type: 'info', recipients: 'all' });
    } catch {
      toast.error('Failed to send notification');
    } finally {
      setSending(false);
    }
  };

  if (loading) return <Spinner />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Notifications"
        subtitle="Send announcements to students"
        action={
          <button onClick={() => setModalOpen(true)} className="btn-primary flex items-center gap-2 text-sm">
            <MdAdd size={20} /> Send Notification
          </button>
        }
      />

      {notifications.length === 0 ? (
        <EmptyState icon="🔔" title="No notifications sent" description="Send your first notification to students."
          action={<button onClick={() => setModalOpen(true)} className="btn-primary text-sm">Send Now</button>} />
      ) : (
        <div className="space-y-3">
          {notifications.map(n => (
            <div key={n._id} className={`card p-5 flex gap-4 ${typeBg[n.type] || 'bg-white'}`}>
              <div className="flex-shrink-0 mt-0.5">{typeIcons[n.type]}</div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-semibold text-gray-900 text-sm">{n.title}</h3>
                  <span className="text-xs text-gray-400 flex-shrink-0">{format(new Date(n.createdAt), 'MMM d, h:mm a')}</span>
                </div>
                <p className="text-gray-600 text-sm mt-1">{n.message}</p>
                <div className="flex items-center gap-3 mt-2">
                  <span className="text-xs text-gray-400">To: <strong className="text-gray-600 capitalize">{n.recipients}</strong></span>
                  <span className="text-xs text-gray-400">By: {n.sentBy?.name}</span>
                  <span className={`badge text-xs ${
                    n.type === 'info' ? 'bg-blue-100 text-blue-700' :
                    n.type === 'success' ? 'bg-green-100 text-green-700' :
                    n.type === 'warning' ? 'bg-yellow-100 text-yellow-700' :
                    'bg-violet-100 text-violet-700'
                  }`}>{n.type}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Send Notification">
        <form onSubmit={handleSend} className="space-y-4">
          <div>
            <label className="label">Title *</label>
            <input type="text" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })}
              className="input-field" placeholder="Notification title" />
          </div>
          <div>
            <label className="label">Message *</label>
            <textarea value={form.message} onChange={e => setForm({ ...form, message: e.target.value })}
              className="input-field resize-none" rows={4} placeholder="Your message to students..." />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Type</label>
              <select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })} className="input-field">
                <option value="info">Info</option>
                <option value="success">Success</option>
                <option value="warning">Warning</option>
                <option value="event">Event</option>
              </select>
            </div>
            <div>
              <label className="label">Recipients</label>
              <select value={form.recipients} onChange={e => setForm({ ...form, recipients: e.target.value })} className="input-field">
                <option value="all">All Users</option>
                <option value="students">Students Only</option>
              </select>
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary flex-1">Cancel</button>
            <button type="submit" disabled={sending} className="btn-primary flex-1 flex items-center justify-center gap-2">
              {sending && <span className="animate-spin border-2 border-white border-t-transparent rounded-full w-4 h-4" />}
              {sending ? 'Sending...' : 'Send Notification'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
