import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { eventAPI, registrationAPI, feedbackAPI } from '../../services/api';
import { Spinner, Badge, Modal, StarRating } from '../../components/common/UI';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import {
  MdArrowBack, MdCalendarToday, MdLocationOn, MdAccessTime, MdPeople,
  MdEmojiEvents, MdAttachMoney, MdCheckCircle, MdLabel
} from 'react-icons/md';

export default function EventDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isRegistered, setIsRegistered] = useState(false);
  const [regId, setRegId] = useState(null);
  const [registering, setRegistering] = useState(false);
  const [feedbackModal, setFeedbackModal] = useState(false);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [submittingFeedback, setSubmittingFeedback] = useState(false);
  const [hasFeedback, setHasFeedback] = useState(false);
  const [cancelModalOpen, setCancelModalOpen] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const [evRes, regRes] = await Promise.all([
          eventAPI.getOne(id),
          registrationAPI.check(id),
        ]);
        setEvent(evRes.data);
        setIsRegistered(regRes.data.isRegistered);
        if (regRes.data.registration) setRegId(regRes.data.registration._id);
      } catch {
        toast.error('Failed to load event');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  const handleRegister = async () => {
    setRegistering(true);
    try {
      await registrationAPI.register(id);
      setIsRegistered(true);
      setEvent(prev => ({ ...prev, registeredCount: prev.registeredCount + 1 }));
      toast.success('Successfully registered for the event!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setRegistering(false);
    }
  };

  const handleCancel = async () => {
    setCancelModalOpen(false);
    setRegistering(true);
    try {
      await registrationAPI.cancel(id);
      setIsRegistered(false);
      setEvent(prev => ({ ...prev, registeredCount: Math.max(0, prev.registeredCount - 1) }));
      toast.success('Registration cancelled');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to cancel');
    } finally {
      setRegistering(false);
    }
  };

  const handleFeedbackSubmit = async (e) => {
    e.preventDefault();
    if (!rating) return toast.error('Please select a rating');
    setSubmittingFeedback(true);
    try {
      await feedbackAPI.submit(id, { rating, comment });
      toast.success('Feedback submitted! Thank you.');
      setFeedbackModal(false);
      setHasFeedback(true);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit feedback');
    } finally {
      setSubmittingFeedback(false);
    }
  };

  if (loading) return <Spinner size="lg" />;
  if (!event) return <div className="text-gray-500">Event not found.</div>;

  const isFull = event.registeredCount >= event.capacity;
  const isDeadlinePassed = new Date() > new Date(event.registrationDeadline);
  const isCompleted = event.status === 'completed';
  const spotsLeft = event.capacity - event.registeredCount;
  const fillPercent = Math.min((event.registeredCount / event.capacity) * 100, 100);

  return (
    <div className="space-y-6 max-w-3xl">
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-gray-500 hover:text-gray-800 text-sm font-medium transition-colors">
        <MdArrowBack size={18} /> Back to Events
      </button>

      {/* Main Card */}
      <div className="card overflow-hidden">
        <div className="h-3 bg-gradient-to-r from-violet-500 to-blue-600" />
        <div className="p-6 space-y-5">
          {/* Title & Badge */}
          <div className="flex items-start justify-between gap-3 flex-wrap">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{event.title}</h1>
              <p className="text-gray-500 text-sm mt-1 font-medium">{event.clubName}</p>
            </div>
            <div className="flex gap-2 flex-wrap">
              <Badge label={event.category} />
              <Badge label={event.status} />
            </div>
          </div>

          {/* Description */}
          <p className="text-gray-600 leading-relaxed">{event.description}</p>

          {/* Details Grid */}
          <div className="grid grid-cols-2 gap-4">
            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
              <MdCalendarToday size={18} className="text-blue-500 flex-shrink-0" />
              <div>
                <p className="text-xs text-gray-400">Date</p>
                <p className="text-sm font-semibold text-gray-800">{format(new Date(event.date), 'EEE, MMM d, yyyy')}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
              <MdAccessTime size={18} className="text-blue-500 flex-shrink-0" />
              <div>
                <p className="text-xs text-gray-400">Time</p>
                <p className="text-sm font-semibold text-gray-800">{event.time}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
              <MdLocationOn size={18} className="text-blue-500 flex-shrink-0" />
              <div>
                <p className="text-xs text-gray-400">Venue</p>
                <p className="text-sm font-semibold text-gray-800">{event.venue}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
              <MdCalendarToday size={18} className="text-orange-500 flex-shrink-0" />
              <div>
                <p className="text-xs text-gray-400">Registration Deadline</p>
                <p className="text-sm font-semibold text-gray-800">{format(new Date(event.registrationDeadline), 'MMM d, yyyy')}</p>
              </div>
            </div>
            {event.prize && (
              <div className="flex items-center gap-3 p-3 bg-yellow-50 rounded-xl">
                <MdEmojiEvents size={18} className="text-yellow-500 flex-shrink-0" />
                <div>
                  <p className="text-xs text-gray-400">Prize</p>
                  <p className="text-sm font-semibold text-gray-800">{event.prize}</p>
                </div>
              </div>
            )}
            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
              <MdAttachMoney size={18} className="text-green-500 flex-shrink-0" />
              <div>
                <p className="text-xs text-gray-400">Entry Fee</p>
                <p className="text-sm font-semibold text-gray-800">{event.fee === 0 ? 'Free' : `₹${event.fee}`}</p>
              </div>
            </div>
          </div>

          {/* Tags */}
          {event.tags?.length > 0 && (
            <div className="flex items-center gap-2 flex-wrap">
              <MdLabel size={16} className="text-gray-400" />
              {event.tags.map(tag => (
                <span key={tag} className="bg-gray-100 text-gray-600 px-2.5 py-1 rounded-full text-xs font-medium">#{tag}</span>
              ))}
            </div>
          )}

          {/* Capacity Bar */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <MdPeople size={16} className="text-gray-400" />
                <span className="text-sm font-medium text-gray-600">{event.registeredCount} / {event.capacity} registered</span>
              </div>
              <span className={`text-sm font-semibold ${isFull ? 'text-red-500' : 'text-green-600'}`}>
                {isFull ? 'Fully Booked' : `${spotsLeft} spots left`}
              </span>
            </div>
            <div className="w-full bg-gray-100 rounded-full h-2.5">
              <div className={`h-2.5 rounded-full transition-all ${isFull ? 'bg-red-400' : 'bg-blue-500'}`}
                style={{ width: `${fillPercent}%` }} />
            </div>
          </div>

          {/* Action Button */}
          <div className="flex gap-3 pt-2">
            {isCompleted ? (
              isRegistered && !hasFeedback ? (
                <button onClick={() => setFeedbackModal(true)}
                  className="btn-primary flex-1 flex items-center justify-center gap-2 text-sm">
                  ⭐ Submit Feedback
                </button>
              ) : (
                <div className="flex-1 text-center py-2.5 text-sm text-gray-400 bg-gray-50 rounded-xl">Event Completed</div>
              )
            ) : isRegistered ? (
              <div className="flex gap-3 flex-1">
                <div className="flex-1 flex items-center justify-center gap-2 bg-green-50 text-green-700 font-semibold py-2.5 px-5 rounded-xl text-sm">
                  <MdCheckCircle size={18} /> Registered
                </div>
                {!isDeadlinePassed && (
                  <button onClick={() => setCancelModalOpen(true)} disabled={registering}
                    className="btn-danger flex items-center gap-2 text-sm">
                    Cancel
                  </button>
                )}
              </div>
            ) : (
              <button
                onClick={handleRegister}
                disabled={registering || isFull || isDeadlinePassed || event.status === 'cancelled'}
                className="btn-primary flex-1 flex items-center justify-center gap-2 text-sm">
                {registering && <span className="animate-spin border-2 border-white border-t-transparent rounded-full w-4 h-4" />}
                {isFull ? 'Event Full' : isDeadlinePassed ? 'Registration Closed' : event.status === 'cancelled' ? 'Cancelled' : registering ? 'Registering...' : 'Register Now'}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Feedback Modal */}
      <Modal isOpen={feedbackModal} onClose={() => setFeedbackModal(false)} title="Submit Feedback">
        <form onSubmit={handleFeedbackSubmit} className="space-y-4">
          <div>
            <label className="label">Your Rating *</label>
            <StarRating rating={rating} setRating={setRating} />
          </div>
          <div>
            <label className="label">Comments (Optional)</label>
            <textarea value={comment} onChange={e => setComment(e.target.value)}
              className="input-field resize-none" rows={4}
              placeholder="Share your experience about this event..." />
          </div>
          <div className="flex gap-3">
            <button type="button" onClick={() => setFeedbackModal(false)} className="btn-secondary flex-1">Cancel</button>
            <button type="submit" disabled={submittingFeedback} className="btn-primary flex-1 flex items-center justify-center gap-2">
              {submittingFeedback && <span className="animate-spin border-2 border-white border-t-transparent rounded-full w-4 h-4" />}
              {submittingFeedback ? 'Submitting...' : 'Submit Feedback'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Cancel Registration Modal */}
      <Modal isOpen={cancelModalOpen} onClose={() => setCancelModalOpen(false)} title="Cancel Registration" maxWidth="max-w-md">
        <div className="space-y-4">
          <p className="text-gray-600">Are you sure you want to cancel your registration? This action cannot be undone.</p>
          <div className="flex gap-3">
            <button onClick={() => setCancelModalOpen(false)} className="btn-secondary flex-1">Keep Registration</button>
            <button onClick={handleCancel} className="btn-danger flex-1">Cancel Registration</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
