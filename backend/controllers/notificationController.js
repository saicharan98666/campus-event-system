const Notification = require('../models/Notification');

// @desc    Send notification (Admin)
// @route   POST /api/notifications
// @access  Admin
const sendNotification = async (req, res) => {
  try {
    const { title, message, type, recipients, event } = req.body;
    const notification = await Notification.create({
      title,
      message,
      type,
      recipients,
      event: event || null,
      sentBy: req.user._id,
    });
    res.status(201).json(notification);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get notifications for current user
// @route   GET /api/notifications
// @access  Private
const getNotifications = async (req, res) => {
  try {
    let query = {};
    if (req.user.role === 'student') {
      query = { $or: [{ recipients: 'all' }, { recipients: 'students' }] };
    }

    const notifications = await Notification.find(query)
      .populate('sentBy', 'name')
      .populate('event', 'title')
      .sort({ createdAt: -1 })
      .limit(50);

    // Add isRead field based on readBy
    const notificationsWithRead = notifications.map(n => ({
      ...n.toObject(),
      isRead: n.readBy.includes(req.user._id),
    }));

    res.json(notificationsWithRead);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Mark notification as read
// @route   PUT /api/notifications/:id/read
// @access  Private
const markAsRead = async (req, res) => {
  try {
    await Notification.findByIdAndUpdate(req.params.id, {
      $addToSet: { readBy: req.user._id },
    });
    res.json({ message: 'Marked as read' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Mark all as read
// @route   PUT /api/notifications/read-all
// @access  Private
const markAllAsRead = async (req, res) => {
  try {
    await Notification.updateMany({}, { $addToSet: { readBy: req.user._id } });
    res.json({ message: 'All notifications marked as read' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { sendNotification, getNotifications, markAsRead, markAllAsRead };
