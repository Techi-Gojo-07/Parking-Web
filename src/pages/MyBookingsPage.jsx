import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { formatINR } from '../utils/pricing.js';

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchBookings = async () => {
      try {
        const res = await axios.get('/api/bookings/my-bookings');
        setBookings(res.data.bookings || []);
      } catch (err) {
        setError(err.response?.data?.message || err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchBookings();
  }, []);

  if (loading) return <div style={{ padding: '60px', textAlign: 'center', color: '#9ca3af' }}>Loading your reservations...</div>;

  return (
    <div style={{ maxWidth: '960px', margin: '0 auto', padding: '32px 20px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontSize: '28px', fontWeight: 800, color: '#ffffff' }}>My Parking Reservations</h1>
          <p style={{ color: '#9ca3af', fontSize: '14px' }}>Track active locks, digital passes, and cancellation history</p>
        </div>
        <Link to="/" style={{ padding: '10px 16px', background: '#6366f1', color: '#ffffff', borderRadius: '10px', fontWeight: 700, textDecoration: 'none', fontSize: '13px' }}>
          + Find Parking
        </Link>
      </div>

      {error && (
        <div style={{ padding: '14px', background: 'rgba(239,68,68,0.1)', color: '#f87171', borderRadius: '12px' }}>
          ⚠️ {error}
        </div>
      )}

      {bookings.length === 0 ? (
        <div style={{ background: '#111827', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '20px', padding: '48px', textAlign: 'center', color: '#9ca3af' }}>
          No parking reservations found yet.
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {bookings.map(b => {
            const isConfirmed = b.status === 'confirmed' || b.status === 'active';
            const isCancelled = b.status === 'cancelled';
            const isPending = b.status === 'pending';

            const statusColor = isConfirmed ? '#34d399' : isCancelled ? '#f87171' : isPending ? '#fbbf24' : '#9ca3af';

            return (
              <div
                key={b._id}
                style={{
                  background: '#111827', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '16px', padding: '20px',
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px'
                }}
              >
                <div>
                  <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '4px' }}>
                    <span style={{ fontSize: '11px', fontWeight: 800, padding: '3px 8px', borderRadius: '6px', background: `${statusColor}20`, color: statusColor, textTransform: 'uppercase' }}>
                      {b.status}
                    </span>
                    <span style={{ fontSize: '12px', color: '#6b7280' }}>Pass #{b.bookingNumber}</span>
                  </div>
                  <h3 style={{ fontSize: '18px', fontWeight: 800, color: '#ffffff', margin: '4px 0 2px 0' }}>
                    {b.parking?.name || 'Parking Facility'} ({b.parking?.city})
                  </h3>
                  <p style={{ fontSize: '13px', color: '#9ca3af' }}>
                    Floor: <strong>{b.floorName}</strong> • Slot: <strong style={{ color: '#38bdf8' }}>{b.slotNumber}</strong> • Plate: <strong>{b.vehiclePlate}</strong>
                  </p>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                  <div style={{ textAlign: 'right' }}>
                    <span style={{ fontSize: '11px', color: '#9ca3af', display: 'block' }}>Total Paid</span>
                    <span style={{ fontSize: '18px', fontWeight: 800, color: '#34d399' }}>{formatINR(b.totalAmount)}</span>
                  </div>

                  <Link
                    to={`/confirmation/${b._id}`}
                    style={{ padding: '10px 14px', background: 'rgba(99,102,241,0.15)', border: '1px solid rgba(99,102,241,0.4)', color: '#818cf8', borderRadius: '10px', fontWeight: 700, textDecoration: 'none', fontSize: '13px' }}
                  >
                    View Pass & 3D Nav →
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}

    </div>
  );
}
