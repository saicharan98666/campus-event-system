const Feedback = require('../models/Feedback');
const Registration = require('../models/Registration');

// @desc    Submit feedback
// @route   POST /api/feedback/:eventId
// @access  Student
const submitFeedback = async (req, res) => {
  try {
    const { rating, comment } = req.body;

    const registration = await Registration.findOne({
      student: req.user._id,
      event: req.params.eventId,
    });

    if (!registration) {
      return res.status(403).json({ message: 'You must be registered to submit feedback' });
    }

    const existing = await Feedback.findOne({ student: req.user._id, event: req.params.eventId });
    if (existing) {
      return res.status(400).json({ message: 'You have already submitted feedback for this event' });
    }

    const feedback = await Feedback.create({
      student: req.user._id,
      event: req.params.eventId,
      rating,
      comment,
    });

    res.status(201).json(feedback);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: 'Feedback already submitted' });
    }
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get feedback for an event
// @route   GET /api/feedback/:eventId
// @access  Admin
const getEventFeedback = async (req, res) => {
  try {
    const feedback = await Feedback.find({ event: req.params.eventId })
      .populate('student', 'name email department')
      .sort({ createdAt: -1 });

    const avgRating = feedback.length
      ? (feedback.reduce((sum, f) => sum + f.rating, 0) / feedback.length).toFixed(1)
      : 0;

    res.json({ feedback, avgRating, total: feedback.length });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get my feedback
// @route   GET /api/feedback/my
// @access  Student
const getMyFeedback = async (req, res) => {
  try {
    const feedback = await Feedback.find({ student: req.user._id })
      .populate('event', 'title date')
      .sort({ createdAt: -1 });
    res.json(feedback);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { submitFeedback, getEventFeedback, getMyFeedback };
