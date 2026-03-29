import React, { useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  MdDashboard, MdEvent, MdPeople, MdNotifications, MdLogout, MdMenu, MdClose,
  MdGroup, MdSchool, MdSettings
} from 'react-icons/md';
import toast from 'react-hot-toast';
import ProfileSettings from './ProfileSettings';

const navItems = [
  { to: '/admin/dashboard', icon: <MdDashboard size={20} />, label: 'Dashboard' },
  { to: '/admin/events', icon: <MdEvent size={20} />, label: 'Events' },
  { to: '/admin/users', icon: <MdGroup size={20} />, label: 'Students' },
  { to: '/admin/notifications', icon: <MdNotifications size={20} />, label: 'Notifications' },
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showProfile, setShowProfile] = useState(false);

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully');
    navigate('/login');
  };

  const sidebarContent = (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="p-6 border-b border-blue-700/30">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-white/20 rounded-xl flex items-center justify-center">
            <MdSchool size={22} className="text-white" />
          </div>
          <div>
            <h1 className="text-white font-bold text-base leading-none">CampusEvents</h1>
            <p className="text-blue-200 text-xs mt-0.5">Admin Portal</p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 p-4 space-y-1">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            onClick={() => setSidebarOpen(false)}
            className={({ isActive }) =>
              `sidebar-link ${isActive ? 'bg-white/15 text-white' : 'text-blue-100 hover:bg-white/10 hover:text-white'}`
            }
          >
            {item.icon}
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      {/* User info + logout */}
      <div className="p-4 border-t border-blue-700/30">
        <div className="flex items-center gap-3 mb-3 px-2">
          <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center text-white font-bold text-sm overflow-hidden shrink-0 border border-white/20 shadow-sm">
            {user?.profilePicture ? (
              <img src={user.profilePicture} alt="Avatar" className="w-full h-full object-cover" />
            ) : (
              user?.name?.charAt(0).toUpperCase()
            )}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-white text-sm font-semibold truncate">{user?.name}</p>
            <p className="text-blue-200 text-xs truncate">{user?.email}</p>
          </div>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setShowProfile(true)} className="sidebar-link flex-1 justify-center text-blue-100 hover:bg-white/10 hover:text-white px-2 py-2">
            <MdSettings size={18} />
            <span className="text-xs">Profile</span>
          </button>
          <button onClick={handleLogout} className="sidebar-link flex-1 justify-center text-blue-100 hover:bg-white/10 hover:text-red-300 px-2 py-2">
            <MdLogout size={18} />
            <span className="text-xs">Logout</span>
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-64 bg-gradient-to-b from-blue-700 to-blue-900 flex-col flex-shrink-0">
        {sidebarContent}
      </aside>

      {/* Mobile Sidebar */}
      {sidebarOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="fixed inset-0 bg-black/50" onClick={() => setSidebarOpen(false)} />
          <aside className="relative z-10 w-64 bg-gradient-to-b from-blue-700 to-blue-900 flex flex-col">
            <button className="absolute top-4 right-4 text-white" onClick={() => setSidebarOpen(false)}>
              <MdClose size={24} />
            </button>
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Mobile header */}
        <header className="lg:hidden bg-white border-b border-gray-200 px-4 py-3 flex items-center gap-3">
          <button onClick={() => setSidebarOpen(true)} className="text-gray-600">
            <MdMenu size={24} />
          </button>
          <span className="font-bold text-gray-900">CampusEvents</span>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-6 relative">
          <div className="max-w-7xl mx-auto animate-fadeIn">
            <Outlet />
          </div>
        </main>
      </div>
      {showProfile && <ProfileSettings onClose={() => setShowProfile(false)} />}
    </div>
  );
}
