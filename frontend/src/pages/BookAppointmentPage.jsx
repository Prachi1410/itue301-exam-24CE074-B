import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';

const API = import.meta.env.VITE_API_URL;
const SLOTS = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30'];

export default function BookAppointmentPage() {
  const { token } = useAuth();
  const [doctors, setDoctors] = useState([]);
  const [doctorId, setDoctorId] = useState('');
  const [date, setDate] = useState('');
  const [timeSlot, setTimeSlot] = useState('09:00');
  const [visitType, setVisitType] = useState('in-person');
  const [result, setResult] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    fetch(API + '/doctors')
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setDoctors(data.data);
          const firstAvail = data.data.find((d) => d.isAvailable);
          if (firstAvail) setDoctorId(firstAvail._id);
        }
      });
  }, []);

  const selectedDoctor = doctors.find((d) => d._id === doctorId);
  const payableFee = selectedDoctor
    ? visitType === 'video'
      ? Math.round(selectedDoctor.consultationFee * 0.8)
      : selectedDoctor.consultationFee
    : 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setResult('');
    try {
      const res = await fetch(API + '/appointments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ doctorId, date, timeSlot, visitType }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Booking failed');
      setResult(`Booked successfully! Appointment No: ${data.data.appointmentNo}`);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div style={{ maxWidth: '500px', margin: '30px auto', padding: '24px', border: '1px solid #cbd5e1', borderRadius: '8px', background: '#fff' }}>
      <h2>Book Appointment</h2>
      {error && <div style={{ color: '#dc2626', marginBottom: '12px' }}>{error}</div>}
      {result && <div style={{ color: '#16a34a', fontWeight: 600, marginBottom: '12px' }}>{result}</div>}
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        <label>
          Doctor:
          <select value={doctorId} onChange={(e) => setDoctorId(e.target.value)} required style={{ width: '100%', padding: '8px', marginTop: '4px' }}>
            {doctors.map((d) => (
              <option key={d._id} value={d._id} disabled={!d.isAvailable}>
                {d.name} ({d.specialization}) - ?{d.consultationFee} {!d.isAvailable ? '[Unavailable]' : ''}
              </option>
            ))}
          </select>
        </label>
        <label>
          Date:
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} required style={{ width: '100%', padding: '8px', marginTop: '4px' }} />
        </label>
        <label>
          Time Slot:
          <select value={timeSlot} onChange={(e) => setTimeSlot(e.target.value)} style={{ width: '100%', padding: '8px', marginTop: '4px' }}>
            {SLOTS.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </label>
        <label>
          Visit Type:
          <select value={visitType} onChange={(e) => setVisitType(e.target.value)} style={{ width: '100%', padding: '8px', marginTop: '4px' }}>
            <option value="in-person">In-Person</option>
            <option value="video">Video (20% Off)</option>
          </select>
        </label>
        <div style={{ fontWeight: 700, fontSize: '1.1rem' }}>Payable Fee: ?{payableFee}</div>
        <button type="submit" style={{ padding: '10px', background: '#16a34a', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
          Confirm Booking
        </button>
      </form>
    </div>
  );
}
