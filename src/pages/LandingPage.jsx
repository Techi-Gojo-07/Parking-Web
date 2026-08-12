import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useParking } from '../context/ParkingContext.jsx';
import ParkingMap from '../components/map/ParkingMap.jsx';
import { formatINR } from '../utils/pricing.js';

export default function LandingPage() {
  const navigate = useNavigate();
  const {
    parkings,
    loading,
    error,
    selectedState,
    setSelectedState,
    vehicleType,
    setVehicleType,
    sortBy,
    setSortBy,
    amenityFilters,
    setAmenityFilters,
    setSelectedParking
  } = useParking();

  const [selectedFacilityId, setSelectedFacilityId] = useState(null);

  const toggleAmenity = (key) => {
    setAmenityFilters(prev => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '24px 20px', display: 'flex', flexDirection: 'column', gap: '32px' }}>
      
      {/* Hero Header */}
      <div style={{
        background: 'linear-gradient(135deg, rgba(99,102,241,0.15) 0%, rgba(15,23,42,0.8) 100%)',
        border: '1px solid rgba(255,255,255,0.1)', borderRadius: '24px', padding: '36px 32px',
        backdropFilter: 'blur(20px)', position: 'relative', overflow: 'hidden'
      }}>
        <div style={{ maxWidth: '720px' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '6px 14px', background: 'rgba(56,189,248,0.12)', border: '1px solid rgba(56,189,248,0.3)', color: '#38bdf8', borderRadius: '20px', fontSize: '13px', fontWeight: 700, marginBottom: '16px' }}>
            <span>🗺️ OpenStreetMap & 3D Navigation Platform</span>
          </div>
          <h1 style={{ fontSize: '38px', fontWeight: 800, color: '#f9fafb', lineHeight: 1.2, letterSpacing: '-1px', marginBottom: '12px' }}>
            Find, Book & Navigate Smart Parking in Real Time
          </h1>
          <p style={{ color: '#9ca3af', fontSize: '16px', lineHeight: 1.6, marginBottom: '24px' }}>
            Instant 15-minute slot reservation locks, vehicle-based dynamic pricing, OpenStreetMap outdoor routing, and 3D indoor floor navigation across Tamil Nadu & Kerala.
          </p>

          {/* Quick State Pills */}
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            <button
              onClick={() => setSelectedState('')}
              style={{
                padding: '10px 20px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.15)',
                background: !selectedState ? '#6366f1' : 'rgba(255,255,255,0.05)', color: '#ffffff', fontWeight: 700, cursor: 'pointer'
              }}
            >
              All Hubs ({parkings.length})
            </button>
            <button
              onClick={() => setSelectedState('Tamil Nadu')}
              style={{
                padding: '10px 20px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.15)',
                background: selectedState === 'Tamil Nadu' ? '#6366f1' : 'rgba(255,255,255,0.05)', color: '#ffffff', fontWeight: 700, cursor: 'pointer'
              }}
            >
              🌴 Tamil Nadu (Chennai, Coimbatore, Madurai, Salem)
            </button>
            <button
              onClick={() => setSelectedState('Kerala')}
              style={{
                padding: '10px 20px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.15)',
                background: selectedState === 'Kerala' ? '#6366f1' : 'rgba(255,255,255,0.05)', color: '#ffffff', fontWeight: 700, cursor: 'pointer'
              }}
            >
              ⛵ Kerala (Kochi, Trivandrum, Calicut, Munnar)
            </button>
          </div>
        </div>
      </div>

      {/* Main Grid: Interactive OpenStreetMap & Filter Sidebar */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '24px' }}>
        
        {/* OpenStreetMap Section */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <h2 style={{ fontSize: '18px', fontWeight: 800, color: '#f9fafb', display: 'flex', alignItems: 'center', gap: '8px' }}>
              🗺️ Live OpenStreetMap Facilities
            </h2>
            <span style={{ fontSize: '12px', color: '#9ca3af' }}>
              Click any marker to view availability & reserve
            </span>
          </div>

          <ParkingMap
            height="460px"
            activeParkingId={selectedFacilityId}
            onSelectParking={(p) => {
              setSelectedFacilityId(p._id);
              setSelectedParking(p);
            }}
          />
        </div>
      </div>

      {/* Filter Toolbar */}
      <div style={{
        background: '#111827', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '16px',
        padding: '16px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px'
      }}>
        {/* Amenity Toggles */}
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button
            onClick={() => toggleAmenity('isEV')}
            style={{
              padding: '8px 14px', borderRadius: '10px', fontSize: '13px', fontWeight: 600, cursor: 'pointer',
              background: amenityFilters.isEV ? 'rgba(56,189,248,0.2)' : 'rgba(255,255,255,0.05)',
              color: amenityFilters.isEV ? '#38bdf8' : '#9ca3af',
              border: amenityFilters.isEV ? '1px solid #38bdf8' : '1px solid transparent'
            }}
          >
            ⚡ EV Charging
          </button>
          <button
            onClick={() => toggleAmenity('isCovered')}
            style={{
              padding: '8px 14px', borderRadius: '10px', fontSize: '13px', fontWeight: 600, cursor: 'pointer',
              background: amenityFilters.isCovered ? 'rgba(168,85,247,0.2)' : 'rgba(255,255,255,0.05)',
              color: amenityFilters.isCovered ? '#c084fc' : '#9ca3af',
              border: amenityFilters.isCovered ? '1px solid #c084fc' : '1px solid transparent'
            }}
          >
            ☂️ Covered Garage
          </button>
          <button
            onClick={() => toggleAmenity('hasCCTV')}
            style={{
              padding: '8px 14px', borderRadius: '10px', fontSize: '13px', fontWeight: 600, cursor: 'pointer',
              background: amenityFilters.hasCCTV ? 'rgba(245,158,11,0.2)' : 'rgba(255,255,255,0.05)',
              color: amenityFilters.hasCCTV ? '#fbbf24' : '#9ca3af',
              border: amenityFilters.hasCCTV ? '1px solid #fbbf24' : '1px solid transparent'
            }}
          >
            📹 24x7 CCTV
          </button>
        </div>

        {/* Sorting Dropdown */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '13px', color: '#9ca3af', fontWeight: 600 }}>Sort By:</span>
          <select
            value={sortBy}
            onChange={e => setSortBy(e.target.value)}
            style={{
              padding: '8px 14px', background: '#1f2937', border: '1px solid rgba(255,255,255,0.12)',
              borderRadius: '10px', color: '#ffffff', fontSize: '13px', fontWeight: 600, cursor: 'pointer'
            }}
          >
            <option value="price_low">Lowest Base Rate (₹ Low to High)</option>
            <option value="price_high">Highest Base Rate (₹ High to Low)</option>
            <option value="rating">Highest Rated ⭐</option>
            <option value="availability">Most Available Slots</option>
          </select>
        </div>
      </div>

      {/* Parking Cards List */}
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <h2 style={{ fontSize: '20px', fontWeight: 800, color: '#f9fafb' }}>
            Available Facilities ({parkings.length})
          </h2>
          <span style={{ fontSize: '13px', color: '#9ca3af' }}>
            Pricing shown for: <strong style={{ color: '#f59e0b' }}>{vehicleType} Vehicle</strong>
          </span>
        </div>

        {loading ? (
          <div style={{ textAlignment: 'center', padding: '60px 0', color: '#9ca3af' }}>
            Loading parking facilities...
          </div>
        ) : error ? (
          <div style={{ padding: '20px', background: 'rgba(239,68,68,0.1)', color: '#f87171', borderRadius: '16px' }}>
            ⚠️ {error}
          </div>
        ) : parkings.length === 0 ? (
          <div style={{ padding: '60px 20px', textAlign: 'center', background: '#111827', borderRadius: '16px', color: '#9ca3af' }}>
            No parking facilities match your search & filter criteria.
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '20px' }}>
            {parkings.map(parking => (
              <div
                key={parking._id}
                style={{
                  background: selectedFacilityId === parking._id ? 'rgba(99,102,241,0.12)' : '#111827',
                  border: selectedFacilityId === parking._id ? '2px solid #6366f1' : '1px solid rgba(255,255,255,0.08)',
                  borderRadius: '16px', padding: '20px', display: 'flex', flexDirection: 'column', gap: '14px',
                  boxShadow: '0 10px 25px rgba(0,0,0,0.3)', transition: 'transform 0.2s ease'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <span style={{ fontSize: '11px', fontWeight: 800, background: '#1e1b4b', color: '#818cf8', padding: '3px 8px', borderRadius: '6px', textTransform: 'uppercase', letterSpacing: 0.5 }}>
                      {parking.state} • {parking.code}
                    </span>
                    <h3 style={{ fontSize: '18px', fontWeight: 800, color: '#ffffff', margin: '6px 0 2px 0' }}>
                      {parking.name}
                    </h3>
                    <p style={{ fontSize: '13px', color: '#9ca3af' }}>
                      📍 {parking.address}, {parking.city}
                    </p>
                  </div>

                  <span style={{ fontSize: '13px', fontWeight: 700, color: '#fbbf24', background: 'rgba(245,158,11,0.15)', padding: '4px 8px', borderRadius: '8px' }}>
                    ⭐ {parking.rating}
                  </span>
                </div>

                <p style={{ fontSize: '13px', color: '#6b7280', lineHeight: 1.4 }}>
                  {parking.description}
                </p>

                {/* Slots & Pricing Row */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(255,255,255,0.04)', padding: '10px 14px', borderRadius: '12px' }}>
                  <div>
                    <span style={{ fontSize: '11px', color: '#9ca3af', display: 'block' }}>Base Rate</span>
                    <span style={{ fontSize: '16px', fontWeight: 800, color: '#38bdf8' }}>
                      {formatINR(parking.baseHourlyRate)}<span style={{ fontSize: '12px', fontWeight: 400 }}>/hr</span>
                    </span>
                  </div>

                  <div style={{ textAlign: 'right' }}>
                    <span style={{ fontSize: '11px', color: '#9ca3af', display: 'block' }}>Availability</span>
                    <span style={{ fontSize: '14px', fontWeight: 800, color: parking.availableSlots > 0 ? '#34d399' : '#f87171' }}>
                      {parking.availableSlots} / {parking.totalSlots} Slots Free
                    </span>
                  </div>
                </div>

                {/* Action button */}
                <button
                  onClick={() => {
                    setSelectedParking(parking);
                    navigate(`/parking/${parking._id}`);
                  }}
                  style={{
                    width: '100%', padding: '12px', background: 'linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)',
                    color: '#ffffff', border: 'none', borderRadius: '12px', fontSize: '14px', fontWeight: 700, cursor: 'pointer'
                  }}
                >
                  View Details & Reserve Slot →
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
}
