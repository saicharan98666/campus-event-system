const Registration = require('../models/Registration');
const Event = require('../models/Event');

// @desc    Register for an event
// @route   POST /api/registrations/:eventId
// @access  Student
const registerForEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.eventId);
    if (!event) return res.status(404).json({ message: 'Event not found' });

    if (event.status === 'cancelled') {
      return res.status(400).json({ message: 'Event has been cancelled' });
    }

    if (new Date() > new Date(event.registrationDeadline)) {
      return res.status(400).json({ message: 'Registration deadline has passed' });
    }

    if (event.registeredCount >= event.capacity) {
      return res.status(400).json({ message: 'Event is at full capacity' });
    }

    const existing = await Registration.findOne({ student: req.user._id, event: event._id });
    if (existing) {
      if (existing.status === 'cancelled') {
        // User previously cancelled, so restore their registration
        existing.status = 'registered';
        existing.registeredAt = Date.now();
        await existing.save();
        
        await Event.findByIdAndUpdate(event._id, { $inc: { registeredCount: 1 } });
        
        const populated = await existing.populate([
          { path: 'student', select: 'name email' },
          { path: 'event', select: 'title date venue' },
        ]);
        return res.status(200).json(populated);
      }
      return res.status(400).json({ message: 'You are already registered for this event' });
    }

    const registration = await Registration.create({
      student: req.user._id,
      event: event._id,
      additionalInfo: req.body.additionalInfo || '',
    });

    // Increment registered count
    await Event.findByIdAndUpdate(event._id, { $inc: { registeredCount: 1 } });

    const populated = await registration.populate([
      { path: 'student', select: 'name email' },
      { path: 'event', select: 'title date venue' },
    ]);

    res.status(201).json(populated);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: 'Already registered for this event' });
    }
    res.status(500).json({ message: error.message });
  }
};

// @desc    Cancel registration
// @route   DELETE /api/registrations/:eventId
// @access  Student
const cancelRegistration = async (req, res) => {
  try {
    const registration = await Registration.findOne({
      student: req.user._id,
      event: req.params.eventId,
    });

    if (!registration) return res.status(404).json({ message: 'Registration not found' });

    registration.status = 'cancelled';
    await registration.save();

    await Event.findByIdAndUpdate(req.params.eventId, { $inc: { registeredCount: -1 } });

    res.json({ message: 'Registration cancelled successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get my registered events
// @route   GET /api/registrations/my
// @access  Student
const getMyRegistrations = async (req, res) => {
  try {
    const registrations = await Registration.find({ student: req.user._id, status: { $ne: 'cancelled' } })
      .populate({
        path: 'event',
        populate: { path: 'organizer', select: 'name' },
      })
      .sort({ registeredAt: -1 });

    res.json(registrations);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Check if registered for event
// @route   GET /api/registrations/check/:eventId
// @access  Student
const checkRegistration = async (req, res) => {
  try {
    const registration = await Registration.findOne({
      student: req.user._id,
      event: req.params.eventId,
      status: { $ne: 'cancelled' },
    });
    res.json({ isRegistered: !!registration, registration });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Mark attendance (Admin)
// @route   PUT /api/registrations/:registrationId/attend
// @access  Admin
const markAttendance = async (req, res) => {
  try {
    const registration = await Registration.findByIdAndUpdate(
      req.params.registrationId,
      { status: 'attended' },
      { new: true }
    );
    if (!registration) return res.status(404).json({ message: 'Registration not found' });
    res.json(registration);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { registerForEvent, cancelRegistration, getMyRegistrations, checkRegistration, markAttendance };
