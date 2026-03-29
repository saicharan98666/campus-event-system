import React from 'react';
import { MdClose, MdStar, MdStarBorder } from 'react-icons/md';

// ─── Modal ───────────────────────────────────────────────
export function Modal({ isOpen, onClose, title, children, maxWidth = 'max-w-lg' }) {
  if (!isOpen) return null;
  return (
    <div className="modal-backdrop" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className={`modal-box ${maxWidth} w-full`}>
        <div className="flex items-center justify-between p-6 border-b border-gray-100">
          <h2 className="text-lg font-bold text-gray-900">{title}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg p-1 transition-colors">
            <MdClose size={20} />
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}

// ─── Spinner ─────────────────────────────────────────────
export function Spinner({ size = 'md' }) {
  const sizes = { sm: 'h-5 w-5', md: 'h-8 w-8', lg: 'h-12 w-12' };
  return (
    <div className="flex items-center justify-center py-12">
      <div className={`animate-spin rounded-full border-4 border-blue-100 border-t-blue-600 ${sizes[size]}`} />
    </div>
  );
}

// ─── Badge ───────────────────────────────────────────────
const badgeColors = {
  Technical: 'bg-blue-100 text-blue-700',
  Cultural: 'bg-pink-100 text-pink-700',
  Sports: 'bg-green-100 text-green-700',
  Academic: 'bg-yellow-100 text-yellow-700',
  Workshop: 'bg-orange-100 text-orange-700',
  Seminar: 'bg-purple-100 text-purple-700',
  Other: 'bg-gray-100 text-gray-600',
  upcoming: 'bg-blue-100 text-blue-700',
  ongoing: 'bg-green-100 text-green-700',
  completed: 'bg-gray-100 text-gray-600',
  cancelled: 'bg-red-100 text-red-700',
  registered: 'bg-blue-100 text-blue-700',
  attended: 'bg-green-100 text-green-700',
  waitlisted: 'bg-yellow-100 text-yellow-700',
};

export function Badge({ label, type }) {
  const color = badgeColors[label] || badgeColors[type] || 'bg-gray-100 text-gray-600';
  return <span className={`badge ${color}`}>{label}</span>;
}

// ─── StatCard ────────────────────────────────────────────
export function StatCard({ icon, label, value, color = 'blue', trend }) {
  const colors = {
    blue: 'bg-blue-50 text-blue-600',
    violet: 'bg-violet-50 text-violet-600',
    green: 'bg-green-50 text-green-600',
    orange: 'bg-orange-50 text-orange-600',
    red: 'bg-red-50 text-red-600',
  };
  return (
    <div className="stat-card card-hover">
      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 ${colors[color]}`}>
        {icon}
      </div>
      <div>
        <p className="text-sm text-gray-500 font-medium">{label}</p>
        <p className="text-2xl font-bold text-gray-900">{value}</p>
        {trend && <p className="text-xs text-green-600 font-medium mt-0.5">{trend}</p>}
      </div>
    </div>
  );
}

// ─── Star Rating ─────────────────────────────────────────
export function StarRating({ rating, setRating, readonly = false }) {
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          disabled={readonly}
          onClick={() => setRating && setRating(star)}
          className={`text-2xl transition-transform ${!readonly ? 'hover:scale-110 cursor-pointer' : 'cursor-default'}`}
        >
          {star <= rating
            ? <MdStar className="text-yellow-400" />
            : <MdStarBorder className="text-gray-300" />}
        </button>
      ))}
    </div>
  );
}

// ─── Empty State ─────────────────────────────────────────
export function EmptyState({ icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <div className="text-6xl mb-4">{icon}</div>
      <h3 className="text-lg font-semibold text-gray-700 mb-2">{title}</h3>
      <p className="text-gray-400 text-sm mb-6 max-w-xs">{description}</p>
      {action}
    </div>
  );
}

// ─── Page Header ─────────────────────────────────────────
export function PageHeader({ title, subtitle, action }) {
  return (
    <div className="flex items-start justify-between mb-6">
      <div>
        <h1 className="page-title">{title}</h1>
        {subtitle && <p className="text-gray-500 text-sm mt-1">{subtitle}</p>}
      </div>
      {action && <div>{action}</div>}
    </div>
  );
}
