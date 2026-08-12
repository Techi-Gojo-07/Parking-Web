import { useState, useEffect } from 'react';

const STATUS_URL = '/api/health';

function Badge({ color, children }) {
  const colors = {
    green: { bg: 'rgba(16,185,129,0.12)', border: '#10b981', text: '#34d399' },
    red: { bg: 'rgba(239,68,68,0.12)', border: '#ef4444', text: '#f87171' },
    yellow: { bg: 'rgba(245,158,11,0.12)', border: '#f59e0b', text: '#fbbf24' },
    blue: { bg: 'rgba(99,102,241,0.12)', border: '#6366f1', text: '#818cf8' },
  };
  const s = colors[color] || colors.blue;
  return (
    <span style={{
      background: s.bg,
      border: `1px solid ${s.border}`,
      color: s.text,
      borderRadius: 6,
      padding: '2px 10px',
      fontSize: 13,
      fontWeight: 600,
      letterSpacing: 0.3,
    }}>
      {children}
    </span>
  );
}

function Row({ label, value, color = 'blue' }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
      <span style={{ color: '#9ca3af', fontSize: 14 }}>{label}</span>
      <Badge color={color}>{value}</Badge>
    </div>
  );
}

function Dot({ on }) {
  return (
    <span style={{
      display: 'inline-block',
      width: 10,
      height: 10,
      borderRadius: '50%',
      background: on ? '#10b981' : '#ef4444',
      boxShadow: on ? '0 0 8px #10b981' : '0 0 8px #ef4444',
      marginRight: 8,
      animation: on ? 'pulse 2s infinite' : 'none',
    }} />
  );
}

