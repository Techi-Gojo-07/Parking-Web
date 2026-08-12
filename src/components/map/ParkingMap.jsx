import { useEffect } from 'react';
import { MapContainer, TileLayer, useMap } from 'react-leaflet';
import L from 'leaflet';
import ParkingMarker from './ParkingMarker.jsx';
import UserLocationMarker from './UserLocationMarker.jsx';
import MapControls from './MapControls.jsx';
import NavigationRoute from './NavigationRoute.jsx';
import { useParking } from '../../context/ParkingContext.jsx';
import 'leaflet/dist/leaflet.css';

// Fix Leaflet marker icon asset issue
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

// Component to dynamically auto-center/rebound map when parkings or state changes
function MapRecenter({ center, zoom, parkings }) {
  const map = useMap();
  useEffect(() => {
    if (parkings && parkings.length > 0) {
      const bounds = L.latLngBounds(
        parkings.map(p => [p.location.coordinates[1], p.location.coordinates[0]])
      );
      map.fitBounds(bounds, { padding: [40, 40], maxZoom: 13 });
    } else if (center) {
      map.setView(center, zoom);
    }
  }, [center, parkings]);
  return null;
}

export default function ParkingMap({ height = '500px', onSelectParking, activeParkingId }) {
  const { parkings, userLocation, selectedState } = useParking();

  // Default Center: Tamil Nadu (Chennai) or Kerala depending on filter
  const defaultCenter = selectedState === 'Kerala' ? [9.9723, 76.2816] : [13.0475, 80.2824];
  const defaultZoom = selectedState ? 10 : 8;

  return (
    <div style={{ position: 'relative', width: '100%', height, borderRadius: '16px', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.1)' }}>
      <MapContainer
        center={defaultCenter}
        zoom={defaultZoom}
        style={{ width: '100%', height: '100%', background: '#0f172a' }}
        zoomControl={false}
      >
        {/* OpenStreetMap Tile Layer with dark filter styling */}
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <MapRecenter center={defaultCenter} zoom={defaultZoom} parkings={parkings} />

        {/* User GPS Location */}
        {userLocation && <UserLocationMarker location={userLocation} />}

        {/* Parking Markers */}
        {parkings.map(parking => (
          <ParkingMarker
            key={parking._id || parking.code}
            parking={parking}
            isSelected={activeParkingId === parking._id}
            onSelect={onSelectParking}
          />
        ))}

        {/* Outdoor Route Line if selected parking exists and user GPS is enabled */}
        <NavigationRoute />

        {/* Floating Custom Map Controls */}
        <MapControls />
      </MapContainer>
    </div>
  );
}
