import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { eventAPI, registrationAPI } from '../../services/api';
import { Spinner, PageHeader, Badge } from '../../components/common/UI';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import { MdArrowBack, MdSearch, MdCheckCircle, MdPeople } from 'react-icons/md';

export default function AdminParticipants() {
  const { eventId } = useParams();
  const navigate = useNavigate();
  const [event, setEvent] = useState(null);
  const [participants, setParticipants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const [evRes, parRes] = await Promise.all([
          eventAPI.getOne(eventId),
          eventAPI.getParticipants(eventId),
        ]);
        setEvent(evRes.data);
        setParticipants(parRes.data);
      } catch {
        toast.error('Failed to load participants');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [eventId]);

  const markAttended = async (regId) => {
    try {
      await registrationAPI.markAttended(regId);
      setParticipants(prev => prev.map(p =>
        p._id === regId ? { ...p, status: 'attended' } : p
      ));
      toast.success('Marked as attended');
    } catch {
      toast.error('Failed to mark attendance');
    }
  };

  const filtered = participants.filter(p =>
    p.student?.name?.toLowerCase().includes(search.toLowerCase()) ||
    p.student?.email?.toLowerCase().includes(search.toLowerCase()) ||
    p.student?.rollNumber?.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return <Spinner size="lg" />;

  return (
    <div className="space-y-6">
      <PageHeader
        title={event?.title || 'Participants'}
        subtitle={`${participants.length} registered participants`}
        action={
          <button onClick={() => navigate('/admin/events')} className="btn-secondary flex items-center gap-2 text-sm">
            <MdArrowBack size={18} /> Back to Events
          </button>
        }
      />

      {/* Event Summary */}
      {event && (
        <div className="card p-5 flex flex-wrap gap-6">
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <MdPeople size={18} className="text-blue-500" />
            <span>{event.registeredCount} / {event.capacity} registered</span>
          </div>
          <div className="text-sm text-gray-600">
            📅 {format(new Date(event.date), 'MMM d, yyyy')} at {event.time}
          </div>
          <div className="text-sm text-gray-600">📍 {event.venue}</div>
          <Badge label={event.status} />
        </div>
      )}

      {/* Search */}
      <div className="relative">
        <MdSearch size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
        <input type="text" placeholder="Search by name, email, roll number..."
          value={search} onChange={e => setSearch(e.target.value)}
          className="input-field pl-10 max-w-md" />
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                <th className="text-left py-3.5 px-5 text-xs font-semibold text-gray-500 uppercase tracking-wide">#</th>
                <th className="text-left py-3.5 px-5 text-xs font-semibold text-gray-500 uppercase tracking-wide">Name</th>
                <th className="text-left py-3.5 px-5 text-xs font-semibold text-gray-500 uppercase tracking-wide">Email</th>
                <th className="text-left py-3.5 px-5 text-xs font-semibold text-gray-500 uppercase tracking-wide">Roll No.</th>
                <th className="text-left py-3.5 px-5 text-xs font-semibold text-gray-500 uppercase tracking-wide">Department</th>
                <th className="text-left py-3.5 px-5 text-xs font-semibold text-gray-500 uppercase tracking-wide">Registered</th>
                <th className="text-left py-3.5 px-5 text-xs font-semibold text-gray-500 uppercase tracking-wide">Status</th>
                <th className="text-left py-3.5 px-5 text-xs font-semibold text-gray-500 uppercase tracking-wide">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center py-12 text-gray-400 text-sm">No participants found</td>
                </tr>
              ) : filtered.map((p, i) => (
                <tr key={p._id} className="hover:bg-gray-50 transition-colors">
                  <td className="py-3.5 px-5 text-sm text-gray-500">{i + 1}</td>
                  <td className="py-3.5 px-5">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-bold text-xs flex-shrink-0">
                        {p.student?.name?.charAt(0).toUpperCase()}
                      </div>
                      <span className="text-sm font-semibold text-gray-800">{p.student?.name}</span>
                    </div>
                  </td>
                  <td className="py-3.5 px-5 text-sm text-gray-500">{p.student?.email}</td>
                  <td className="py-3.5 px-5 text-sm text-gray-600 font-medium">{p.student?.rollNumber || '—'}</td>
                  <td className="py-3.5 px-5 text-sm text-gray-500">{p.student?.department || '—'}</td>
                  <td className="py-3.5 px-5 text-sm text-gray-500">{format(new Date(p.registeredAt), 'MMM d, h:mm a')}</td>
                  <td className="py-3.5 px-5"><Badge label={p.status} /></td>
                  <td className="py-3.5 px-5">
                    {p.status !== 'attended' && p.status !== 'cancelled' ? (
                      <button onClick={() => markAttended(p._id)}
                        className="flex items-center gap-1.5 text-xs font-semibold text-green-600 hover:bg-green-50 px-3 py-1.5 rounded-lg transition-colors">
                        <MdCheckCircle size={15} /> Mark Attended
                      </button>
                    ) : (
                      <span className="text-xs text-gray-400 italic">{p.status === 'attended' ? 'Attended ✓' : 'Cancelled'}</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
