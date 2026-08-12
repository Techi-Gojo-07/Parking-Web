import { useState, useRef, useEffect, Suspense } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Text, Html } from '@react-three/drei';
import * as THREE from 'three';

// ── 3D Scene Components ───────────────────────────────────────────────────────

function SceneLighting() {
  return (
    <>
      <ambientLight intensity={0.7} />
      <directionalLight position={[10, 20, 15]} intensity={1.2} castShadow />
      <pointLight position={[-10, 10, -10]} intensity={0.5} />
    </>
  );
}

// Single 3D Slot Mesh
function ParkingSlot3D({ position, slotNumber, slotType, status, isSelected, onClick }) {
  const isOccupied = status === 'occupied';
  const isReserved = status === 'reserved';
  
  const color = isSelected ? '#6366f1' : isOccupied ? '#ef4444' : isReserved ? '#f59e0b' : '#10b981';

  return (
    <group position={position} onClick={onClick}>
      {/* Slot Floor Plate */}
      <mesh receiveShadow position={[0, 0.05, 0]}>
        <boxGeometry args={[2.8, 0.1, 5.2]} />
        <meshStandardMaterial color={color} opacity={0.85} transparent />
      </mesh>

      {/* Border Lines */}
      <mesh position={[0, 0.11, 0]}>
        <boxGeometry args={[2.9, 0.02, 5.3]} />
        <meshBasicMaterial color="#ffffff" wireframe />
      </mesh>

      {/* Accessible Text & Icon Badge */}
      <Text
        position={[0, 0.2, -2]}
        rotation={[-Math.PI / 2, 0, 0]}
        fontSize={0.6}
        color="#ffffff"
        anchorX="center"
        anchorY="middle"
      >
        {slotNumber}
      </Text>

      <Text
        position={[0, 0.2, 2]}
        rotation={[-Math.PI / 2, 0, 0]}
        fontSize={0.4}
        color="#f8fafc"
        anchorX="center"
        anchorY="middle"
      >
        {isSelected ? 'SELECTED' : status.toUpperCase()} ({slotType})
      </Text>

      {/* Render Car model if occupied */}
      {isOccupied && (
        <mesh position={[0, 0.8, 0]}>
          <boxGeometry args={[2, 1.2, 4]} />
          <meshStandardMaterial color="#475569" />
        </mesh>
      )}
    </group>
  );
}

// Animated 3D Car following route to selected slot
function Car3D({ targetSlotPos }) {
  const carRef = useRef();
  const [currentPos, setCurrentPos] = useState([0, 0.7, 12]); // Entrance gate position

  useFrame((_, delta) => {
    if (!carRef.current || !targetSlotPos) return;

    const target = new THREE.Vector3(targetSlotPos[0], 0.7, targetSlotPos[2]);
    carRef.current.position.lerp(target, delta * 2.5);
  });

  return (
    <group ref={carRef} position={currentPos}>
      {/* Car Body */}
      <mesh castShadow position={[0, 0.5, 0]}>
        <boxGeometry args={[1.8, 0.8, 3.6]} />
        <meshStandardMaterial color="#6366f1" roughness={0.3} metalness={0.8} />
      </mesh>
      {/* Cabin */}
      <mesh position={[0, 1.1, -0.2]}>
        <boxGeometry args={[1.4, 0.6, 2]} />
        <meshStandardMaterial color="#0284c7" transparent opacity={0.8} />
      </mesh>
      {/* Headlights */}
      <mesh position={[-0.6, 0.5, -1.85]}>
        <boxGeometry args={[0.3, 0.2, 0.1]} />
        <meshBasicMaterial color="#fef08a" />
      </mesh>
      <mesh position={[0.6, 0.5, -1.85]}>
        <boxGeometry args={[0.3, 0.2, 0.1]} />
        <meshBasicMaterial color="#fef08a" />
      </mesh>
    </group>
  );
}

// 3D Navigation Path Line
function NavigationPath3D({ targetSlotPos }) {
  if (!targetSlotPos) return null;

  const points = [
    new THREE.Vector3(0, 0.2, 12),    // Entrance
    new THREE.Vector3(0, 0.2, targetSlotPos[2]), // Lane turn
    new THREE.Vector3(targetSlotPos[0], 0.2, targetSlotPos[2]) // Destination slot
  ];

  const lineGeometry = new THREE.BufferGeometry().setFromPoints(points);

  return (
    <line geometry={lineGeometry}>
      <lineBasicMaterial color="#38bdf8" linewidth={4} />
    </line>
  );
}

