import React from 'react';
import { useNavigate } from 'react-router-dom';
import { MdCalendarToday, MdLocationOn, MdPeople, MdAccessTime } from 'react-icons/md';
import { format } from 'date-fns';
import { Badge } from './UI';

const categoryColors = {
  Technical: 'from-blue-500 to-blue-700',
  Cultural: 'from-pink-500 to-rose-600',
  Sports: 'from-green-500 to-emerald-700',
  Academic: 'from-yellow-500 to-amber-600',
  Workshop: 'from-orange-500 to-orange-700',
  Seminar: 'from-purple-500 to-violet-700',
  Other: 'from-gray-500 to-gray-700',
};

export default function EventCard({ event, isAdmin = false, onEdit, onDelete }) {
  const navigate = useNavigate();
  const spotsLeft = event.capacity - event.registeredCount;
  const isFull = spotsLeft <= 0;
  const isPast = new Date(event.date) < new Date();
  const gradient = categoryColors[event.category] || 'from-gray-500 to-gray-700';

  return (
    <div
      className="card card-hover overflow-hidden cursor-pointer"
      onClick={() => !isAdmin && navigate(`/student/events/${event._id}`)}
    >
      {/* Color Banner */}
      <div className={`h-2 bg-gradient-to-r ${gradient}`} />

      <div className="p-5">
        {/* Header */}
        <div className="flex items-start justify-between gap-2 mb-3">
          <div className="flex-1 min-w-0">
            <h3 className="font-bold text-gray-900 text-base leading-tight line-clamp-2">{event.title}</h3>
            <p className="text-xs text-gray-500 mt-1 font-medium">{event.clubName}</p>
          </div>
          <Badge label={event.category} />
        </div>

        {/* Description */}
        <p className="text-gray-500 text-sm line-clamp-2 mb-4">{event.description}</p>

        {/* Details */}
        <div className="space-y-1.5 mb-4">
          <div className="flex items-center gap-2 text-xs text-gray-500">
            <MdCalendarToday size={14} className="text-blue-500 flex-shrink-0" />
            <span>{format(new Date(event.date), 'EEE, MMM d, yyyy')}</span>
          </div>
          <div className="flex items-center gap-2 text-xs text-gray-500">
            <MdAccessTime size={14} className="text-blue-500 flex-shrink-0" />
            <span>{event.time}</span>
          </div>
          <div className="flex items-center gap-2 text-xs text-gray-500">
            <MdLocationOn size={14} className="text-blue-500 flex-shrink-0" />
            <span className="truncate">{event.venue}</span>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between pt-3 border-t border-gray-100">
          <div className="flex items-center gap-1.5">
            <MdPeople size={15} className="text-gray-400" />
            <span className={`text-xs font-semibold ${isFull ? 'text-red-500' : 'text-gray-600'}`}>
              {isFull ? 'Full' : `${spotsLeft} spots left`}
            </span>
          </div>

          {isAdmin ? (
            <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
              <button
                onClick={() => onEdit(event)}
                className="text-xs font-semibold text-blue-600 hover:bg-blue-50 px-3 py-1.5 rounded-lg transition-colors"
              >
                Edit
              </button>
              <button
                onClick={() => onDelete(event._id)}
                className="text-xs font-semibold text-red-500 hover:bg-red-50 px-3 py-1.5 rounded-lg transition-colors"
              >
                Delete
              </button>
            </div>
          ) : (
            <Badge label={event.status} />
          )}
        </div>

        {/* Capacity bar */}
        <div className="mt-3">
          <div className="w-full bg-gray-100 rounded-full h-1.5">
            <div
              className={`h-1.5 rounded-full transition-all ${isFull ? 'bg-red-400' : 'bg-blue-500'}`}
              style={{ width: `${Math.min((event.registeredCount / event.capacity) * 100, 100)}%` }}
            />
          </div>
          <p className="text-xs text-gray-400 mt-1">{event.registeredCount}/{event.capacity} registered</p>
        </div>
      </div>
    </div>
  );
}
