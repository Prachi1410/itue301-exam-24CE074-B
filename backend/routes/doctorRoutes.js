const express = require('express');
const Doctor = require('../models/Doctor');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const cache = require('../utils/cache');
const router = express.Router();

router.get('/', async (req, res, next) => {
  try {
    const cached = cache.get('doctors:all');
    if (cached) {
      res.set('X-Cache', 'HIT');
      return res.status(200).json({ success: true, data: cached });
    }
    const doctors = await Doctor.find().lean();
    cache.set('doctors:all', doctors);
    res.set('X-Cache', 'MISS');
    res.status(200).json({ success: true, data: doctors });
  } catch (err) {
    next(err);
  }
});

router.patch('/:id', authGuard, authorize('doctor'), async (req, res, next) => {
  try {
    const doctor = await Doctor.findById(req.params.id);
    if (!doctor) {
      return res.status(404).json({ success: false, message: 'Doctor not found' });
    }
    doctor.isAvailable = typeof req.body.isAvailable === 'boolean' ? req.body.isAvailable : !doctor.isAvailable;
    await doctor.save();
    cache.del('doctors:all');
    res.status(200).json({ success: true, data: doctor });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
