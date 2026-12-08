const appointmentEmitter = require('../events/appointmentEvents');
appointmentEmitter.on('appointment-booked', (payload) => {
  try {
    console.log(`[REMINDER] start | ${new Date().toISOString()} | ${payload.appointmentNo} | ${payload.doctorName} | ${payload.date} ${payload.timeSlot}`);
    setTimeout(() => {
      try {
        console.log(`[REMINDER] done | ${new Date().toISOString()} | ${payload.appointmentNo}`);
      } catch (err) {
        console.error('[REMINDER] timer error:', err.message);
      }
    }, 2000);
  } catch (err) {
    console.error('[REMINDER] listener error:', err.message);
  }
});