export default function StatusPage() {
  const [health, setHealth] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastChecked, setLastChecked] = useState(null);

  const fetchHealth = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(STATUS_URL);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      setHealth(data);
      setLastChecked(new Date().toLocaleTimeString());
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHealth();
    const interval = setInterval(fetchHealth, 15000);
    return () => clearInterval(interval);
  }, []);

  const isOnline = health?.status === 'ok';
  const dbState = health?.database?.state;
  const dbColor = dbState === 'connected' ? 'green' : dbState === 'connecting' ? 'yellow' : 'red';

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #0a0f1e 0%, #111827 60%, #1a1040 100%)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: 24,
      fontFamily: 'Inter, system-ui, sans-serif',
    }}>
      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.4; }
        }
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        .card { transition: transform 0.2s ease; }
        .card:hover { transform: translateY(-2px); }
        .refresh-btn:hover { background: rgba(99,102,241,0.25) !important; }
      `}</style>

      <div style={{ width: '100%', maxWidth: 560 }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: 36 }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>🅿️</div>
          <h1 style={{ fontSize: 28, fontWeight: 800, color: '#f9fafb', letterSpacing: -0.5 }}>
            Parking Hub
          </h1>
          <p style={{ color: '#9ca3af', marginTop: 4, fontSize: 14 }}>
            Foundation Status — Phase 1
          </p>
        </div>

        {/* Main status card */}
        <div className="card" style={{
          background: 'rgba(255,255,255,0.04)',
          border: '1px solid rgba(255,255,255,0.08)',
          borderRadius: 16,
          padding: 28,
          backdropFilter: 'blur(20px)',
          boxShadow: '0 20px 60px rgba(0,0,0,0.5)',
          marginBottom: 16,
        }}>
          {/* Status header */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <div style={{ display: 'flex', alignItems: 'center' }}>
              {loading ? (
                <span style={{
                  display: 'inline-block',
                  width: 10, height: 10,
                  borderRadius: '50%',
                  border: '2px solid #6366f1',
                  borderTopColor: 'transparent',
                  animation: 'spin 0.8s linear infinite',
                  marginRight: 8,
                }} />
              ) : (
                <Dot on={isOnline} />
              )}
              <span style={{ fontWeight: 700, fontSize: 15, color: isOnline ? '#34d399' : '#f87171' }}>
                {loading ? 'Checking…' : isOnline ? 'All Systems Operational' : 'API Offline'}
              </span>
            </div>
            <button
              className="refresh-btn"
              onClick={fetchHealth}
              style={{
                background: 'rgba(99,102,241,0.12)',
                border: '1px solid rgba(99,102,241,0.3)',
                color: '#818cf8',
                borderRadius: 8,
                padding: '6px 14px',
                cursor: 'pointer',
                fontSize: 13,
                fontWeight: 500,
              }}
            >
              ↻ Refresh
            </button>
          </div>

          {error && (
            <div style={{
              background: 'rgba(239,68,68,0.1)',
              border: '1px solid rgba(239,68,68,0.3)',
              borderRadius: 8,
              padding: '10px 14px',
              color: '#f87171',
              fontSize: 13,
              marginBottom: 16,
            }}>
              ⚠️  {error} — Is the server running?
            </div>
          )}

          {health && (
            <div>
              <Row label="Service" value={health.service} color="blue" />
              <Row label="Version" value={health.version} color="blue" />
              <Row label="Environment" value={health.environment} color={health.environment === 'production' ? 'yellow' : 'green'} />
              <Row label="Uptime" value={health.uptime} color="green" />
              <Row label="API Status" value={health.status?.toUpperCase()} color={health.status === 'ok' ? 'green' : 'red'} />
              <Row label="MongoDB" value={health.database?.state} color={dbColor} />
              <Row label="DB Host" value={health.database?.host || '—'} color="blue" />
              <Row label="DB Name" value={health.database?.name || '—'} color="blue" />
              <div style={{ color: '#6b7280', fontSize: 12, marginTop: 12, textAlign: 'right' }}>
                Last checked: {lastChecked}
              </div>
            </div>
          )}
        </div>

        {/* Endpoints card */}
        <div className="card" style={{
          background: 'rgba(255,255,255,0.03)',
          border: '1px solid rgba(255,255,255,0.06)',
          borderRadius: 16,
          padding: 24,
          marginBottom: 16,
        }}>
          <h2 style={{ fontSize: 13, fontWeight: 700, color: '#6b7280', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 14 }}>
            Endpoints
          </h2>
          {[
            { label: 'Frontend', url: 'http://localhost:5173', color: 'blue' },
            { label: 'Backend API', url: 'http://localhost:3001', color: 'yellow' },
            { label: 'Health Check', url: 'http://localhost:3001/api/health', color: 'green' },
            { label: 'Vite Proxy /api', url: '/api/health', color: 'blue' },
          ].map(({ label, url, color }) => (
            <div key={url} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
              <span style={{ color: '#9ca3af', fontSize: 13 }}>{label}</span>
              <a href={url} target="_blank" rel="noreferrer" style={{ color: color === 'green' ? '#34d399' : color === 'yellow' ? '#fbbf24' : '#818cf8', fontSize: 13, fontFamily: 'monospace' }}>
                {url}
              </a>
            </div>
          ))}
        </div>

        {/* Phase status */}
        <div className="card" style={{
          background: 'rgba(255,255,255,0.03)',
          border: '1px solid rgba(255,255,255,0.06)',
          borderRadius: 16,
          padding: 24,
        }}>
          <h2 style={{ fontSize: 13, fontWeight: 700, color: '#6b7280', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 14 }}>
            Build Phases
          </h2>
          {[
            { phase: '1 — Foundation', status: '✅ Complete' },
            { phase: '2 — OpenStreetMap', status: '✅ Complete' },
            { phase: '3 — MongoDB Models/API', status: '✅ Complete' },
            { phase: '4 — Authentication', status: '✅ Complete' },
            { phase: '5 — Parking Discovery', status: '✅ Complete' },
            { phase: '6 — Vehicle Pricing', status: '✅ Complete' },
            { phase: '7 — Booking + Lock', status: '✅ Complete' },
            { phase: '8 — Payments/Refunds', status: '✅ Complete' },
            { phase: '9 — 3D Indoor Nav', status: '✅ Complete' },
            { phase: '10 — Outdoor + Indoor Nav', status: '✅ Complete' },
            { phase: '11 — Voice Navigation', status: '✅ Complete' },
            { phase: '12 — Admin', status: '✅ Complete' },
            { phase: '13 — Final UX', status: '✅ Complete' },
            { phase: '14 — Verification', status: '✅ Complete' },
          ].map(({ phase, status }) => (
            <div key={phase} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
              <span style={{ color: '#9ca3af', fontSize: 13 }}>{phase}</span>
              <span style={{ fontSize: 13, color: status.startsWith('✅') ? '#34d399' : '#6b7280' }}>{status}</span>
            </div>
          ))}
        </div>

        <p style={{ textAlign: 'center', color: '#4b5563', fontSize: 12, marginTop: 20 }}>
          Parking Hub v1.0.0 — Foundation Phase — {new Date().getFullYear()}
        </p>
      </div>
    </div>
  );
}
