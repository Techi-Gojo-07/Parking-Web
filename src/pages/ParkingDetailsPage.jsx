import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext.jsx';
import { useParking } from '../context/ParkingContext.jsx';
import ParkingGarage3D from '../components/3d/ParkingGarage3D.jsx';
import { calculateParkingPrice, formatINR, VEHICLE_LABELS } from '../utils/pricing.js';

export default function ParkingDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { setReservationLock } = useParking();

  const [parking, setParking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Selection states
  const [selectedFloorIndex, setSelectedFloorIndex] = useState(0);
  const [selectedSlotNumber, setSelectedSlotNumber] = useState('');
  const [vehicleType, setVehicleType] = useState('4W');
  const [vehiclePlate, setVehiclePlate] = useState('TN01AB1234');
  const [durationHours, setDurationHours] = useState(2);
  const [viewMode, setViewMode] = useState('3D'); // '3D' or '2D'

  const [reserving, setReserving] = useState(false);
  const [reserveError, setReserveError] = useState('');

  useEffect(() => {
    const fetchDetails = async () => {
      try {
        const res = await axios.get(`/api/parkings/${id}`);
        setParking(res.data.parking);

        // Preselect user's default vehicle if available
        if (user?.vehicles?.length > 0) {
          const def = user.vehicles.find(v => v.isDefault) || user.vehicles[0];
          setVehiclePlate(def.plateNumber);
          setVehicleType(def.vehicleType);
        }

        // Auto select first available slot
        if (res.data.parking?.floors?.length > 0) {
          const firstFloor = res.data.parking.floors[0];
          const freeSlot = firstFloor.slots.find(s => s.status === 'available');
          if (freeSlot) setSelectedSlotNumber(freeSlot.slotNumber);
        }
      } catch (err) {
        setError(err.response?.data?.message || err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchDetails();
  }, [id, user]);

  if (loading) return <div style={{ padding: '60px', textAlign: 'center', color: '#9ca3af' }}>Loading facility details...</div>;
  if (error || !parking) return <div style={{ padding: '60px', textAlign: 'center', color: '#f87171' }}>⚠️ {error || 'Facility not found'}</div>;

  const currentFloor = parking.floors[selectedFloorIndex] || parking.floors[0];
  const entryTime = new Date();
  const exitTime = new Date(entryTime.getTime() + durationHours * 60 * 60 * 1000);

  const pricing = calculateParkingPrice({
    baseHourlyRate: parking.baseHourlyRate,
    vehicleType,
    durationHours,
    serviceFee: 15,
    taxPercentage: 18
  });

  const handleReserve = async () => {
    if (!user) {
      alert('Please sign in to reserve a parking slot');
      return;
    }

    if (!selectedSlotNumber) {
      setReserveError('Please select an available parking slot');
      return;
    }

    setReserving(true);
    setReserveError('');

    try {
      const res = await axios.post('/api/bookings/lock', {
        parkingId: parking._id,
        floorName: currentFloor.floorName,
        slotNumber: selectedSlotNumber,
        vehicleType,
        vehiclePlate,
        entryTime,
        exitTime,
        durationHours
      });

      const lockData = {
        booking: res.data.booking,
        pricing: res.data.pricing,
        lockExpiresAt: res.data.lockExpiresAt
      };

      setReservationLock(lockData);
      navigate(`/checkout/${res.data.booking._id}`);
    } catch (err) {
      setReserveError(err.response?.data?.message || err.message || 'Failed to lock slot reservation');
    } finally {
      setReserving(false);
    }
  };

  return (
    <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '24px 20px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      {/* Header Info */}
      <div style={{ background: '#111827', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '20px', padding: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '6px' }}>
            <span style={{ fontSize: '11px', fontWeight: 800, background: '#1e1b4b', color: '#818cf8', padding: '4px 8px', borderRadius: '6px' }}>
              {parking.state} • {parking.code}
            </span>
            <span style={{ fontSize: '13px', fontWeight: 700, color: '#fbbf24' }}>
              ⭐ {parking.rating} ({parking.totalReviews} reviews)
            </span>
          </div>
          <h1 style={{ fontSize: '28px', fontWeight: 800, color: '#ffffff', margin: '0 0 4px 0' }}>
            {parking.name}
          </h1>
          <p style={{ color: '#9ca3af', fontSize: '14px' }}>
            📍 {parking.address}, {parking.city}, {parking.zipCode}
          </p>
        </div>

        <div style={{ textAlign: 'right' }}>
          <span style={{ fontSize: '12px', color: '#9ca3af', display: 'block' }}>Base Hourly Rate</span>
          <span style={{ fontSize: '24px', fontWeight: 800, color: '#38bdf8' }}>{formatINR(parking.baseHourlyRate)}<span style={{ fontSize: '14px', fontWeight: 400 }}>/hr</span></span>
        </div>
      </div>

      {/* Main Grid: Interactive Floor Layout (3D / 2D) & Reservation Panel */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: '24px' }}>
        
        {/* Left Column: Floor Selector & Interactive Layout */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          
          {/* Floor & View Controls */}
          <div style={{ background: '#111827', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '16px', padding: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
            
            {/* Floor Tabs */}
            <div style={{ display: 'flex', gap: '8px' }}>
              {parking.floors.map((f, idx) => (
                <button
                  key={f.floorName}
                  onClick={() => setSelectedFloorIndex(idx)}
                  style={{
                    padding: '8px 14px', borderRadius: '10px', fontSize: '13px', fontWeight: 700, border: 'none', cursor: 'pointer',
                    background: selectedFloorIndex === idx ? '#6366f1' : 'rgba(255,255,255,0.05)',
                    color: selectedFloorIndex === idx ? '#ffffff' : '#9ca3af'
                  }}
                >
                  🏢 {f.floorName}
                </button>
              ))}
            </div>

            {/* View Mode Toggle */}
            <div style={{ display: 'flex', background: 'rgba(255,255,255,0.05)', padding: '4px', borderRadius: '10px', gap: '4px' }}>
              <button
                onClick={() => setViewMode('3D')}
                style={{ padding: '6px 12px', border: 'none', borderRadius: '8px', fontSize: '12px', fontWeight: 700, cursor: 'pointer', background: viewMode === '3D' ? '#38bdf8' : 'transparent', color: viewMode === '3D' ? '#0f172a' : '#9ca3af' }}
              >
                🎮 3D Navigation View
              </button>
              <button
                onClick={() => setViewMode('2D')}
                style={{ padding: '6px 12px', border: 'none', borderRadius: '8px', fontSize: '12px', fontWeight: 700, cursor: 'pointer', background: viewMode === '2D' ? '#38bdf8' : 'transparent', color: viewMode === '2D' ? '#0f172a' : '#9ca3af' }}
              >
                🗺️ 2D Grid View
              </button>
            </div>

          </div>

          {/* Interactive Layout View */}
          {viewMode === '3D' ? (
            <ParkingGarage3D
              floorName={currentFloor.floorName}
              slots={currentFloor.slots}
              selectedSlotNumber={selectedSlotNumber}
              onSelectSlot={setSelectedSlotNumber}
            />
          ) : (
            <div style={{ background: '#111827', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '16px', padding: '24px' }}>
              <h3 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '16px' }}>2D Floor Grid — {currentFloor.floorName}</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(110px, 1fr))', gap: '12px' }}>
                {currentFloor.slots.map(s => {
                  const isSelected = s.slotNumber === selectedSlotNumber;
                  const isAvailable = s.status === 'available';
                  return (
                    <button
                      key={s.slotNumber}
                      disabled={!isAvailable}
                      onClick={() => setSelectedSlotNumber(s.slotNumber)}
                      style={{
                        padding: '16px 10px', borderRadius: '12px', border: isSelected ? '2px solid #6366f1' : '1px solid rgba(255,255,255,0.1)',
                        background: isSelected ? 'rgba(99,102,241,0.2)' : isAvailable ? 'rgba(16,185,129,0.1)' : 'rgba(239,68,68,0.1)',
                        color: isSelected ? '#ffffff' : isAvailable ? '#34d399' : '#f87171',
                        cursor: isAvailable ? 'pointer' : 'not-allowed', textAlign: 'center'
                      }}
                    >
                      <div style={{ fontSize: '15px', fontWeight: 800 }}>{s.slotNumber}</div>
                      <div style={{ fontSize: '11px', marginTop: '4px', opacity: 0.8 }}>{s.slotType}</div>
                      <div style={{ fontSize: '10px', fontWeight: 700, marginTop: '4px', textTransform: 'uppercase' }}>
                        {s.status}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

        </div>

        {/* Right Column: Reservation & Pricing Engine Summary */}
        <div style={{ background: '#111827', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '20px', padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <h2 style={{ fontSize: '18px', fontWeight: 800, color: '#ffffff', borderBottom: '1px solid rgba(255,255,255,0.06)', paddingBottom: '12px' }}>
            Reservation Details
          </h2>

          {reserveError && (
            <div style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid #ef4444', color: '#f87171', padding: '10px', borderRadius: '10px', fontSize: '13px' }}>
              ⚠️ {reserveError}
            </div>
          )}

          {/* Vehicle Type Picker */}
          <div>
            <label style={{ fontSize: '13px', color: '#9ca3af', display: 'block', marginBottom: '6px' }}>Vehicle Class</label>
            <select
              value={vehicleType}
              onChange={e => setVehicleType(e.target.value)}
              style={{ width: '100%', padding: '10px', background: '#1f2937', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '10px', color: '#ffffff', fontSize: '13px', fontWeight: 600 }}
            >
              {Object.entries(VEHICLE_LABELS).map(([key, label]) => (
                <option key={key} value={key}>{label}</option>
              ))}
            </select>
          </div>

          {/* Plate Number */}
          <div>
            <label style={{ fontSize: '13px', color: '#9ca3af', display: 'block', marginBottom: '6px' }}>Vehicle License Plate</label>
            <input
              type="text"
              value={vehiclePlate}
              onChange={e => setVehiclePlate(e.target.value.toUpperCase())}
              placeholder="e.g. TN01AB1234"
              style={{ width: '100%', padding: '10px', background: '#1f2937', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '10px', color: '#ffffff', fontSize: '14px', fontWeight: 700, letterSpacing: 1 }}
            />
          </div>

          {/* Duration Selector */}
          <div>
            <label style={{ fontSize: '13px', color: '#9ca3af', display: 'block', marginBottom: '6px' }}>Parking Duration (Hours)</label>
            <div style={{ display: 'flex', gap: '8px' }}>
              {[1, 2, 3, 5, 8, 12, 24].map(h => (
                <button
                  key={h}
                  onClick={() => setDurationHours(h)}
                  style={{
                    flex: 1, padding: '8px 0', borderRadius: '8px', border: 'none', cursor: 'pointer', fontSize: '13px', fontWeight: 700,
                    background: durationHours === h ? '#6366f1' : 'rgba(255,255,255,0.05)', color: durationHours === h ? '#ffffff' : '#9ca3af'
                  }}
                >
                  {h}h
                </button>
              ))}
            </div>
          </div>

          {/* Dynamic Pricing Engine Breakdown */}
          <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '14px', padding: '16px', display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '13px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', color: '#9ca3af' }}>
              <span>Base Rate ({vehicleType} Factor: {pricing.factor}x)</span>
              <span>{formatINR(pricing.hourlyRate)}/hr</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', color: '#9ca3af' }}>
              <span>Duration ({durationHours} hours)</span>
              <span>{formatINR(pricing.baseAmount)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', color: '#9ca3af' }}>
              <span>Service Fee</span>
              <span>{formatINR(pricing.serviceFee)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', color: '#9ca3af' }}>
              <span>GST Tax (18%)</span>
              <span>{formatINR(pricing.taxAmount)}</span>
            </div>

            <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '15px', fontWeight: 800, color: '#ffffff' }}>Total Price</span>
              <span style={{ fontSize: '22px', fontWeight: 800, color: '#34d399' }}>{formatINR(pricing.totalAmount)}</span>
            </div>
          </div>

          {/* Action Button: Lock 15-min Reservation */}
          <button
            onClick={handleReserve}
            disabled={reserving || !selectedSlotNumber}
            style={{
              padding: '16px', background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
              color: '#ffffff', border: 'none', borderRadius: '12px', fontSize: '16px', fontWeight: 800, cursor: 'pointer',
              boxShadow: '0 10px 20px rgba(16,185,129,0.3)'
            }}
          >
            {reserving ? 'Locking Slot...' : `Lock Slot ${selectedSlotNumber || ''} (15 Min Server Lock) →`}
          </button>
          
          <span style={{ fontSize: '11px', color: '#6b7280', textAlign: 'center' }}>
            🔒 Backend database enforces 15-minute slot lock. Refreshes will not reset timer.
          </span>
        </div>

      </div>

    </div>
  );
}
