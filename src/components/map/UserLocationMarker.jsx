import { Marker, Popup } from 'react-leaflet';
import L from 'leaflet';

const userLocationIcon = L.divIcon({
  html: `
    <div style="position: relative; width: 24px; height: 24px;">
      <div style="position: absolute; width: 24px; height: 24px; border-radius: 50%; background: rgba(59, 130, 246, 0.3); animation: pulse-ring 2s infinite;"></div>
      <div style="position: absolute; top: 4px; left: 4px; width: 16px; height: 16px; border-radius: 50%; background: #3b82f6; border: 3px solid #ffffff; box-shadow: 0 0 10px rgba(59,130,246,0.8);"></div>
    </div>
    <style>
      @keyframes pulse-ring {
        0% { transform: scale(0.9); opacity: 1; }
        100% { transform: scale(2.2); opacity: 0; }
      }
    </style>
  `,
  className: 'user-gps-marker',
  iconSize: [24, 24],
  iconAnchor: [12, 12]
});

export default function UserLocationMarker({ location }) {
  if (!location?.lat || !location?.lng) return null;

  return (
    <Marker position={[location.lat, location.lng]} icon={userLocationIcon}>
      <Popup>
        <div style={{ textAlign: 'center', padding: '4px' }}>
          <strong>📍 Your GPS Location</strong>
          <p style={{ margin: '2px 0 0 0', fontSize: '12px', color: '#64748b' }}>
            Lat: {location.lat.toFixed(4)}, Lng: {location.lng.toFixed(4)}
          </p>
        </div>
      </Popup>
    </Marker>
  );
}
