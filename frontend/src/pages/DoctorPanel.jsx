import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';

const API = import.meta.env.VITE_API_URL;
const NEXT_STATUS = {
  booked: 'checked-in',
  'checked-in': 'in-consultation',
  'in-consultation': 'completed',
};

export default function DoctorPanel() {
  const { token } = useAuth();
  const [doctors, setDoctors] = useState([]);
  const [appointments, setAppointments] = useState([]);

  useEffect(() => {
    fetch(API + '/doctors')
      .then((r) => r.json())
      .then((d) => d.success && setDoctors(d.data));
    fetch(API + '/appointments/all', { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => r.json())
      .then((d) => d.success && setAppointments(d.data));
  }, [token]);

  const toggleAvailability = async (id, current) => {
    const res = await fetch(`${API}/doctors/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ isAvailable: !current }),
    });
    const data = await res.json();
    if (data.success) {
      setDoctors((prev) => prev.map((doc) => (doc._id === id ? data.data : doc)));
    }
  };

  const advanceStatus = async (id, nextStatus) => {
    const res = await fetch(`${API}/appointments/${id}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ status: nextStatus }),
    });
    const data = await res.json();
    if (data.success) {
      setAppointments((prev) => prev.map((a) => (a._id === id ? { ...a, status: nextStatus } : a)));
    }
  };

  return (
    <div style={{ maxWidth: '800px', margin: '30px auto', padding: '0 16px' }}>
      <h2>Doctor Panel</h2>
      <h3>Doctor Availability</h3>
      {doctors.map((doc) => (
        <div key={doc._id} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px', border: '1px solid #cbd5e1', marginBottom: '8px', borderRadius: '6px' }}>
          <span>{doc.name} ({doc.specialization}) — <strong>{doc.isAvailable ? 'Available' : 'Unavailable'}</strong></span>
          <button onClick={() => toggleAvailability(doc._id, doc.isAvailable)}>Toggle Availability</button>
        </div>
      ))}
      <h3 style={{ marginTop: '24px' }}>Patient Appointments</h3>
      {appointments.map((a) => (
        <div key={a._id} style={{ display: 'flex', justifyContent: 'space-between', padding: '12px', border: '1px solid #cbd5e1', marginBottom: '8px', borderRadius: '6px' }}>
          <div>
            <strong>#{a.appointmentNo}</strong> — {a.patientId?.name} with {a.doctorId?.name} ({a.timeSlot}) [{a.status}]
          </div>
          {NEXT_STATUS[a.status] && (
            <button onClick={() => advanceStatus(a._id, NEXT_STATUS[a.status])}>
              Mark {NEXT_STATUS[a.status]}
            </button>
          )}
        </div>
      ))}
    </div>
  );
}
