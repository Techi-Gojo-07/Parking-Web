import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { formatINR } from '../utils/pricing.js';

export default function BookingCheckoutPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [paying, setPaying] = useState(false);
  const [payError, setPayError] = useState('');

  const [remainingSeconds, setRemainingSeconds] = useState(0);

  useEffect(() => {
    const fetchBooking = async () => {
      try {
        const res = await axios.get(`/api/bookings/${id}`);
        setBooking(res.data.booking);
      } catch (err) {
        setError(err.response?.data?.message || err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchBooking();
  }, [id]);

  // Lock expiration countdown
  useEffect(() => {
    if (!booking?.lockExpiresAt || booking.status !== 'pending') return;

    const interval = setInterval(() => {
      const expires = new Date(booking.lockExpiresAt).getTime();
      const diff = Math.max(0, Math.floor((expires - Date.now()) / 1000));
      setRemainingSeconds(diff);
      if (diff <= 0) {
        clearInterval(interval);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [booking]);

  if (loading) return <div style={{ padding: '60px', textAlign: 'center', color: '#9ca3af' }}>Loading reservation details...</div>;
  if (error || !booking) return <div style={{ padding: '60px', textAlign: 'center', color: '#f87171' }}>⚠️ {error || 'Reservation not found'}</div>;

  const mins = Math.floor(remainingSeconds / 60);
  const secs = remainingSeconds % 60;
  const isExpired = remainingSeconds <= 0 && booking.status === 'pending';

  const handleProcessPayment = async () => {
    setPaying(true);
    setPayError('');
    try {
      const res = await axios.post('/api/payments/process', {
        bookingId: booking._id,
        paymentMethod
      });
      navigate(`/confirmation/${res.data.booking._id}`);
    } catch (err) {
      setPayError(err.response?.data?.message || err.message || 'Payment failed');
    } finally {
      setPaying(false);
    }
  };

  return (
    <div style={{ maxWidth: '640px', margin: '0 auto', padding: '32px 20px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      {/* Active 15-Minute Countdown Header */}
      <div style={{
        background: isExpired ? 'rgba(239,68,68,0.15)' : 'rgba(245,158,11,0.15)',
        border: `1px solid ${isExpired ? '#ef4444' : '#f59e0b'}`,
        borderRadius: '16px', padding: '20px', textAlign: 'center', color: isExpired ? '#f87171' : '#fbbf24'
      }}>
        <span style={{ fontSize: '13px', fontWeight: 700, textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>
          ⏱️ 15-Minute Server Reservation Lock
        </span>
        <div style={{ fontSize: '36px', fontWeight: 900, fontFamily: 'monospace' }}>
          {isExpired ? 'EXPIRED' : `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`}
        </div>
        <p style={{ fontSize: '12px', marginTop: '4px', opacity: 0.8 }}>
          {isExpired ? 'Slot lock has expired. Please return and select an available slot.' : 'Slot is guaranteed for you during this lock period.'}
        </p>
      </div>

      {/* Booking Summary Card */}
      <div style={{ background: '#111827', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '20px', padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <h2 style={{ fontSize: '20px', fontWeight: 800, color: '#ffffff', borderBottom: '1px solid rgba(255,255,255,0.06)', paddingBottom: '12px' }}>
          Reservation Summary
        </h2>

        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', color: '#9ca3af' }}>
          <span>Facility</span>
          <strong style={{ color: '#ffffff' }}>{booking.parking?.name} ({booking.parking?.city})</strong>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', color: '#9ca3af' }}>
          <span>Slot & Floor</span>
          <strong style={{ color: '#38bdf8' }}>Slot {booking.slotNumber} ({booking.floorName})</strong>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', color: '#9ca3af' }}>
          <span>Vehicle License Plate</span>
          <strong style={{ color: '#f59e0b' }}>{booking.vehiclePlate} ({booking.vehicleType})</strong>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', color: '#9ca3af' }}>
          <span>Duration</span>
          <strong style={{ color: '#ffffff' }}>{booking.durationHours} Hours</strong>
        </div>

        <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: '16px', fontWeight: 800, color: '#ffffff' }}>Total Amount Payable</span>
          <span style={{ fontSize: '24px', fontWeight: 800, color: '#34d399' }}>{formatINR(booking.totalAmount)}</span>
        </div>
      </div>

      {/* Payment Method Selector */}
      <div style={{ background: '#111827', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '20px', padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#ffffff' }}>Select Payment Method (Simulated Demo)</h3>

        {payError && (
          <div style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid #ef4444', color: '#f87171', padding: '10px', borderRadius: '10px', fontSize: '13px' }}>
            ⚠️ {payError}
          </div>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
          {[
            { id: 'UPI', label: '📱 UPI (GPay / PhonePe / Paytm)', icon: '⚡' },
            { id: 'Card', label: '💳 Credit / Debit Card', icon: '🔒' },
            { id: 'Net Banking', label: '🏦 Net Banking (SBI / HDFC)', icon: '🏛️' },
            { id: 'Wallet', label: '👛 Parking Hub Wallet', icon: '💰' }
          ].map(m => (
            <button
              key={m.id}
              onClick={() => setPaymentMethod(m.id)}
              style={{
                padding: '16px 12px', borderRadius: '12px', border: paymentMethod === m.id ? '2px solid #6366f1' : '1px solid rgba(255,255,255,0.1)',
                background: paymentMethod === m.id ? 'rgba(99,102,241,0.15)' : 'rgba(255,255,255,0.03)',
                color: paymentMethod === m.id ? '#ffffff' : '#9ca3af',
                fontSize: '13px', fontWeight: 700, cursor: 'pointer', textAlign: 'left'
              }}
            >
              <div style={{ fontSize: '18px', marginBottom: '4px' }}>{m.icon}</div>
              {m.label}
            </button>
          ))}
        </div>

        <button
          onClick={handleProcessPayment}
          disabled={paying || isExpired}
          style={{
            marginTop: '12px', padding: '16px', background: isExpired ? '#475569' : 'linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)',
            color: '#ffffff', border: 'none', borderRadius: '12px', fontSize: '16px', fontWeight: 800, cursor: isExpired ? 'not-allowed' : 'pointer'
          }}
        >
          {paying ? 'Processing Simulated Payment...' : `Pay ${formatINR(booking.totalAmount)} via ${paymentMethod} →`}
        </button>

        <span style={{ fontSize: '11px', color: '#6b7280', textAlign: 'center' }}>
          ℹ️ Simulated sandbox payment environment. No real funds are charged.
        </span>
      </div>

    </div>
  );
}
