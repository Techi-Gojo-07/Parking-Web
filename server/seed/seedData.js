import User from '../models/User.js';
import Parking from '../models/Parking.js';
import AdminSettings from '../models/AdminSettings.js';

export const seedDatabase = async () => {
  try {
    const existingCount = await Parking.countDocuments();
    if (existingCount > 0) {
      console.log(`ℹ️  Database already contains ${existingCount} parking facilities. Skipping auto-seed.`);
      return;
    }

    console.log('🌱  Seeding Parking Hub database with Tamil Nadu & Kerala locations...');

    // 1. Seed Admin & Demo Users
    let adminUser = await User.findOne({ email: 'admin@parkinghub.com' });
    if (!adminUser) {
      adminUser = await User.create({
        name: 'System Admin',
        email: 'admin@parkinghub.com',
        password: 'ParkingHub@2026!',
        role: 'admin',
        phone: '+919876543210',
        vehicles: [
          { plateNumber: 'TN01AB1234', vehicleType: '4W', model: 'Tata Nexon EV', nickname: 'Admin SUV', isDefault: true }
        ]
      });
      console.log('👤 Admin user created: admin@parkinghub.com / ParkingHub@2026!');
    }

    let demoUser = await User.findOne({ email: 'user@parkinghub.com' });
    if (!demoUser) {
      demoUser = await User.create({
        name: 'Alex Rover',
        email: 'user@parkinghub.com',
        password: 'Password123!',
        role: 'user',
        phone: '+919876543211',
        vehicles: [
          { plateNumber: 'TN09CD5678', vehicleType: '4W', model: 'Hyundai Creta', nickname: 'Family Car', isDefault: true },
          { plateNumber: 'KL07EF9012', vehicleType: '2W', model: 'Royal Enfield Classic', nickname: 'Bike', isDefault: false }
        ]
      });
      console.log('👤 Demo user created: user@parkinghub.com / Password123!');
    }

    // 2. Admin Global Settings
    await AdminSettings.findOneAndUpdate(
      { key: 'global_config' },
      {
        bookingGracePeriodMinutes: 15,
        serviceFeeINR: 15,
        taxPercentage: 18,
        demoMode: true
      },
      { upsert: true, new: true }
    );

    // 3. Helper to create floor structure for 3D indoor navigation
    const buildFloors = (prefix) => [
      {
        floorNumber: 0,
        floorName: 'Ground Floor (G)',
        totalSlots: 10,
        slots: Array.from({ length: 10 }, (_, i) => ({
          slotNumber: `${prefix}-G${(i + 1).toString().padStart(2, '0')}`,
          slotType: i < 3 ? 'EV' : i < 6 ? '2W' : '4W',
          status: i === 2 ? 'reserved' : i === 5 ? 'occupied' : 'available'
        }))
      },
      {
        floorNumber: 1,
        floorName: 'Level 1 (L1)',
        totalSlots: 10,
        slots: Array.from({ length: 10 }, (_, i) => ({
          slotNumber: `${prefix}-L1-${(i + 1).toString().padStart(2, '0')}`,
          slotType: i < 2 ? 'Heavy' : i < 6 ? '4W' : '2W',
          status: i === 1 ? 'occupied' : 'available'
        }))
      },
      {
        floorNumber: 2,
        floorName: 'Level 2 (L2 - Premium)',
        totalSlots: 10,
        slots: Array.from({ length: 10 }, (_, i) => ({
          slotNumber: `${prefix}-L2-${(i + 1).toString().padStart(2, '0')}`,
          slotType: '4W',
          status: 'available'
        }))
      }
    ];

    // 4. Demo Parking Facilities (Tamil Nadu & Kerala)
    const demoParkings = [
      // ── TAMIL NADU ──
      {
        name: 'Marina Beach Smart Hub',
        code: 'TN-MA-01',
        description: 'Multi-level smart automated garage with solar EV fast chargers near Marina Promenade.',
        address: 'Kamarajar Salai, Triplicane',
        city: 'Chennai',
        state: 'Tamil Nadu',
        zipCode: '600005',
        location: { type: 'Point', coordinates: [80.2824, 13.0475] },
        baseHourlyRate: 50,
        rating: 4.9,
        totalReviews: 240,
        totalSlots: 30,
        availableSlots: 27,
        amenities: { isEV: true, isCovered: true, hasCCTV: true, is24x7: true, isValet: true },
        floors: buildFloors('MAR'),
        isDemoData: true
      },
      {
        name: 'Coimbatore Cross Cut Hub',
        code: 'TN-CBE-01',
        description: 'Prime shopping district parking with heavy vehicle bays and automated surveillance.',
        address: 'Cross Cut Road, Gandhipuram',
        city: 'Coimbatore',
        state: 'Tamil Nadu',
        zipCode: '641012',
        location: { type: 'Point', coordinates: [76.9558, 11.0168] },
        baseHourlyRate: 40,
        rating: 4.7,
        totalReviews: 180,
        totalSlots: 30,
        availableSlots: 26,
        amenities: { isEV: true, isCovered: true, hasCCTV: true, is24x7: true, isValet: false },
        floors: buildFloors('CBE'),
        isDemoData: true
      },
      {
        name: 'Madurai Heritage Plaza',
        code: 'TN-MDU-01',
        description: 'Secure covered multi-story parking located 300m from Meenakshi Amman Temple.',
        address: 'Town Hall Road, Madurai Main',
        city: 'Madurai',
        state: 'Tamil Nadu',
        zipCode: '625001',
        location: { type: 'Point', coordinates: [78.1198, 9.9195] },
        baseHourlyRate: 35,
        rating: 4.8,
        totalReviews: 310,
        totalSlots: 30,
        availableSlots: 28,
        amenities: { isEV: false, isCovered: true, hasCCTV: true, is24x7: true, isValet: true },
        floors: buildFloors('MDU'),
        isDemoData: true
      },
      {
        name: 'Salem Junction Smart Garage',
        code: 'TN-SLM-01',
        description: 'Intercity bus & rail commuter multi-story parking facility with long-stay discounts.',
        address: 'Junction Main Road, Suramangalam',
        city: 'Salem',
        state: 'Tamil Nadu',
        zipCode: '636005',
        location: { type: 'Point', coordinates: [78.1460, 11.6643] },
        baseHourlyRate: 30,
        rating: 4.5,
        totalReviews: 95,
        totalSlots: 30,
        availableSlots: 29,
        amenities: { isEV: true, isCovered: true, hasCCTV: true, is24x7: true, isValet: false },
        floors: buildFloors('SLM'),
        isDemoData: true
      },

      // ── KERALA ──
      {
        name: 'Kochi MG Road Metro Hub',
        code: 'KL-COK-01',
        description: 'Ultra-modern 3D indoor navigated facility attached to Kochi Metro Station with fast EV ports.',
        address: 'MG Road, Shenoys',
        city: 'Kochi',
        state: 'Kerala',
        zipCode: '682035',
        location: { type: 'Point', coordinates: [76.2816, 9.9723] },
        baseHourlyRate: 45,
        rating: 4.9,
        totalReviews: 420,
        totalSlots: 30,
        availableSlots: 25,
        amenities: { isEV: true, isCovered: true, hasCCTV: true, is24x7: true, isValet: true },
        floors: buildFloors('COK'),
        isDemoData: true
      },
      {
        name: 'Trivandrum Central Mall Plaza',
        code: 'KL-TVM-01',
        description: 'Spacious automated garage with wide bays suitable for 6W & 8W transport vehicles.',
        address: 'MG Road, Overbridge',
        city: 'Thiruvananthapuram',
        state: 'Kerala',
        zipCode: '695001',
        location: { type: 'Point', coordinates: [76.9514, 8.5241] },
        baseHourlyRate: 40,
        rating: 4.6,
        totalReviews: 155,
        totalSlots: 30,
        availableSlots: 28,
        amenities: { isEV: true, isCovered: true, hasCCTV: true, is24x7: true, isValet: false },
        floors: buildFloors('TVM'),
        isDemoData: true
      },
      {
        name: 'Calicut Beachside Bay',
        code: 'KL-CCJ-01',
        description: 'Scenic ocean-view parking complex with automated ticketless barrier gates.',
        address: 'Beach Road, Kuttichira',
        city: 'Kozhikode',
        state: 'Kerala',
        zipCode: '673032',
        location: { type: 'Point', coordinates: [75.7706, 11.2588] },
        baseHourlyRate: 35,
        rating: 4.8,
        totalReviews: 210,
        totalSlots: 30,
        availableSlots: 27,
        amenities: { isEV: false, isCovered: true, hasCCTV: true, is24x7: false, isValet: true },
        floors: buildFloors('CCJ'),
        isDemoData: true
      },
      {
        name: 'Munnar Tourist Haven Parking',
        code: 'KL-MNR-01',
        description: 'Hill-station eco parking hub for tourist cars, buses, and 2-wheelers.',
        address: 'Old Munnar Road',
        city: 'Munnar',
        state: 'Kerala',
        zipCode: '685612',
        location: { type: 'Point', coordinates: [77.0597, 10.0889] },
        baseHourlyRate: 40,
        rating: 4.7,
        totalReviews: 130,
        totalSlots: 30,
        availableSlots: 29,
        amenities: { isEV: true, isCovered: false, hasCCTV: true, is24x7: true, isValet: false },
        floors: buildFloors('MNR'),
        isDemoData: true
      }
    ];

    await Parking.insertMany(demoParkings);
    console.log(`✅ Successfully seeded ${demoParkings.length} demo parking facilities in Tamil Nadu & Kerala!`);
  } catch (err) {
    console.error('❌ Error seeding database:', err.message);
  }
};
