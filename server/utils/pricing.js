export const VEHICLE_FACTORS = {
  '2W': 0.5,
  '3W': 0.75,
  '4W': 1.0,
  '6W': 1.8,
  '8W': 2.2,
  '10W': 2.8,
  '12W': 3.5,
};

export const VEHICLE_LABELS = {
  '2W': '2 Wheeler (Motorcycle / Scooter)',
  '3W': '3 Wheeler (Auto Rickshaw / Cargo)',
  '4W': '4 Wheeler (Car / SUV / Van)',
  '6W': '6 Wheeler (Light Commercial Truck)',
  '8W': '8 Wheeler (Medium Truck / Bus)',
  '10W': '10 Wheeler (Heavy Hauler)',
  '12W': '12 Wheeler (Multi-Axle Trailer)',
};

/**
 * Calculates complete breakdown of parking fee in INR
 */
export const calculateParkingPrice = ({
  baseHourlyRate = 40,
  vehicleType = '4W',
  durationHours = 1,
  serviceFee = 15,
  taxPercentage = 18,
  discountAmount = 0
}) => {
  const factor = VEHICLE_FACTORS[vehicleType] || 1.0;
  const hourlyRate = baseHourlyRate * factor;
  const baseAmount = Math.round(hourlyRate * Math.max(1, durationHours));
  const subtotal = baseAmount + serviceFee;
  const taxAmount = Math.round(subtotal * (taxPercentage / 100));
  const totalAmount = Math.max(0, subtotal + taxAmount - discountAmount);

  return {
    vehicleType,
    factor,
    baseHourlyRate,
    hourlyRate,
    durationHours,
    baseAmount,
    serviceFee,
    taxPercentage,
    taxAmount,
    discountAmount,
    totalAmount
  };
};

export const formatINR = (amount) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(amount || 0);
};
