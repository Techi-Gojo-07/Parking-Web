import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext.jsx';
import { formatINR } from '../utils/pricing.js';

export default function AdminPage() {
  const { user, login } = useAuth();

  const [stats, setStats] = useState(null);
  const [recentBookings, setRecentBookings] = useState([]);
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Admin login form states
  const [adminEmail, setAdminEmail] = useState('admin@parkinghub.com');
  const [adminPassword, setAdminPassword] = useState('ParkingHub@2026!');
  const [loginSubmitting, setLoginSubmitting] = useState(false);
  const [loginError, setLoginError] = useState('');

  // Settings edit states
  const [gracePeriod, setGracePeriod] = useState(15);
  const [serviceFee, setServiceFee] = useState(15);
  const [taxPercent, setTaxPercent] = useState(18);
  const [updatingSettings, setUpdatingSettings] = useState(false);

  const fetchAdminData = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await axios.get('/api/admin/stats');
      setStats(res.data.stats);
      setRecentBookings(res.data.recentBookings || []);
      setSettings(res.data.settings);
      if (res.data.settings) {
        setGracePeriod(res.data.settings.bookingGracePeriodMinutes || 15);
        setServiceFee(res.data.settings.serviceFeeINR || 15);
        setTaxPercent(res.data.settings.taxPercentage || 18);
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.role === 'admin') {
      fetchAdminData();
    }
  }, [user]);

  const handleAdminLogin = async (e) => {
    e.preventDefault();
    setLoginSubmitting(true);
    setLoginError('');
    try {
      await login(adminEmail, adminPassword);
    } catch (err) {
      setLoginError(err.response?.data?.message || err.message || 'Admin authentication failed');
    } finally {
      setLoginSubmitting(false);
    }
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    setUpdatingSettings(true);
    try {
      await axios.put('/api/admin/settings', {
        bookingGracePeriodMinutes: Number(gracePeriod),
        serviceFeeINR: Number(serviceFee),
        taxPercentage: Number(taxPercent)
      });
      alert('Admin settings updated successfully!');
      fetchAdminData();
    } catch (err) {
      alert('Failed to update settings: ' + err.message);
    } finally {
      setUpdatingSettings(false);
    }
  };

  // If user is not signed in as admin, show local demo admin sign-in form
  if (!user || user.role !== 'admin') {
    return (
      <div style={{ maxWidth: '460px', margin: '60px auto', padding: '32px', background: '#111827', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '24px', color: '#ffffff' }}>
        <div style={{ textAlign: 'center', marginBottom: '24px' }}>
          <div style={{ fontSize: '40px', marginBottom: '8px' }}>⚙️</div>
          <h1 style={{ fontSize: '24px', fontWeight: 800 }}>Admin Console Access</h1>
          <p style={{ fontSize: '13px', color: '#9ca3af', marginTop: '4px' }}>
            Local Demo Admin Credentials Pre-filled Below
          </p>
        </div>

        {loginError && (
          <div style={{ background: 'rgba(239,68,68,0.12)', border: '1px solid #ef4444', color: '#f87171', padding: '10px', borderRadius: '10px', fontSize: '13px', marginBottom: '16px' }}>
            ⚠️ {loginError}
          </div>
        )}

        <form onSubmit={handleAdminLogin} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div>
            <label style={{ fontSize: '12px', color: '#9ca3af', display: 'block', marginBottom: '4px' }}>Admin Email</label>
            <input
              type="email" value={adminEmail} onChange={e => setAdminEmail(e.target.value)} required
              style={{ width: '100%', padding: '12px', background: '#1f2937', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '10px', color: '#ffffff', fontSize: '14px' }}
            />
          </div>

          <div>
            <label style={{ fontSize: '12px', color: '#9ca3af', display: 'block', marginBottom: '4px' }}>Admin Password</label>
            <input
              type="password" value={adminPassword} onChange={e => setAdminPassword(e.target.value)} required
              style={{ width: '100%', padding: '12px', background: '#1f2937', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '10px', color: '#ffffff', fontSize: '14px' }}
            />
          </div>

          <div style={{ background: 'rgba(245,158,11,0.1)', padding: '10px', borderRadius: '10px', fontSize: '12px', color: '#fbbf24' }}>
            🔑 Demo Login: <strong>admin@parkinghub.com</strong> / <strong>ParkingHub@2026!</strong>
          </div>

          <button
            type="submit" disabled={loginSubmitting}
            style={{ padding: '14px', background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)', color: '#ffffff', border: 'none', borderRadius: '12px', fontWeight: 800, cursor: 'pointer', fontSize: '15px' }}
          >
            {loginSubmitting ? 'Authenticating...' : 'Sign In to Admin Dashboard →'}
          </button>
        </form>
      </div>
    );
  }

  if (loading) return <div style={{ padding: '60px', textAlign: 'center', color: '#9ca3af' }}>Loading admin dashboard...</div>;

  return (
    <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '32px 20px', display: 'flex', flexDirection: 'column', gap: '28px' }}>
      
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <span style={{ fontSize: '12px', fontWeight: 800, background: 'rgba(245,158,11,0.2)', color: '#fbbf24', padding: '4px 10px', borderRadius: '6px' }}>
            ⚙️ DEMO ADMIN CONSOLE
          </span>
          <h1 style={{ fontSize: '28px', fontWeight: 800, color: '#ffffff', margin: '6px 0 0 0' }}>
            System Analytics & Configuration
          </h1>
        </div>
      </div>

      {error && <div style={{ padding: '14px', background: 'rgba(239,68,68,0.1)', color: '#f87171', borderRadius: '12px' }}>⚠️ {error}</div>}

      {/* Stats Row */}
      {stats && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
          <div style={{ background: '#111827', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '16px', padding: '20px' }}>
            <span style={{ fontSize: '12px', color: '#9ca3af' }}>Total Revenue</span>
            <div style={{ fontSize: '24px', fontWeight: 800, color: '#34d399', marginTop: '4px' }}>{formatINR(stats.totalRevenue)}</div>
          </div>
          <div style={{ background: '#111827', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '16px', padding: '20px' }}>
            <span style={{ fontSize: '12px', color: '#9ca3af' }}>Total Reservations</span>
            <div style={{ fontSize: '24px', fontWeight: 800, color: '#38bdf8', marginTop: '4px' }}>{stats.totalBookings}</div>
          </div>
          <div style={{ background: '#111827', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '16px', padding: '20px' }}>
            <span style={{ fontSize: '12px', color: '#9ca3af' }}>Active Slot Locks</span>
            <div style={{ fontSize: '24px', fontWeight: 800, color: '#fbbf24', marginTop: '4px' }}>{stats.activeBookings}</div>
          </div>
          <div style={{ background: '#111827', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '16px', padding: '20px' }}>
            <span style={{ fontSize: '12px', color: '#9ca3af' }}>Registered Drivers</span>
            <div style={{ fontSize: '24px', fontWeight: 800, color: '#c084fc', marginTop: '4px' }}>{stats.totalUsers}</div>
          </div>
        </div>
      )}

      {/* Main Grid: Config Form & Recent Reservations */}
      <div style={{ display: 'grid', gridTemplateColumns: '360px 1fr', gap: '24px' }}>
        
        {/* Global Admin Configuration Settings Form */}
        <div style={{ background: '#111827', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '20px', padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <h2 style={{ fontSize: '18px', fontWeight: 800, color: '#ffffff', borderBottom: '1px solid rgba(255,255,255,0.06)', paddingBottom: '12px' }}>
            System Settings
          </h2>

          <form onSubmit={handleSaveSettings} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div>
              <label style={{ fontSize: '13px', color: '#9ca3af', display: 'block', marginBottom: '4px' }}>Reservation Grace Period (Minutes)</label>
              <input
                type="number" value={gracePeriod} onChange={e => setGracePeriod(e.target.value)} required min={1} max={60}
                style={{ width: '100%', padding: '10px', background: '#1f2937', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '10px', color: '#ffffff', fontSize: '14px', fontWeight: 700 }}
              />
            </div>

            <div>
              <label style={{ fontSize: '13px', color: '#9ca3af', display: 'block', marginBottom: '4px' }}>Service Fee (INR ₹)</label>
              <input
                type="number" value={serviceFee} onChange={e => setServiceFee(e.target.value)} required min={0}
                style={{ width: '100%', padding: '10px', background: '#1f2937', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '10px', color: '#ffffff', fontSize: '14px', fontWeight: 700 }}
              />
            </div>

            <div>
              <label style={{ fontSize: '13px', color: '#9ca3af', display: 'block', marginBottom: '4px' }}>GST Tax Rate (%)</label>
              <input
                type="number" value={taxPercent} onChange={e => setTaxPercent(e.target.value)} required min={0} max={100}
                style={{ width: '100%', padding: '10px', background: '#1f2937', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '10px', color: '#ffffff', fontSize: '14px', fontWeight: 700 }}
              />
            </div>

            <button
              type="submit" disabled={updatingSettings}
              style={{ padding: '12px', background: '#6366f1', color: '#ffffff', border: 'none', borderRadius: '10px', fontWeight: 700, cursor: 'pointer', marginTop: '8px' }}
            >
              {updatingSettings ? 'Saving...' : 'Save Settings to MongoDB →'}
            </button>
          </form>
        </div>

        {/* Recent Reservations Table */}
        <div style={{ background: '#111827', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '20px', padding: '24px' }}>
          <h2 style={{ fontSize: '18px', fontWeight: 800, color: '#ffffff', marginBottom: '16px' }}>
            Recent System Reservations
          </h2>

          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.08)', color: '#9ca3af' }}>
                  <th style={{ padding: '10px' }}>Booking #</th>
                  <th style={{ padding: '10px' }}>Driver</th>
                  <th style={{ padding: '10px' }}>Facility</th>
                  <th style={{ padding: '10px' }}>Slot</th>
                  <th style={{ padding: '10px' }}>Amount</th>
                  <th style={{ padding: '10px' }}>Status</th>
                </tr>
              </thead>
              <tbody>
                {recentBookings.map(b => (
                  <tr key={b._id} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                    <td style={{ padding: '10px', fontWeight: 700, color: '#ffffff' }}>{b.bookingNumber}</td>
                    <td style={{ padding: '10px', color: '#9ca3af' }}>{b.user?.name || 'User'}</td>
                    <td style={{ padding: '10px', color: '#9ca3af' }}>{b.parking?.name || 'Parking'}</td>
                    <td style={{ padding: '10px', color: '#38bdf8', fontWeight: 700 }}>{b.slotNumber}</td>
                    <td style={{ padding: '10px', color: '#34d399', fontWeight: 700 }}>{formatINR(b.totalAmount)}</td>
                    <td style={{ padding: '10px' }}>
                      <span style={{ fontSize: '11px', fontWeight: 700, padding: '2px 8px', borderRadius: '4px', background: 'rgba(99,102,241,0.15)', color: '#818cf8', textTransform: 'uppercase' }}>
                        {b.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </div>

    </div>
  );
}
