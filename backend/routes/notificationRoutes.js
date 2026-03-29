const express = require('express');
const router = express.Router();
const { sendNotification, getNotifications, markAsRead, markAllAsRead } = require('../controllers/notificationController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

router.get('/', protect, getNotifications);
router.post('/', protect, adminOnly, sendNotification);
router.put('/read-all', protect, markAllAsRead);
router.put('/:id/read', protect, markAsRead);

module.exports = router;
