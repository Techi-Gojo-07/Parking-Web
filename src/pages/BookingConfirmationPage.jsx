import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { QRCodeSVG } from 'qrcode.react';
import { formatINR } from '../utils/pricing.js';
import { useVoiceNavigation } from '../hooks/useVoiceNavigation.js';
import ParkingGarage3D from '../components/3d/ParkingGarage3D.jsx';

export default function BookingConfirmationPage() {
  const { id } = useParams();

  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [cancellationResult, setCancellationResult] = useState(null);
  const [cancelling, setCancelling] = useState(false);
  const [cancelError, setCancelError] = useState('');

  const { speak, label: voiceLabel } = useVoiceNavigation();

  useEffect(() => {
    const fetchBooking = async () => {
      try {
        const res = await axios.get(`/api/bookings/${id}`);
        setBooking(res.data.booking);

        // Speak arrival welcome instruction
        if (res.data.booking?.slotNumber) {
          speak(`Welcome to ${res.data.booking.parking?.name}. Proceed straight to ${res.data.booking.floorName}, Slot ${res.data.booking.slotNumber}.`);
        }
      } catch (err) {
        setError(err.response?.data?.message || err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchBooking();
  }, [id]);

  if (loading) return <div style={{ padding: '60px', textAlign: 'center', color: '#9ca3af' }}>Loading pass...</div>;
  if (error || !booking) return <div style={{ padding: '60px', textAlign: 'center', color: '#f87171' }}>⚠️ {error || 'Booking pass not found'}</div>;

  const handleCancelBooking = async () => {
    if (!window.confirm('Are you sure you want to cancel this reservation according to the demo refund policy?')) return;

    setCancelling(true);
    setCancelError('');
    try {
      const res = await axios.post(`/api/bookings/${booking._id}/cancel`, {
        reason: 'User requested cancellation from pass view'
      });
      setBooking(res.data.booking);
      setCancellationResult(res.data.cancellationPolicy);
      speak(`Booking cancelled. Refund of ${res.data.cancellationPolicy?.refundAmount || 0} Rupees calculated according to policy.`);
    } catch (err) {
      setCancelError(err.response?.data?.message || err.message || 'Cancellation failed');
    } finally {
      setCancelling(false);
    }
  };

  const isCancelled = booking.status === 'cancelled';

  return (
    <div style={{ maxWidth: '960px', margin: '0 auto', padding: '32px 20px', display: 'flex', flexDirection: 'column', gap: '28px' }}>
      
      {/* Header Banner */}
      <div style={{
        background: isCancelled ? 'rgba(239,68,68,0.15)' : 'linear-gradient(135deg, rgba(16,185,129,0.2) 0%, rgba(15,23,42,0.9) 100%)',
        border: `1px solid ${isCancelled ? '#ef4444' : '#10b981'}`, borderRadius: '24px', padding: '32px',
        display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px'
      }}>
        <div>
          <span style={{ fontSize: '12px', fontWeight: 800, background: isCancelled ? '#ef4444' : '#10b981', color: '#ffffff', padding: '4px 10px', borderRadius: '6px', textTransform: 'uppercase' }}>
            {booking.status.toUpperCase()}
          </span>
          <h1 style={{ fontSize: '28px', fontWeight: 800, color: '#ffffff', margin: '8px 0 4px 0' }}>
            {isCancelled ? 'Reservation Cancelled' : 'Parking Slot Reserved & Confirmed!'}
          </h1>
          <p style={{ color: '#9ca3af', fontSize: '14px' }}>
            Pass #{booking.bookingNumber} • {booking.parking?.name} ({booking.parking?.city})
          </p>
        </div>

        {!isCancelled && (
          <button
            onClick={() => speak(`Proceed straight into ${booking.parking?.name}, take ramp to ${booking.floorName}, slot ${booking.slotNumber} is highlighted on your left.`)}
            style={{ padding: '10px 16px', background: 'rgba(56,189,248,0.15)', border: '1px solid rgba(56,189,248,0.3)', color: '#38bdf8', borderRadius: '12px', fontWeight: 700, fontSize: '13px', cursor: 'pointer' }}
          >
            🔊 Voice Guidance ({voiceLabel})
          </button>
        )}
      </div>

      {/* Main Grid: QR Ticket & 3D Indoor Route */}
      <div style={{ display: 'grid', gridTemplateColumns: '320px 1fr', gap: '24px' }}>
        
        {/* Digital QR Ticket */}
        <div style={{ background: '#111827', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '20px', padding: '24px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px' }}>
          <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#ffffff' }}>Digital Parking Ticket</h3>

          {/* QR Code */}
          <div style={{ background: '#ffffff', padding: '16px', borderRadius: '16px' }}>
            <QRCodeSVG value={booking.qrCodeData || booking.bookingNumber} size={180} />
          </div>

          <div style={{ textAlignment: 'center', width: '100%', fontSize: '13px', color: '#9ca3af', display: 'flex', flexDirection: 'column', gap: '8px', borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Slot Number:</span>
              <strong style={{ color: '#38bdf8' }}>{booking.slotNumber}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Floor:</span>
              <strong style={{ color: '#ffffff' }}>{booking.floorName}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Vehicle Plate:</span>
              <strong style={{ color: '#f59e0b' }}>{booking.vehiclePlate}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Paid Amount:</span>
              <strong style={{ color: '#34d399' }}>{formatINR(booking.totalAmount)}</strong>
            </div>
          </div>
        </div>

        {/* 3D Indoor Navigation View */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <h3 style={{ fontSize: '18px', fontWeight: 800, color: '#ffffff' }}>
            Interactive 3D Indoor Navigation to Slot {booking.slotNumber}
          </h3>

          <ParkingGarage3D
            floorName={booking.floorName}
            selectedSlotNumber={booking.slotNumber}
            slots={booking.parking?.floors?.[0]?.slots || []}
          />
        </div>
      </div>

      {/* Demo Cancellation Policy Box */}
      {!isCancelled && (
        <div style={{ background: '#111827', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '20px', padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#ffffff' }}>Demo Cancellation & Refund Policy</h3>

          {cancelError && (
            <div style={{ background: 'rgba(239,68,68,0.1)', color: '#f87171', padding: '10px', borderRadius: '10px', fontSize: '13px' }}>
              ⚠️ {cancelError}
            </div>
          )}

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px', fontSize: '12px' }}>
            <div style={{ background: 'rgba(255,255,255,0.03)', padding: '10px', borderRadius: '10px' }}>
              <strong style={{ color: '#34d399', display: 'block' }}>&gt; 24 Hours Before</strong>
              100% Full Refund
            </div>
            <div style={{ background: 'rgba(255,255,255,0.03)', padding: '10px', borderRadius: '10px' }}>
              <strong style={{ color: '#fbbf24', display: 'block' }}>6 – 24 Hours Before</strong>
              75% Refund
            </div>
            <div style={{ background: 'rgba(255,255,255,0.03)', padding: '10px', borderRadius: '10px' }}>
              <strong style={{ color: '#f87171', display: 'block' }}>&lt; 6 Hours Before</strong>
              50% Refund
            </div>
            <div style={{ background: 'rgba(255,255,255,0.03)', padding: '10px', borderRadius: '10px' }}>
              <strong style={{ color: '#6b7280', display: 'block' }}>After Entry Time</strong>
              0% Refund
            </div>
          </div>

          {cancellationResult && (
            <div style={{ background: 'rgba(16,185,129,0.1)', border: '1px solid #10b981', color: '#34d399', padding: '12px', borderRadius: '10px', fontSize: '13px' }}>
              ✅ Refund calculated: <strong>{cancellationResult.refundPercentage}% ({formatINR(cancellationResult.refundAmount)})</strong>. Rule applied: {cancellationResult.ruleApplied}.
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <button
              onClick={handleCancelBooking}
              disabled={cancelling}
              style={{ padding: '10px 18px', background: 'rgba(239,68,68,0.15)', border: '1px solid #ef4444', color: '#f87171', borderRadius: '10px', fontWeight: 700, cursor: 'pointer', fontSize: '13px' }}
            >
              {cancelling ? 'Cancelling...' : 'Cancel Reservation & Request Refund'}
            </button>

            <Link to="/" style={{ color: '#818cf8', fontWeight: 600, fontSize: '13px', textDecoration: 'none' }}>
              ← Return to Find Parking
            </Link>
          </div>
        </div>
      )}

    </div>
  );
}
