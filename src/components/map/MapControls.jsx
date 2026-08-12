import { useMap } from 'react-leaflet';
import { useParking } from '../../context/ParkingContext.jsx';

export default function MapControls() {
  const map = useMap();
  const { requestGPSLocation, gpsLoading, selectedState, setSelectedState } = useParking();

  const handleLocateMe = () => {
    requestGPSLocation();
  };

  return (
    <div style={{
      position: 'absolute',
      top: '16px',
      right: '16px',
      zIndex: 1000,
      display: 'flex',
      flexDirection: 'column',
      gap: '8px'
    }}>
      {/* GPS Locate Button */}
      <button
        onClick={handleLocateMe}
        disabled={gpsLoading}
        title="Find My Location (GPS)"
        style={{
          background: 'rgba(15, 23, 42, 0.85)',
          backdropFilter: 'blur(8px)',
          border: '1px solid rgba(255, 255, 255, 0.15)',
          color: '#ffffff',
          width: '40px',
          height: '40px',
          borderRadius: '10px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
          fontSize: '18px'
        }}
      >
        {gpsLoading ? '⏳' : '🎯'}
      </button>

      {/* State Switcher Controls */}
      <div style={{
        background: 'rgba(15, 23, 42, 0.85)',
        backdropFilter: 'blur(8px)',
        border: '1px solid rgba(255, 255, 255, 0.15)',
        borderRadius: '10px',
        padding: '4px',
        display: 'flex',
        flexDirection: 'column',
        gap: '4px',
        boxShadow: '0 4px 12px rgba(0,0,0,0.3)'
      }}>
        <button
          onClick={() => setSelectedState('')}
          style={{
            padding: '4px 8px',
            fontSize: '11px',
            fontWeight: 700,
            borderRadius: '6px',
            border: 'none',
            background: !selectedState ? '#6366f1' : 'transparent',
            color: '#ffffff',
            cursor: 'pointer'
          }}
        >
          All States
        </button>
        <button
          onClick={() => setSelectedState('Tamil Nadu')}
          style={{
            padding: '4px 8px',
            fontSize: '11px',
            fontWeight: 700,
            borderRadius: '6px',
            border: 'none',
            background: selectedState === 'Tamil Nadu' ? '#6366f1' : 'transparent',
            color: '#ffffff',
            cursor: 'pointer'
          }}
        >
          Tamil Nadu
        </button>
        <button
          onClick={() => setSelectedState('Kerala')}
          style={{
            padding: '4px 8px',
            fontSize: '11px',
            fontWeight: 700,
            borderRadius: '6px',
            border: 'none',
            background: selectedState === 'Kerala' ? '#6366f1' : 'transparent',
            color: '#ffffff',
            cursor: 'pointer'
          }}
        >
          Kerala
        </button>
      </div>

      {/* Zoom In / Out */}
      <div style={{
        background: 'rgba(15, 23, 42, 0.85)',
        backdropFilter: 'blur(8px)',
        border: '1px solid rgba(255, 255, 255, 0.15)',
        borderRadius: '10px',
        display: 'flex',
        flexDirection: 'column',
        boxShadow: '0 4px 12px rgba(0,0,0,0.3)'
      }}>
        <button
          onClick={() => map.zoomIn()}
          style={{
            width: '40px', height: '36px', border: 'none', background: 'transparent', color: '#ffffff', fontSize: '18px', fontWeight: 'bold', cursor: 'pointer', borderBottom: '1px solid rgba(255,255,255,0.1)'
          }}
        >
          +
        </button>
        <button
          onClick={() => map.zoomOut()}
          style={{
            width: '40px', height: '36px', border: 'none', background: 'transparent', color: '#ffffff', fontSize: '18px', fontWeight: 'bold', cursor: 'pointer'
          }}
        >
          −
        </button>
      </div>
    </div>
  );
}
