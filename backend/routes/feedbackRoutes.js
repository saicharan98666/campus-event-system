const express = require('express');
const router = express.Router();
const { submitFeedback, getEventFeedback, getMyFeedback } = require('../controllers/feedbackController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

router.get('/my', protect, getMyFeedback);
router.post('/:eventId', protect, submitFeedback);
router.get('/:eventId', protect, adminOnly, getEventFeedback);

module.exports = router;
