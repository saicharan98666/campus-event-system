import React, { useEffect, useState } from 'react';
import { dashboardAPI } from '../../services/api';
import { StatCard, Spinner, PageHeader } from '../../components/common/UI';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from 'recharts';
import { MdEvent, MdPeople, MdBookmark, MdTrendingUp } from 'react-icons/md';

const COLORS = ['#3b82f6', '#8b5cf6', '#10b981', '#f59e0b', '#ef4444', '#06b6d4', '#ec4899'];
const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dashboardAPI.admin()
      .then(r => setData(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner size="lg" />;
  if (!data) return <p className="text-gray-500">Failed to load dashboard.</p>;

  const monthlyData = data.monthlyRegistrations.map(m => ({
    name: MONTHS[m._id.month - 1],
    registrations: m.count,
  }));

  const categoryData = data.eventsByCategory.map(c => ({
    name: c._id,
    value: c.count,
  }));

  return (
    <div className="space-y-6">
      <PageHeader
        title="Admin Dashboard"
        subtitle="Overview of all campus events and registrations"
      />

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={<MdEvent size={24} />} label="Total Events" value={data.stats.totalEvents} color="blue" />
        <StatCard icon={<MdPeople size={24} />} label="Total Students" value={data.stats.totalStudents} color="violet" />
        <StatCard icon={<MdBookmark size={24} />} label="Registrations" value={data.stats.totalRegistrations} color="green" />
        <StatCard icon={<MdTrendingUp size={24} />} label="Upcoming Events" value={data.stats.upcomingEvents} color="orange" />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Monthly Registrations Bar Chart */}
        <div className="card p-6 lg:col-span-2">
          <h2 className="section-title mb-6">Monthly Registrations</h2>
          {monthlyData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={monthlyData} barSize={28}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)', fontSize: 13 }}
                  cursor={{ fill: '#f1f5f9' }}
                />
                <Bar dataKey="registrations" fill="#3b82f6" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-52 flex items-center justify-center text-gray-400 text-sm">No registration data yet</div>
          )}
        </div>

        {/* Events by Category Pie */}
        <div className="card p-6">
          <h2 className="section-title mb-4">Events by Category</h2>
          {categoryData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={categoryData} cx="50%" cy="50%" innerRadius={55} outerRadius={80}
                  dataKey="value" paddingAngle={4}>
                  {categoryData.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)', fontSize: 13 }} />
                <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-52 flex items-center justify-center text-gray-400 text-sm">No events yet</div>
          )}
        </div>
      </div>

      {/* Top Events + Recent Events */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Events */}
        <div className="card p-6">
          <h2 className="section-title mb-4">Top Events by Registrations</h2>
          <div className="space-y-3">
            {data.topEvents.length === 0 && <p className="text-gray-400 text-sm">No events yet.</p>}
            {data.topEvents.map((ev, i) => (
              <div key={ev._id} className="flex items-center gap-3">
                <span className="w-6 h-6 rounded-full bg-blue-100 text-blue-600 text-xs font-bold flex items-center justify-center flex-shrink-0">
                  {i + 1}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-gray-800 truncate">{ev.title}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <div className="flex-1 bg-gray-100 rounded-full h-1.5">
                      <div
                        className="bg-blue-500 h-1.5 rounded-full"
                        style={{ width: `${Math.min((ev.registeredCount / ev.capacity) * 100, 100)}%` }}
                      />
                    </div>
                    <span className="text-xs text-gray-500 flex-shrink-0">{ev.registeredCount}/{ev.capacity}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Events */}
        <div className="card p-6">
          <h2 className="section-title mb-4">Recent Events</h2>
          <div className="space-y-3">
            {data.recentEvents.length === 0 && <p className="text-gray-400 text-sm">No events yet.</p>}
            {data.recentEvents.map((ev) => (
              <div key={ev._id} className="flex items-start gap-3 p-3 rounded-xl hover:bg-gray-50 transition-colors">
                <div className="w-9 h-9 bg-blue-100 rounded-xl flex items-center justify-center flex-shrink-0">
                  <MdEvent size={18} className="text-blue-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-gray-800 truncate">{ev.title}</p>
                  <p className="text-xs text-gray-400 mt-0.5">By {ev.organizer?.name} · {ev.category}</p>
                </div>
                <span className={`badge text-xs ${
                  ev.status === 'upcoming' ? 'bg-blue-100 text-blue-700' :
                  ev.status === 'completed' ? 'bg-gray-100 text-gray-600' :
                  'bg-green-100 text-green-700'
                }`}>{ev.status}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
