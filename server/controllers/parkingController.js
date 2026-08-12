import Parking from '../models/Parking.js';
import User from '../models/User.js';

const normalizeParking = (doc) => {
  const p = doc.toObject ? doc.toObject() : doc;

  const lat = p.latitude || p.location?.coordinates?.[1] || 13.0475;
  const lng = p.longitude || p.location?.coordinates?.[0] || 80.2824;

  const isEV = Array.isArray(p.amenities) ? p.amenities.some(a => /EV/i.test(a)) : !!p.amenities?.isEV;
  const isCovered = Array.isArray(p.amenities) ? p.amenities.some(a => /Covered/i.test(a)) : !!p.amenities?.isCovered;
  const hasCCTV = Array.isArray(p.amenities) ? p.amenities.some(a => /CCTV/i.test(a)) : !!p.amenities?.hasCCTV;

  // Fallback floors if missing
  const floors = (p.floors && p.floors.length > 0) ? p.floors : [
    {
      floorNumber: 0,
      floorName: 'Ground Floor (G)',
      totalSlots: 10,
      slots: Array.from({ length: 10 }, (_, i) => ({
        slotNumber: `G-${(i + 1).toString().padStart(2, '0')}`,
        slotType: i < 3 ? 'EV' : i < 6 ? '2W' : '4W',
        status: i === 2 ? 'reserved' : i === 5 ? 'occupied' : 'available'
      }))
    },
    {
      floorNumber: 1,
      floorName: 'Level 1 (L1)',
      totalSlots: 10,
      slots: Array.from({ length: 10 }, (_, i) => ({
        slotNumber: `L1-${(i + 1).toString().padStart(2, '0')}`,
        slotType: i < 2 ? 'Heavy' : '4W',
        status: 'available'
      }))
    }
  ];

  return {
    ...p,
    location: {
      type: 'Point',
      coordinates: [lng, lat]
    },
    amenities: {
      isEV,
      isCovered,
      hasCCTV,
      is24x7: true,
      isValet: false
    },
    floors
  };
};

export const getParkings = async (req, res) => {
  const { search, state, city, vehicleType, sortBy, isEV, isCovered, hasCCTV, minRating } = req.query;

  let query = {};

  if (state) query.state = state;
  if (city) query.city = new RegExp(city, 'i');
  if (search) {
    query.$or = [
      { name: new RegExp(search, 'i') },
      { address: new RegExp(search, 'i') },
      { city: new RegExp(search, 'i') },
      { code: new RegExp(search, 'i') }
    ];
  }

  if (minRating) query.rating = { $gte: parseFloat(minRating) };

  let rawParkings = await Parking.find(query);
  let parkings = rawParkings.map(normalizeParking);

  // Amenity filters
  if (isEV === 'true') parkings = parkings.filter(p => p.amenities.isEV);
  if (isCovered === 'true') parkings = parkings.filter(p => p.amenities.isCovered);
  if (hasCCTV === 'true') parkings = parkings.filter(p => p.amenities.hasCCTV);

  // Sorting
  if (sortBy === 'price_low') {
    parkings.sort((a, b) => a.baseHourlyRate - b.baseHourlyRate);
  } else if (sortBy === 'price_high') {
    parkings.sort((a, b) => b.baseHourlyRate - a.baseHourlyRate);
  } else if (sortBy === 'rating') {
    parkings.sort((a, b) => b.rating - a.rating);
  } else if (sortBy === 'availability') {
    parkings.sort((a, b) => b.availableSlots - a.availableSlots);
  }

  res.json({
    status: 'success',
    count: parkings.length,
    parkings
  });
};

export const getParkingById = async (req, res) => {
  const raw = await Parking.findById(req.params.id);
  if (!raw) {
    return res.status(404).json({ status: 'error', message: 'Parking facility not found' });
  }
  res.json({ status: 'success', parking: normalizeParking(raw) });
};

export const toggleFavorite = async (req, res) => {
  const parkingId = req.params.id;
  const user = await User.findById(req.user._id);

  const index = user.favorites.indexOf(parkingId);
  if (index > -1) {
    user.favorites.splice(index, 1);
  } else {
    user.favorites.push(parkingId);
  }
  await user.save();
  res.json({ status: 'success', favorites: user.favorites });
};
