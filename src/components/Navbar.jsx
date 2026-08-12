import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useParking } from '../context/ParkingContext.jsx';
import AuthModal from './AuthModal.jsx';

export default function Navbar() {
  const { user, logout, isAdmin } = useAuth();
  const {
    search, setSearch,
    selectedState, setSelectedState,
    vehicleType, setVehicleType,
    activeReservation, clearReservationLock
  } = useParking();

  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [remainingTime, setRemainingTime] = useState('');
  const navigate = useNavigate();

  // Active reservation 15-minute countdown ticker
  useEffect(() => {
    if (!activeReservation?.lockExpiresAt) {
      setRemainingTime('');
      return;
    }

    const interval = setInterval(() => {
      const expires = new Date(activeReservation.lockExpiresAt).getTime();
      const diff = Math.max(0, Math.floor((expires - Date.now()) / 1000));
      if (diff <= 0) {
        clearReservationLock();
        setRemainingTime('');
      } else {
        const mins = Math.floor(diff / 60);
        const secs = diff % 60;
        setRemainingTime(`${mins}:${secs.toString().padStart(2, '0')}`);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [activeReservation]);

  return (
    <header style={{
      position: 'sticky', top: 0, zIndex: 100,
      background: 'rgba(10, 15, 30, 0.85)', backdropFilter: 'blur(16px)',
      borderBottom: '1px solid rgba(255, 255, 255, 0.08)'
    }}>
      {/* Active 15-Minute Reservation Banner */}
      {remainingTime && activeReservation?.booking && (
        <div style={{
          background: 'linear-gradient(90deg, #f59e0b 0%, #d97706 100%)',
          color: '#ffffff', padding: '6px 16px', fontSize: '13px', fontWeight: 700,
          display: 'flex', justifyContent: 'space-between', alignItems: 'center'
        }}>
          <span>
            ⏱️ Active Slot Reservation Lock: <strong>Slot {activeReservation.booking.slotNumber}</strong> (Expires in {remainingTime})
          </span>
          <button
            onClick={() => navigate(`/checkout/${activeReservation.booking._id}`)}
            style={{ padding: '2px 10px', background: '#ffffff', color: '#b45309', border: 'none', borderRadius: '6px', fontSize: '12px', fontWeight: 800, cursor: 'pointer' }}
          >
            Complete Payment Now →
          </button>
        </div>
      )}

      <div style={{
        maxWidth: '1280px', margin: '0 auto', padding: '12px 20px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '16px', flexWrap: 'wrap'
      }}>
        {/* Brand Logo */}
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '10px', textDecoration: 'none' }}>
          <span style={{ fontSize: '28px', background: '#6366f1', width: '42px', height: '42px', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            🅿️
          </span>
          <div>
            <span style={{ fontSize: '20px', fontWeight: 800, color: '#f9fafb', letterSpacing: '-0.5px', display: 'block' }}>
              Parking Hub
            </span>
            <span style={{ fontSize: '10px', color: '#38bdf8', fontWeight: 700, letterSpacing: '0.5px', textTransform: 'uppercase' }}>
              Tamil Nadu & Kerala
            </span>
          </div>
        </Link>

        {/* Global Controls: Search & Vehicle & State Selector */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flex: 1, maxWidth: '600px' }}>
          <div style={{ position: 'relative', flex: 1 }}>
            <input
              type="text"
              placeholder="Search Chennai, Kochi, Coimbatore..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              style={{
                width: '100%', padding: '10px 14px 10px 36px', background: 'rgba(255,255,255,0.06)',
                border: '1px solid rgba(255,255,255,0.12)', borderRadius: '10px', color: '#ffffff', fontSize: '14px'
              }}
            />
            <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', opacity: 0.5 }}>🔍</span>
          </div>

          <select
            value={selectedState}
            onChange={e => setSelectedState(e.target.value)}
            style={{
              padding: '10px 12px', background: '#1e293b', border: '1px solid rgba(255,255,255,0.12)',
              borderRadius: '10px', color: '#38bdf8', fontSize: '13px', fontWeight: 700, cursor: 'pointer'
            }}
          >
            <option value="">All States</option>
            <option value="Tamil Nadu">Tamil Nadu</option>
            <option value="Kerala">Kerala</option>
          </select>

          <select
            value={vehicleType}
            onChange={e => setVehicleType(e.target.value)}
            style={{
              padding: '10px 12px', background: '#1e293b', border: '1px solid rgba(255,255,255,0.12)',
              borderRadius: '10px', color: '#f59e0b', fontSize: '13px', fontWeight: 700, cursor: 'pointer'
            }}
          >
            <option value="2W">🏍️ 2 Wheeler</option>
            <option value="3W">🛺 3 Wheeler</option>
            <option value="4W">🚗 4 Wheeler</option>
            <option value="6W">🚚 6 Wheeler</option>
            <option value="8W">🚛 8 Wheeler</option>
            <option value="10W">🚛 10 Wheeler</option>
            <option value="12W">🚛 12 Wheeler</option>
          </select>
        </div>

        {/* User Navigation Links & Auth Buttons */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          {user ? (
            <>
              <Link to="/my-bookings" style={{ color: '#9ca3af', fontSize: '14px', fontWeight: 600, textDecoration: 'none' }}>
                My Bookings
              </Link>

              {isAdmin && (
                <Link to="/admin" style={{ padding: '6px 12px', background: 'rgba(245,158,11,0.15)', border: '1px solid rgba(245,158,11,0.4)', color: '#fbbf24', borderRadius: '8px', fontSize: '13px', fontWeight: 700, textDecoration: 'none' }}>
                  ⚙️ Admin
                </Link>
              )}

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '4px 10px', background: 'rgba(255,255,255,0.06)', borderRadius: '10px' }}>
                <span style={{ fontSize: '13px', fontWeight: 700, color: '#f9fafb' }}>👤 {user.name.split(' ')[0]}</span>
                <button onClick={logout} style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', fontSize: '12px', fontWeight: 600 }}>
                  Logout
                </button>
              </div>
            </>
          ) : (
            <button
              onClick={() => setAuthModalOpen(true)}
              style={{
                padding: '10px 18px', background: '#6366f1', color: '#ffffff',
                border: 'none', borderRadius: '10px', fontWeight: 700, fontSize: '14px', cursor: 'pointer'
              }}
            >
              Sign In
            </button>
          )}

          <Link to="/status" title="Foundation Health Dashboard" style={{ color: '#10b981', fontSize: '18px', textDecoration: 'none' }}>
            🟢
          </Link>
        </div>
      </div>

      <AuthModal isOpen={authModalOpen} onClose={() => setAuthModalOpen(false)} />
    </header>
  );
}
