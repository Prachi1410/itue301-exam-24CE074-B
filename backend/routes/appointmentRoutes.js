const express = require('express');
const Doctor = require('../models/Doctor');
const Appointment = require('../models/Appointment');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const validateAppointment = require('../middleware/validateAppointment');
const appointmentEmitter = require('../events/appointmentEvents');
const router = express.Router();

const TRANSITIONS = {
  booked: 'checked-in',
  'checked-in': 'in-consultation',
  'in-consultation': 'completed',
};

router.post('/', authGuard, authorize('patient'), validateAppointment, async (req, res, next) => {
  try {
    const { doctorId, timeSlot, visitType = 'in-person' } = req.body;
    const doctor = await Doctor.findById(doctorId);
    if (!doctor || !doctor.isAvailable) {
      return res.status(400).json({ success: false, message: 'Selected doctor is not available' });
    }
    const clash = await Appointment.findOne({
      doctorId,
      date: req.normalizedDate,
      timeSlot,
      status: { $ne: 'cancelled' },
    });
    if (clash) {
      return res.status(409).json({ success: false, message: 'Slot already booked for this doctor' });
    }
    const fee = visitType === 'video' ? Math.round(doctor.consultationFee * 0.8) : doctor.consultationFee;
    const appointmentNo = 'MS' + Date.now() + Math.floor(10 + Math.random() * 90);
    const appointment = await Appointment.create({
      appointmentNo,
      patientId: req.user.id,
      doctorId,
      date: req.normalizedDate,
      timeSlot,
      visitType,
      fee,
    });
    appointmentEmitter.emit('appointment-booked', {
      appointmentNo: appointment.appointmentNo,
      patientId: req.user.id,
      doctorId,
    });
    res.status(201).json({ success: true, data: appointment });
  } catch (err) {
    next(err);
  }
});

router.get('/my', authGuard, authorize('patient'), async (req, res, next) => {
  try {
    const appointments = await Appointment.find({ patientId: req.user.id })
      .sort({ date: -1 })
      .populate('doctorId', 'name specialization');
    res.status(200).json({ success: true, data: appointments });
  } catch (err) {
    next(err);
  }
});

router.get('/all', authGuard, authorize('doctor'), async (req, res, next) => {
  try {
    const appointments = await Appointment.find()
      .sort({ date: -1 })
      .populate('doctorId', 'name specialization')
      .populate('patientId', 'name email phone');
    res.status(200).json({ success: true, data: appointments });
  } catch (err) {
    next(err);
  }
});

router.patch('/:id/cancel', authGuard, authorize('patient'), async (req, res, next) => {
  try {
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) {
      return res.status(404).json({ success: false, message: 'Appointment not found' });
    }
    if (appointment.patientId.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Forbidden: Not your appointment' });
    }
    if (appointment.status !== 'booked') {
      return res.status(400).json({ success: false, message: 'Only booked appointments can be cancelled' });
    }
    appointment.status = 'cancelled';
    await appointment.save();
    res.status(200).json({ success: true, data: appointment });
  } catch (err) {
    next(err);
  }
});

router.patch('/:id/status', authGuard, authorize('doctor'), async (req, res, next) => {
  try {
    const { status } = req.body;
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) {
      return res.status(404).json({ success: false, message: 'Appointment not found' });
    }
    if (TRANSITIONS[appointment.status] !== status) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status transition from ' + appointment.status + ' to ' + status,
      });
    }
    appointment.status = status;
    await appointment.save();
    res.status(200).json({ success: true, data: appointment });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
