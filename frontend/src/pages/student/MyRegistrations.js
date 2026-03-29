import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { registrationAPI } from '../../services/api';
import { Spinner, EmptyState, PageHeader, Badge, Modal } from '../../components/common/UI';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import { MdCalendarToday, MdLocationOn, MdAccessTime, MdEvent } from 'react-icons/md';

export default function MyRegistrations() {
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [cancelId, setCancelId] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    registrationAPI.getMy()
      .then(r => setRegistrations(r.data))
      .catch(() => toast.error('Failed to load registrations'))
      .finally(() => setLoading(false));
  }, []);

  const handleCancel = async () => {
    if (!cancelId) return;
    try {
      await registrationAPI.cancel(cancelId);
      setRegistrations(prev => prev.filter(r => r.event?._id !== cancelId));
      toast.success('Registration cancelled');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to cancel');
    } finally {
      setCancelId(null);
    }
  };

  const filtered = registrations.filter(r => {
    if (!r.event) return false;
    if (filter === 'upcoming') return new Date(r.event.date) >= new Date();
    if (filter === 'past') return new Date(r.event.date) < new Date();
    return true;
  });

  if (loading) return <Spinner />;

  return (
    <div className="space-y-6">
      <PageHeader title="My Registrations" subtitle={`${registrations.length} total registrations`} />

      {/* Filter Tabs */}
      <div className="flex gap-2 border-b border-gray-200">
        {[['all', 'All'], ['upcoming', 'Upcoming'], ['past', 'Past']].map(([val, label]) => (
          <button key={val} onClick={() => setFilter(val)}
            className={`pb-3 px-4 text-sm font-semibold border-b-2 transition-all ${
              filter === val ? 'border-violet-600 text-violet-600' : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}>
            {label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon="📋" title="No registrations found" description="Register for events to see them here."
          action={<button onClick={() => navigate('/student/events')} className="btn-primary text-sm">Browse Events</button>} />
      ) : (
        <div className="space-y-4">
          {filtered.map(reg => {
            if (!reg.event) return null;
            const ev = reg.event;
            const isPast = new Date(ev.date) < new Date();
            const isDeadlinePassed = new Date() > new Date(ev.registrationDeadline);
            return (
              <div key={reg._id} className="card p-5 hover:shadow-card-hover transition-all">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-violet-100 rounded-2xl flex items-center justify-center flex-shrink-0">
                    <MdEvent size={24} className="text-violet-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-3 flex-wrap">
                      <div>
                        <h3 className="font-bold text-gray-900 cursor-pointer hover:text-blue-600 transition-colors"
                          onClick={() => navigate(`/student/events/${ev._id}`)}>
                          {ev.title}
                        </h3>
                        <p className="text-xs text-gray-500 mt-0.5 font-medium">{ev.organizer?.name} · {ev.category}</p>
                      </div>
                      <div className="flex gap-2 flex-wrap">
                        <Badge label={reg.status} />
                        <Badge label={ev.status} />
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-4 mt-3">
                      <div className="flex items-center gap-1.5 text-xs text-gray-500">
                        <MdCalendarToday size={13} className="text-blue-500" />
                        {format(new Date(ev.date), 'EEE, MMM d, yyyy')}
                      </div>
                      <div className="flex items-center gap-1.5 text-xs text-gray-500">
                        <MdAccessTime size={13} className="text-blue-500" />
                        {ev.time}
                      </div>
                      <div className="flex items-center gap-1.5 text-xs text-gray-500">
                        <MdLocationOn size={13} className="text-blue-500" />
                        {ev.venue}
                      </div>
                    </div>

                    <div className="flex items-center justify-between mt-4 pt-3 border-t border-gray-100">
                      <p className="text-xs text-gray-400">
                        Registered on {format(new Date(reg.registeredAt), 'MMM d, yyyy')}
                      </p>
                      <div className="flex gap-2">
                        <button onClick={() => navigate(`/student/events/${ev._id}`)}
                          className="text-xs font-semibold text-blue-600 hover:bg-blue-50 px-3 py-1.5 rounded-lg transition-colors">
                          View Details
                        </button>
                        {!isPast && !isDeadlinePassed && reg.status === 'registered' && (
                          <button onClick={() => setCancelId(ev._id)}
                            className="text-xs font-semibold text-red-500 hover:bg-red-50 px-3 py-1.5 rounded-lg transition-colors">
                            Cancel
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Cancel Confirmation Modal */}
      <Modal isOpen={!!cancelId} onClose={() => setCancelId(null)} title="Cancel Registration" maxWidth="max-w-md">
        <div className="space-y-4">
          <p className="text-gray-600">Are you sure you want to cancel your registration for this event? This action cannot be undone.</p>
          <div className="flex gap-3">
            <button onClick={() => setCancelId(null)} className="btn-secondary flex-1">Go Back</button>
            <button onClick={handleCancel} className="btn-danger flex-1">Confirm Cancellation</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
