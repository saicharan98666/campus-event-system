import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { dashboardAPI } from '../../services/api';
import { StatCard, Spinner, PageHeader } from '../../components/common/UI';
import { useAuth } from '../../context/AuthContext';
import { format } from 'date-fns';
import { MdEvent, MdBookmark, MdCheckCircle, MdExplore } from 'react-icons/md';

export default function StudentDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dashboardAPI.student()
      .then(r => setData(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner size="lg" />;

  const upcomingRegs = data?.upcomingRegistrations?.filter(r => r.event) || [];

  return (
    <div className="space-y-6">
      {/* Welcome */}
      <div className="card p-6 bg-gradient-to-r from-violet-600 to-blue-600 text-white">
        <p className="text-violet-200 text-sm font-medium">Welcome back,</p>
        <h1 className="text-2xl font-bold mt-1">{user?.name} 👋</h1>
        <p className="text-violet-100 text-sm mt-2">{user?.department} {user?.rollNumber ? `· ${user.rollNumber}` : ''}</p>
        <button onClick={() => navigate('/student/events')}
          className="mt-4 bg-white/20 hover:bg-white/30 text-white text-sm font-semibold px-4 py-2 rounded-xl transition-all flex items-center gap-2 w-fit">
          <MdExplore size={18} /> Discover Events
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        <StatCard icon={<MdBookmark size={24} />} label="My Registrations" value={data?.stats?.myRegistrations || 0} color="violet" />
        <StatCard icon={<MdCheckCircle size={24} />} label="Events Attended" value={data?.stats?.attended || 0} color="green" />
        <StatCard icon={<MdEvent size={24} />} label="Available Events" value={data?.stats?.availableEvents || 0} color="blue" />
      </div>

      {/* Upcoming Registered Events */}
      <div className="card p-6">
        <div className="flex items-center justify-between mb-5">
          <h2 className="section-title">My Upcoming Events</h2>
          <button onClick={() => navigate('/student/registrations')}
            className="text-sm font-semibold text-blue-600 hover:underline">View all</button>
        </div>

        {upcomingRegs.length === 0 ? (
          <div className="text-center py-10">
            <p className="text-4xl mb-3">🎯</p>
            <p className="text-gray-600 font-medium">No upcoming registered events</p>
            <p className="text-gray-400 text-sm mt-1">Browse events and register to see them here</p>
            <button onClick={() => navigate('/student/events')} className="btn-primary text-sm mt-4">
              Browse Events
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {upcomingRegs.map(reg => (
              <div key={reg._id}
                onClick={() => navigate(`/student/events/${reg.event._id}`)}
                className="flex items-center gap-4 p-4 rounded-xl border border-gray-100 hover:border-blue-200 hover:bg-blue-50/50 cursor-pointer transition-all">
                <div className="w-10 h-10 bg-violet-100 rounded-xl flex items-center justify-center flex-shrink-0">
                  <MdEvent size={20} className="text-violet-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-gray-800 truncate">{reg.event.title}</p>
                  <p className="text-xs text-gray-400 mt-0.5">
                    📅 {format(new Date(reg.event.date), 'EEE, MMM d')} · 📍 {reg.event.venue}
                  </p>
                </div>
                <span className="badge bg-violet-100 text-violet-700 flex-shrink-0">{reg.event.category}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 gap-4">
        <button onClick={() => navigate('/student/events')}
          className="card card-hover p-5 flex flex-col items-center gap-3 text-center cursor-pointer">
          <div className="w-12 h-12 bg-blue-100 rounded-2xl flex items-center justify-center">
            <MdExplore size={24} className="text-blue-600" />
          </div>
          <div>
            <p className="font-semibold text-gray-800 text-sm">Browse Events</p>
            <p className="text-xs text-gray-400 mt-0.5">Discover upcoming events</p>
          </div>
        </button>
        <button onClick={() => navigate('/student/registrations')}
          className="card card-hover p-5 flex flex-col items-center gap-3 text-center cursor-pointer">
          <div className="w-12 h-12 bg-violet-100 rounded-2xl flex items-center justify-center">
            <MdBookmark size={24} className="text-violet-600" />
          </div>
          <div>
            <p className="font-semibold text-gray-800 text-sm">My Registrations</p>
            <p className="text-xs text-gray-400 mt-0.5">View your registered events</p>
          </div>
        </button>
      </div>
    </div>
  );
}
