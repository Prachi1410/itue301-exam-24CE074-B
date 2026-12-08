const STATUS_COLORS = {
  booked: { bg: '#dbeafe', text: '#1d4ed8' },
  'checked-in': { bg: '#ccfbf1', text: '#0f766e' },
  'in-consultation': { bg: '#ffedd5', text: '#c2410c' },
  completed: { bg: '#dcfce7', text: '#15803d' },
  cancelled: { bg: '#f1f5f9', text: '#475569' },
};

function formatDate(dateStr) {
  const d = new Date(dateStr);
  const day = String(d.getUTCDate()).padStart(2, '0');
  const month = String(d.getUTCMonth() + 1).padStart(2, '0');
  const year = d.getUTCFullYear();
  return `${day}/${month}/${year}`;
}

export default function AppointmentCard({
  appointmentNo,
  doctorName,
  date,
  timeSlot,
  visitType,
  status,
  fee,
  onCancel,
}) {
  const badgeStyle = STATUS_COLORS[status] || { bg: '#f1f5f9', text: '#334155' };

  return (
    <div style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '16px', marginBottom: '12px', background: '#fff', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <div>
        <div style={{ display: 'flex', gap: '10px', alignItems: 'center', marginBottom: '6px' }}>
          <strong>#{appointmentNo}</strong>
          <span style={{ padding: '2px 10px', borderRadius: '999px', fontSize: '0.8rem', fontWeight: 600, background: badgeStyle.bg, color: badgeStyle.text }}>
            {status.toUpperCase()}
          </span>
          {visitType === 'video' && (
            <span style={{ padding: '2px 8px', borderRadius: '4px', fontSize: '0.75rem', fontWeight: 700, background: '#7c3aed', color: '#fff' }}>
              VIDEO
            </span>
          )}
        </div>
        <div style={{ fontSize: '1.05rem', fontWeight: 600 }}>{doctorName}</div>
        <div style={{ color: '#475569', fontSize: '0.9rem', marginTop: '4px' }}>
          Date: {formatDate(date)} | Slot: {timeSlot} | Fee: ?{fee}
        </div>
      </div>
      <div>
        {status === 'booked' && (
          <button
            onClick={() => onCancel(appointmentNo)}
            style={{ padding: '8px 14px', background: '#dc2626', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer' }}
          >
            Cancel
          </button>
        )}
      </div>
    </div>
  );
}
