const mongoose = require('mongoose');
const ALLOWED_SLOTS = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30'];

module.exports = (req, res, next) => {
  const { doctorId, date, timeSlot, visitType } = req.body;
  if (!doctorId || !mongoose.isValidObjectId(doctorId)) {
    return res.status(400).json({ success: false, message: 'Invalid doctorId' });
  }
  if (!date || isNaN(Date.parse(date))) {
    return res.status(400).json({ success: false, message: 'Valid appointment date is required' });
  }
  const normalizedDate = new Date(date);
  normalizedDate.setUTCHours(0, 0, 0, 0);
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  if (normalizedDate < today) {
    return res.status(400).json({ success: false, message: 'Appointment date cannot be in the past' });
  }
  if (!timeSlot || !ALLOWED_SLOTS.includes(timeSlot)) {
    return res.status(400).json({ success: false, message: 'Invalid timeSlot' });
  }
  if (visitType && !['in-person', 'video'].includes(visitType)) {
    return res.status(400).json({ success: false, message: 'visitType must be in-person or video' });
  }
  req.normalizedDate = normalizedDate;
  next();
};
