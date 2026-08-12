import { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

const ParkingContext = createContext();

export function ParkingProvider({ children }) {
  const [parkings, setParkings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Filters
  const [search, setSearch] = useState('');
  const [selectedState, setSelectedState] = useState(''); // 'Tamil Nadu', 'Kerala' or ''
  const [selectedCity, setSelectedCity] = useState('');
  const [vehicleType, setVehicleType] = useState('4W');
  const [sortBy, setSortBy] = useState('price_low'); // 'price_low', 'price_high', 'rating', 'availability'
  const [amenityFilters, setAmenityFilters] = useState({
    isEV: false,
    isCovered: false,
    hasCCTV: false
  });

  // User GPS
  const [userLocation, setUserLocation] = useState(null); // { lat, lng }
  const [gpsError, setGpsError] = useState(null);
  const [gpsLoading, setGpsLoading] = useState(false);

  // Selected Parking for navigation / details
  const [selectedParking, setSelectedParking] = useState(null);

  // Active 15-min reservation lock
  const [activeReservation, setActiveReservation] = useState(() => {
    const saved = localStorage.getItem('ph_active_lock');
    return saved ? JSON.parse(saved) : null;
  });

  const fetchParkings = async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      if (selectedState) params.append('state', selectedState);
      if (selectedCity) params.append('city', selectedCity);
      if (vehicleType) params.append('vehicleType', vehicleType);
      if (sortBy) params.append('sortBy', sortBy);
      if (amenityFilters.isEV) params.append('isEV', 'true');
      if (amenityFilters.isCovered) params.append('isCovered', 'true');
      if (amenityFilters.hasCCTV) params.append('hasCCTV', 'true');

      const res = await axios.get(`/api/parkings?${params.toString()}`);
      setParkings(res.data.parkings || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchParkings();
  }, [search, selectedState, selectedCity, vehicleType, sortBy, amenityFilters]);

  // Handle GPS location
  const requestGPSLocation = () => {
    if (!navigator.geolocation) {
      setGpsError('Geolocation is not supported by your browser');
      return;
    }

    setGpsLoading(true);
    setGpsError(null);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserLocation({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude
        });
        setGpsLoading(false);
      },
      (err) => {
        console.warn('GPS location error:', err.message);
        // Fallback default: Chennai Marina (TN)
        setUserLocation({ lat: 13.0475, lng: 80.2824 });
        setGpsError('Could not fetch exact GPS. Using default location (Chennai, TN).');
        setGpsLoading(false);
      },
      { timeout: 10000, enableHighAccuracy: true }
    );
  };

  const setReservationLock = (bookingData) => {
    setActiveReservation(bookingData);
    localStorage.setItem('ph_active_lock', JSON.stringify(bookingData));
  };

  const clearReservationLock = () => {
    setActiveReservation(null);
    localStorage.removeItem('ph_active_lock');
  };

  return (
    <ParkingContext.Provider value={{
      parkings,
      loading,
      error,
      search,
      setSearch,
      selectedState,
      setSelectedState,
      selectedCity,
      setSelectedCity,
      vehicleType,
      setVehicleType,
      sortBy,
      setSortBy,
      amenityFilters,
      setAmenityFilters,
      userLocation,
      gpsError,
      gpsLoading,
      requestGPSLocation,
      selectedParking,
      setSelectedParking,
      activeReservation,
      setReservationLock,
      clearReservationLock,
      refetchParkings: fetchParkings
    }}>
      {children}
    </ParkingContext.Provider>
  );
}

export const useParking = () => useContext(ParkingContext);
