const express = require('express');
const router = express.Router();
const {
  registerForEvent, cancelRegistration, getMyRegistrations, checkRegistration, markAttendance
} = require('../controllers/registrationController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

router.get('/my', protect, getMyRegistrations);
router.get('/check/:eventId', protect, checkRegistration);
router.post('/:eventId', protect, registerForEvent);
router.delete('/:eventId', protect, cancelRegistration);
router.put('/:registrationId/attend', protect, adminOnly, markAttendance);

module.exports = router;