// Main 3D Garage Canvas Component
export default function ParkingGarage3D({
  selectedSlotNumber,
  onSelectSlot,
  floorName = 'Ground Floor (G)',
  slots = []
}) {
  const [webGLError, setWebGLError] = useState(false);
  const controlsRef = useRef();

  // Map slots to 3D grid coordinates
  const slotGrid = slots.map((s, idx) => {
    const isRow2 = idx >= 5;
    const col = idx % 5;
    const x = (col - 2) * 3.6;
    const z = isRow2 ? -5 : 5;
    return { ...s, pos: [x, 0.1, z] };
  });

  const selectedSlot = slotGrid.find(s => s.slotNumber === selectedSlotNumber);

  const resetCamera = () => {
    if (controlsRef.current) {
      controlsRef.current.reset();
    }
  };

  if (webGLError) {
    return (
      <div style={{ padding: '24px', background: '#1e293b', borderRadius: '16px', color: '#f8fafc', textAlign: 'center' }}>
        ⚠️ WebGL not supported on this browser/device. Displaying 2D floor fallback.
      </div>
    );
  }

  return (
    <div style={{ position: 'relative', width: '100%', height: '480px', borderRadius: '16px', overflow: 'hidden', background: 'radial-gradient(circle at center, #1e1b4b 0%, #0f172a 100%)' }}>
      
      {/* 3D View Header Controls */}
      <div style={{
        position: 'absolute', top: '16px', left: '16px', right: '16px', zIndex: 10,
        display: 'flex', justifyContent: 'space-between', alignItems: 'center'
      }}>
        <div style={{ background: 'rgba(15,23,42,0.85)', backdropFilter: 'blur(8px)', padding: '6px 14px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.1)' }}>
          <span style={{ fontSize: '12px', color: '#94a3b8', display: 'block' }}>3D Indoor Navigation</span>
          <span style={{ fontSize: '15px', fontWeight: 800, color: '#f8fafc' }}>{floorName}</span>
        </div>

        <button
          onClick={resetCamera}
          style={{
            background: 'rgba(99,102,241,0.2)', border: '1px solid rgba(99,102,241,0.4)',
            color: '#818cf8', padding: '8px 14px', borderRadius: '10px', fontWeight: 600, cursor: 'pointer', fontSize: '13px'
          }}
        >
          📷 Reset Camera
        </button>
      </div>

      <Canvas
        camera={{ position: [0, 18, 22], fov: 45 }}
        onCreated={({ gl }) => {
          if (!gl) setWebGLError(true);
        }}
      >
        <Suspense fallback={null}>
          <SceneLighting />

          {/* Garage Main Floor Plate */}
          <mesh receiveShadow position={[0, 0, 0]}>
            <boxGeometry args={[24, 0.1, 24]} />
            <meshStandardMaterial color="#1e293b" roughness={0.8} />
          </mesh>

          {/* Entrance Driveway Road */}
          <mesh position={[0, 0.02, 12]}>
            <planeGeometry args={[6, 8]} />
            <meshStandardMaterial color="#0f172a" />
          </mesh>
          <Text position={[0, 0.1, 14]} rotation={[-Math.PI/2, 0, 0]} fontSize={0.8} color="#38bdf8">
            ENTRANCE GATE ↓
          </Text>

          {/* Slots Grid */}
          {slotGrid.map(s => (
            <ParkingSlot3D
              key={s.slotNumber}
              position={s.pos}
              slotNumber={s.slotNumber}
              slotType={s.slotType}
              status={s.status}
              isSelected={s.slotNumber === selectedSlotNumber}
              onClick={() => onSelectSlot && onSelectSlot(s.slotNumber)}
            />
          ))}

          {/* Animated 3D Vehicle */}
          {selectedSlot && <Car3D targetSlotPos={selectedSlot.pos} />}

          {/* Navigation Line */}
          {selectedSlot && <NavigationPath3D targetSlotPos={selectedSlot.pos} />}

          <OrbitControls ref={controlsRef} maxPolarAngle={Math.PI / 2.1} minDistance={10} maxDistance={40} />
        </Suspense>
      </Canvas>

      {/* Slot Status Legend Footer */}
      <div style={{
        position: 'absolute', bottom: '16px', left: '16px', right: '16px', zIndex: 10,
        background: 'rgba(15,23,42,0.85)', backdropFilter: 'blur(8px)', padding: '10px 16px', borderRadius: '12px',
        border: '1px solid rgba(255,255,255,0.1)', display: 'flex', justifyContent: 'space-around', alignItems: 'center', fontSize: '12px', fontWeight: 600
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#34d399' }}>
          <span style={{ width: '12px', height: '12px', borderRadius: '3px', background: '#10b981', display: 'inline-block' }} /> Available
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#fbbf24' }}>
          <span style={{ width: '12px', height: '12px', borderRadius: '3px', background: '#f59e0b', display: 'inline-block' }} /> Reserved (Lock)
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f87171' }}>
          <span style={{ width: '12px', height: '12px', borderRadius: '3px', background: '#ef4444', display: 'inline-block' }} /> Occupied
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#818cf8' }}>
          <span style={{ width: '12px', height: '12px', borderRadius: '3px', background: '#6366f1', display: 'inline-block' }} /> Your Selection
        </div>
      </div>
    </div>
  );
}
