import React, { useEffect, useState } from 'react';
import { eventAPI } from '../../services/api';
import EventCard from '../../components/common/EventCard';
import { Modal, Spinner, PageHeader, EmptyState } from '../../components/common/UI';
import toast from 'react-hot-toast';
import { MdAdd, MdSearch } from 'react-icons/md';

const CATEGORIES = ['Technical', 'Cultural', 'Sports', 'Academic', 'Workshop', 'Seminar', 'Other'];
const STATUSES = ['upcoming', 'ongoing', 'completed', 'cancelled'];

const emptyForm = {
  title: '', description: '', category: 'Technical', venue: '',
  date: '', time: '', registrationDeadline: '', capacity: '',
  clubName: '', prize: '', fee: 0, status: 'upcoming', tags: '',
};

export default function AdminEvents() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterCat, setFilterCat] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState(null);

  const fetchEvents = async () => {
    setLoading(true);
    try {
      const { data } = await eventAPI.getAll();
      setEvents(data);
    } catch {
      toast.error('Failed to load events');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchEvents(); }, []);

  const openCreate = () => {
    setEditingEvent(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEdit = (ev) => {
    setEditingEvent(ev);
    setForm({
      title: ev.title, description: ev.description, category: ev.category,
      venue: ev.venue, date: ev.date?.slice(0, 10), time: ev.time,
      registrationDeadline: ev.registrationDeadline?.slice(0, 10),
      capacity: ev.capacity, clubName: ev.clubName, prize: ev.prize || '',
      fee: ev.fee || 0, status: ev.status, tags: ev.tags?.join(', ') || '',
    });
    setModalOpen(true);
  };

  const confirmDelete = (id) => {
    setDeleteId(id);
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await eventAPI.delete(deleteId);
      toast.success('Event deleted');
      setEvents(events.filter(e => e._id !== deleteId));
    } catch {
      toast.error('Failed to delete event');
    } finally {
      setDeleteId(null);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { title, description, category, venue, date, time, registrationDeadline, capacity, clubName } = form;
    if (!title || !description || !venue || !date || !time || !registrationDeadline || !capacity || !clubName) {
      return toast.error('Please fill all required fields');
    }
    setSaving(true);
    try {
      const payload = {
        ...form,
        tags: form.tags ? form.tags.split(',').map(t => t.trim()) : [],
        capacity: Number(form.capacity),
        fee: Number(form.fee),
      };
      if (editingEvent) {
        const { data } = await eventAPI.update(editingEvent._id, payload);
        setEvents(events.map(e => e._id === editingEvent._id ? data : e));
        toast.success('Event updated!');
      } else {
        const { data } = await eventAPI.create(payload);
        setEvents([data, ...events]);
        toast.success('Event created!');
      }
      setModalOpen(false);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save event');
    } finally {
      setSaving(false);
    }
  };

  const filtered = events.filter(e => {
    const matchSearch = e.title.toLowerCase().includes(search.toLowerCase());
    const matchCat = filterCat === 'All' || e.category === filterCat;
    return matchSearch && matchCat;
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Manage Events"
        subtitle={`${events.length} total events`}
        action={
          <button onClick={openCreate} className="btn-primary flex items-center gap-2 text-sm">
            <MdAdd size={20} /> Create Event
          </button>
        }
      />

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <MdSearch size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
          <input type="text" placeholder="Search events..." value={search}
            onChange={e => setSearch(e.target.value)} className="input-field pl-10" />
        </div>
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

      {/* Events Grid */}
      {loading ? <Spinner /> : filtered.length === 0 ? (
        <EmptyState icon="📅" title="No events found" description="Create your first event to get started."
          action={<button onClick={openCreate} className="btn-primary text-sm">Create Event</button>} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filtered.map(ev => (
            <EventCard key={ev._id} event={ev} isAdmin onEdit={openEdit} onDelete={confirmDelete} />
          ))}
        </div>
      )}

      {/* Create/Edit Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)}
        title={editingEvent ? 'Edit Event' : 'Create New Event'} maxWidth="max-w-2xl">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <label className="label">Event Title *</label>
              <input type="text" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })}
                className="input-field" placeholder="e.g. Tech Fest 2025" />
            </div>
            <div className="col-span-2">
              <label className="label">Description *</label>
              <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })}
                className="input-field resize-none" rows={3} placeholder="Event description..." />
            </div>
            <div>
              <label className="label">Category *</label>
              <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} className="input-field">
                {CATEGORIES.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Status</label>
              <select value={form.status} onChange={e => setForm({ ...form, status: e.target.value })} className="input-field">
                {STATUSES.map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div className="col-span-2">
              <label className="label">Club Name *</label>
              <input type="text" value={form.clubName} onChange={e => setForm({ ...form, clubName: e.target.value })}
                className="input-field" placeholder="e.g. Tech Club" />
            </div>
            <div>
              <label className="label">Venue *</label>
              <input type="text" value={form.venue} onChange={e => setForm({ ...form, venue: e.target.value })}
                className="input-field" placeholder="e.g. Auditorium A" />
            </div>
            <div>
              <label className="label">Time *</label>
              <input type="time" value={form.time} onChange={e => setForm({ ...form, time: e.target.value })}
                className="input-field" />
            </div>
            <div>
              <label className="label">Event Date *</label>
              <input type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })}
                className="input-field" />
            </div>
            <div>
              <label className="label">Registration Deadline *</label>
              <input type="date" value={form.registrationDeadline}
                onChange={e => setForm({ ...form, registrationDeadline: e.target.value })} className="input-field" />
            </div>
            <div>
              <label className="label">Capacity *</label>
              <input type="number" min="1" value={form.capacity} onChange={e => setForm({ ...form, capacity: e.target.value })}
                className="input-field" placeholder="e.g. 100" />
            </div>
            <div>
              <label className="label">Fee (₹)</label>
              <input type="number" min="0" value={form.fee} onChange={e => setForm({ ...form, fee: e.target.value })}
                className="input-field" placeholder="0 = Free" />
            </div>
            <div className="col-span-2">
              <label className="label">Prize / Reward</label>
              <input type="text" value={form.prize} onChange={e => setForm({ ...form, prize: e.target.value })}
                className="input-field" placeholder="e.g. ₹5000 cash prize" />
            </div>
            <div className="col-span-2">
              <label className="label">Tags (comma-separated)</label>
              <input type="text" value={form.tags} onChange={e => setForm({ ...form, tags: e.target.value })}
                className="input-field" placeholder="e.g. coding, hackathon, prize" />
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary flex-1">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary flex-1 flex items-center justify-center gap-2">
              {saving && <span className="animate-spin border-2 border-white border-t-transparent rounded-full w-4 h-4" />}
              {saving ? 'Saving...' : editingEvent ? 'Update Event' : 'Create Event'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal isOpen={!!deleteId} onClose={() => setDeleteId(null)} title="Delete Event" maxWidth="max-w-md">
        <div className="space-y-4">
          <p className="text-gray-600">Are you sure you want to delete this event? This action cannot be undone.</p>
          <div className="flex gap-3">
            <button onClick={() => setDeleteId(null)} className="btn-secondary flex-1">Cancel</button>
            <button onClick={handleDelete} className="btn-danger flex-1">Delete Event</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
