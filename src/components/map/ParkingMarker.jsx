import { Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import { formatINR } from '../../utils/pricing.js';

// Custom SVG marker pin
const createCustomIcon = (isSelected, availableSlots, isEV) => {
  const color = availableSlots > 10 ? '#10b981' : availableSlots > 0 ? '#f59e0b' : '#ef4444';
  const scale = isSelected ? 1.25 : 1.0;

  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="36" height="46" viewBox="0 0 36 46" style="transform: scale(${scale}); filter: drop-shadow(0px 4px 10px rgba(0,0,0,0.5));">
      <path d="M18 0C8.059 0 0 8.059 0 18c0 13.5 18 28 18 28s18-14.5 18-28C36 8.059 27.941 0 18 0z" fill="${isSelected ? '#6366f1' : '#1e293b'}" stroke="${color}" stroke-width="2.5"/>
      <circle cx="18" cy="17" r="11" fill="${color}" />
      <text x="18" y="22" font-family="Inter, sans-serif" font-size="14" font-weight="800" fill="#ffffff" text-anchor="middle">🅿️</text>
      ${isEV ? '<circle cx="28" cy="8" r="5" fill="#38bdf8" stroke="#ffffff" stroke-width="1"/>' : ''}
    </svg>
  `;

  return L.divIcon({
    html: svg,
    className: 'custom-leaflet-marker',
    iconSize: [36, 46],
    iconAnchor: [18, 46],
    popupAnchor: [0, -42]
  });
};

export default function ParkingMarker({ parking, isSelected, onSelect }) {
  const [lng, lat] = parking.location.coordinates;
  const icon = createCustomIcon(isSelected, parking.availableSlots, parking.amenities?.isEV);

  return (
    <Marker
      position={[lat, lng]}
      icon={icon}
      eventHandlers={{
        click: () => {
          if (onSelect) onSelect(parking);
        }
      }}
    >
      <Popup className="dark-leaflet-popup">
        <div style={{ padding: '4px', minWidth: '220px', fontFamily: 'Inter, system-ui, sans-serif', color: '#0f172a' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '4px' }}>
            <span style={{ fontSize: '11px', fontWeight: 700, padding: '2px 6px', background: '#6366f1', color: '#ffffff', borderRadius: '4px', textTransform: 'uppercase' }}>
              {parking.state}
            </span>
            <span style={{ fontSize: '12px', fontWeight: 700, color: '#059669' }}>
              ⭐ {parking.rating} ({parking.totalReviews})
            </span>
          </div>

          <h3 style={{ fontSize: '15px', fontWeight: 800, margin: '4px 0', color: '#0f172a' }}>
            {parking.name}
          </h3>

          <p style={{ fontSize: '12px', color: '#64748b', margin: '2px 0 8px 0' }}>
            📍 {parking.address}, {parking.city}
          </p>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '8px 0', padding: '6px 8px', background: '#f1f5f9', borderRadius: '8px' }}>
            <div>
              <span style={{ fontSize: '11px', color: '#64748b', display: 'block' }}>Base Rate</span>
              <span style={{ fontSize: '14px', fontWeight: 800, color: '#4f46e5' }}>{formatINR(parking.baseHourlyRate)}/hr</span>
            </div>
            <div style={{ textAlign: 'right' }}>
              <span style={{ fontSize: '11px', color: '#64748b', display: 'block' }}>Available Slots</span>
              <span style={{ fontSize: '14px', fontWeight: 800, color: parking.availableSlots > 0 ? '#10b981' : '#ef4444' }}>
                {parking.availableSlots} / {parking.totalSlots}
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap', margin: '6px 0 10px 0' }}>
            {parking.amenities?.isEV && <span style={{ fontSize: '10px', background: '#e0f2fe', color: '#0369a1', padding: '2px 6px', borderRadius: '4px', fontWeight: 600 }}>⚡ EV Fast Charge</span>}
            {parking.amenities?.isCovered && <span style={{ fontSize: '10px', background: '#f3e8ff', color: '#6b21a8', padding: '2px 6px', borderRadius: '4px', fontWeight: 600 }}>☂️ Covered</span>}
            {parking.amenities?.hasCCTV && <span style={{ fontSize: '10px', background: '#fef3c7', color: '#92400e', padding: '2px 6px', borderRadius: '4px', fontWeight: 600 }}>📹 24x7 CCTV</span>}
          </div>

          <button
            onClick={() => onSelect && onSelect(parking)}
            style={{
              width: '100%',
              padding: '8px',
              background: '#4f46e5',
              color: '#ffffff',
              border: 'none',
              borderRadius: '8px',
              fontWeight: 700,
              fontSize: '13px',
              cursor: 'pointer'
            }}
          >
            Select & Reserve Slot →
          </button>
        </div>
      </Popup>
    </Marker>
  );
}
