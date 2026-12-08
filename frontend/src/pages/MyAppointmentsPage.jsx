import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import AppointmentCard from '../components/AppointmentCard';

const API = import.meta.env.VITE_API_URL;

export default function MyAppointmentsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');

  useEffect(() => {
    setLoading(true);
    fetch(API + '/appointments/my', {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(async (res) => {
        if (res.status === 401) {
          logout();
          navigate('/');
          return null;
        }
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || 'Failed to load');
        return data;
      })
      .then((data) => {
        if (data) setAppointments(data.data);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [token, logout, navigate]);

  const handleCancel = async (id) => {
    try {
      const res = await fetch(`${API}/appointments/${id}/cancel`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Cancel failed');
      setAppointments((prev) => prev.map((a) => (a._id === id ? { ...a, status: 'cancelled' } : a)));
    } catch (err) {
      alert(err.message);
    }
  };

  const filtered = appointments.filter((a) => {
    const matchStatus = statusFilter === 'all' || a.status === statusFilter;
    const matchType = typeFilter === 'all' || a.visitType === typeFilter;
    return matchStatus && matchType;
  });

  return (
    <div style={{ maxWidth: '750px', margin: '30px auto', padding: '0 16px' }}>
      <h2>My Appointments</h2>
      <div style={{ display: 'flex', gap: '12px', marginBottom: '20px' }}>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} style={{ padding: '8px' }}>
          <option value="all">All Statuses</option>
          <option value="booked">Booked</option>
          <option value="checked-in">Checked-In</option>
          <option value="in-consultation">In-Consultation</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
        </select>
        <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} style={{ padding: '8px' }}>
          <option value="all">All Visit Types</option>
          <option value="in-person">In-Person</option>
          <option value="video">Video</option>
        </select>
      </div>
      {loading && <p>Loading appointments...</p>}
      {error && <p style={{ color: '#dc2626' }}>{error}</p>}
      {!loading && filtered.length === 0 && <p>No appointments found.</p>}
      {filtered.map((appt) => (
        <AppointmentCard
          key={appt._id}
          appointmentNo={appt.appointmentNo}
          doctorName={appt.doctorId?.name || 'Doctor'}
          date={appt.date}
          timeSlot={appt.timeSlot}
          visitType={appt.visitType}
          status={appt.status}
          fee={appt.fee}
          onCancel={() => handleCancel(appt._id)}
        />
      ))}
    </div>
  );
}
