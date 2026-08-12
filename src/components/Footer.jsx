import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer style={{
      background: '#0a0f1e', borderTop: '1px solid rgba(255, 255, 255, 0.08)',
      padding: '40px 20px 24px 20px', color: '#9ca3af', fontSize: '13px', marginTop: 'auto'
    }}>
      <div style={{ maxWidth: '1280px', margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '32px', marginBottom: '32px' }}>
        
        <div>
          <h3 style={{ fontSize: '18px', fontWeight: 800, color: '#f9fafb', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            🅿️ Parking Hub
          </h3>
          <p style={{ lineHeight: 1.6, marginBottom: '12px' }}>
            Smart City Parking Reservation & 3D Indoor Navigation platform powered by OpenStreetMap & Three.js.
          </p>
          <span style={{ fontSize: '11px', background: 'rgba(56,189,248,0.12)', color: '#38bdf8', border: '1px solid rgba(56,189,248,0.3)', padding: '4px 8px', borderRadius: '6px', fontWeight: 700 }}>
            Google Maps Completely Removed
          </span>
        </div>

        <div>
          <h4 style={{ color: '#f9fafb', fontWeight: 700, marginBottom: '12px' }}>Tamil Nadu Hubs</h4>
          <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <li>📍 Chennai Marina Beach Hub</li>
            <li>📍 Coimbatore Cross Cut Road</li>
            <li>📍 Madurai Heritage Plaza</li>
            <li>📍 Salem Express Junction</li>
          </ul>
        </div>

        <div>
          <h4 style={{ color: '#f9fafb', fontWeight: 700, marginBottom: '12px' }}>Kerala Hubs</h4>
          <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <li>📍 Kochi MG Road Metro Hub</li>
            <li>📍 Trivandrum Central Mall</li>
            <li>📍 Calicut Beachside Bay</li>
            <li>📍 Munnar Tourist Haven</li>
          </ul>
        </div>

        <div>
          <h4 style={{ color: '#f9fafb', fontWeight: 700, marginBottom: '12px' }}>System Status & Admin</h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <Link to="/status" style={{ color: '#34d399', fontWeight: 600, textDecoration: 'none' }}>
              🟢 System Health & Endpoints
            </Link>
            <Link to="/admin" style={{ color: '#fbbf24', fontWeight: 600, textDecoration: 'none' }}>
              ⚙️ Admin Console (Demo)
            </Link>
            <span style={{ fontSize: '12px', color: '#6b7280' }}>
              Admin Creds: <code>admin</code> / <code>ParkingHub@2026!</code>
            </span>
          </div>
        </div>

      </div>

      <div style={{ maxWidth: '1280px', margin: '0 auto', borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '20px', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px', fontSize: '12px' }}>
        <span>© {new Date().getFullYear()} Parking Hub. All Rights Reserved. Smart City Mobility Platform.</span>
        <span>OpenStreetMap + Leaflet + Three.js Engine</span>
      </div>
    </footer>
  );
}
