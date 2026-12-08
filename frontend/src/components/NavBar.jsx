import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function NavBar() {
  const { token, role, user, logout } = useAuth();
  const navigate = useNavigate();

  if (!token) return null;

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 24px', background: '#0f172a', color: '#fff' }}>
      <div style={{ display: 'flex', gap: '18px', alignItems: 'center' }}>
        <strong>MediSlot Clinic</strong>
        {role === 'patient' && (
          <>
            <Link to="/book" style={{ color: '#e2e8f0', textDecoration: 'none' }}>Book Appointment</Link>
            <Link to="/my-appointments" style={{ color: '#e2e8f0', textDecoration: 'none' }}>My Appointments</Link>
          </>
        )}
        {role === 'doctor' && (
          <Link to="/doctor" style={{ color: '#e2e8f0', textDecoration: 'none' }}>Doctor Panel</Link>
        )}
      </div>
      <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
        <span style={{ fontSize: '0.9rem', color: '#cbd5e1' }}>{user?.name} ({role})</span>
        <button onClick={handleLogout} style={{ padding: '6px 12px', background: '#ef4444', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
          Logout
        </button>
      </div>
    </nav>
  );
}
