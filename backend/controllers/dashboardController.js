const Event = require('../models/Event');
const Registration = require('../models/Registration');
const User = require('../models/User');
const Feedback = require('../models/Feedback');

// @desc    Admin dashboard analytics
// @route   GET /api/dashboard/admin
// @access  Admin
const getAdminDashboard = async (req, res) => {
  try {
    const totalEvents = await Event.countDocuments();
    const totalStudents = await User.countDocuments({ role: 'student' });
    const totalRegistrations = await Registration.countDocuments({ status: { $ne: 'cancelled' } });
    const upcomingEvents = await Event.countDocuments({ status: 'upcoming' });

    // Events by category
    const eventsByCategory = await Event.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);

    // Registrations per event (top 5)
    const topEvents = await Event.find().sort({ registeredCount: -1 }).limit(5).select('title registeredCount capacity');

    // Monthly registrations (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const monthlyRegistrations = await Registration.aggregate([
      { $match: { createdAt: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: { month: { $month: '$createdAt' }, year: { $year: '$createdAt' } },
          count: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]);

    // Recent events
    const recentEvents = await Event.find().sort({ createdAt: -1 }).limit(5).populate('organizer', 'name');

    res.json({
      stats: { totalEvents, totalStudents, totalRegistrations, upcomingEvents },
      eventsByCategory,
      topEvents,
      monthlyRegistrations,
      recentEvents,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Student dashboard
// @route   GET /api/dashboard/student
// @access  Student
const getStudentDashboard = async (req, res) => {
  try {
    const myRegistrations = await Registration.countDocuments({
      student: req.user._id,
      status: { $ne: 'cancelled' },
    });

    const attended = await Registration.countDocuments({
      student: req.user._id,
      status: 'attended',
    });

    const upcomingRegistrations = await Registration.find({
      student: req.user._id,
      status: 'registered',
    })
      .populate({
        path: 'event',
        match: { status: 'upcoming' },
        select: 'title date venue category',
      })
      .sort({ registeredAt: -1 })
      .limit(5);

    const availableEvents = await Event.countDocuments({ status: 'upcoming' });

    res.json({
      stats: { myRegistrations, attended, availableEvents, feedbackGiven: 0 },
      upcomingRegistrations: upcomingRegistrations.filter(r => r.event),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getAdminDashboard, getStudentDashboard };
