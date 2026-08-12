import { Polyline } from 'react-leaflet';
import { useParking } from '../../context/ParkingContext.jsx';

export default function NavigationRoute() {
  const { userLocation, selectedParking } = useParking();

  if (!userLocation || !selectedParking) return null;

  const [destLng, destLat] = selectedParking.location.coordinates;
  const positions = [
    [userLocation.lat, userLocation.lng],
    [destLat, destLng]
  ];

  return (
    <Polyline
      positions={positions}
      pathOptions={{
        color: '#6366f1',
        weight: 4,
        dashArray: '8, 8',
        lineCap: 'round',
        opacity: 0.8
      }}
    />
  );
}
