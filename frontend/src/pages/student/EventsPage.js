import React, { useEffect, useState } from 'react';
import { eventAPI } from '../../services/api';
import EventCard from '../../components/common/EventCard';
import { Spinner, EmptyState, PageHeader } from '../../components/common/UI';
import toast from 'react-hot-toast';
import { MdSearch, MdFilterList } from 'react-icons/md';

const CATEGORIES = ['Technical', 'Cultural', 'Sports', 'Academic', 'Workshop', 'Seminar', 'Other'];

export default function EventsPage() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterCat, setFilterCat] = useState('All');
  const [filterStatus, setFilterStatus] = useState('upcoming');

  useEffect(() => {
    setLoading(true);
    eventAPI.getAll({ status: filterStatus || undefined })
      .then(r => setEvents(r.data))
      .catch(() => toast.error('Failed to load events'))
      .finally(() => setLoading(false));
  }, [filterStatus]);

  const filtered = events.filter(e => {
    const matchSearch = e.title.toLowerCase().includes(search.toLowerCase()) ||
      e.description.toLowerCase().includes(search.toLowerCase()) ||
      e.clubName.toLowerCase().includes(search.toLowerCase());
    const matchCat = filterCat === 'All' || e.category === filterCat;
    return matchSearch && matchCat;
  });

  return (
    <div className="space-y-6">
      <PageHeader title="Browse Events" subtitle={`${filtered.length} events available`} />

      {/* Search + Filters */}
      <div className="space-y-3">
        <div className="relative">
          <MdSearch size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
          <input type="text" placeholder="Search events, clubs, keywords..."
            value={search} onChange={e => setSearch(e.target.value)}
            className="input-field pl-10" />
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          {/* Status filter */}
          <div className="flex gap-2">
            {['', 'upcoming', 'ongoing', 'completed'].map(s => (
              <button key={s} onClick={() => setFilterStatus(s)}
                className={`px-3 py-2 rounded-xl text-xs font-semibold border transition-all ${
                  filterStatus === s ? 'bg-violet-600 text-white border-violet-600' : 'bg-white text-gray-600 border-gray-200 hover:border-violet-300'
                }`}>
                {s === '' ? 'All Status' : s.charAt(0).toUpperCase() + s.slice(1)}
              </button>
            ))}
          </div>

          {/* Category filter */}
          <div className="flex gap-2 flex-wrap">
            {['All', ...CATEGORIES].map(cat => (
              <button key={cat} onClick={() => setFilterCat(cat)}
                className={`px-3 py-2 rounded-xl text-xs font-semibold border transition-all ${
                  filterCat === cat ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-gray-600 border-gray-200 hover:border-blue-300'
                }`}>
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Events */}
      {loading ? <Spinner /> : filtered.length === 0 ? (
        <EmptyState icon="🔍" title="No events found" description="Try adjusting your filters or search terms." />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filtered.map(ev => <EventCard key={ev._id} event={ev} />)}
        </div>
      )}
    </div>
  );
}
