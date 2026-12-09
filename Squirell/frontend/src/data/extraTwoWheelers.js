export const CLOUDINARY_IMAGE_OVERRIDES = {
  'honda-activa-6g': 'https://res.cloudinary.com/rtgqlxoa/image/upload/v1796715044/honda-activa-6g-standard1782118367235.webp',
  'tvs-jupiter-110': 'https://res.cloudinary.com/rtgqlxoa/image/upload/v1796715153/tvs-jupiter-drum-obd-2b1781094785153.webp',
  'suzuki-access-125': 'https://res.cloudinary.com/rtgqlxoa/image/upload/v1796733952/suzuki-access-125-standard1782208080044.webp',
  'tvs-ntorq-125': 'https://res.cloudinary.com/rtgqlxoa/image/upload/v1796734023/--disc1782726020880.webp',
  'bmw-i4': 'https://res.cloudinary.com/rtgqlxoa/image/upload/v1796790035/i4-exterior-right-front-three-quarter-2.webp',
  'bmw-i5': 'https://res.cloudinary.com/rtgqlxoa/image/upload/v1796791011/i5-exterior-right-front-three-quarter-6.webp',
  'bmw-i7': 'https://res.cloudinary.com/rtgqlxoa/image/upload/v1796791576/i7-facelift-exterior-right-front-three-quarter-13.webp',
  'mercedes-benz-eqs': 'https://res.cloudinary.com/rtgqlxoa/image/upload/v1796791778/eqs-exterior-right-front-three-quarter-31.webp',
  'volvo-ex90': 'https://res.cloudinary.com/rtgqlxoa/image/upload/v1796791891/ex90-exterior-right-front-three-quarter-36.webp'
};

export function resolveVehicleImage(vehicle) {
  if (!vehicle) return '';
  const idKey = String(vehicle.id || '').toLowerCase();
  const fullName = `${vehicle.brand || ''} ${vehicle.title || ''}`.toLowerCase();

  if (CLOUDINARY_IMAGE_OVERRIDES[idKey]) return CLOUDINARY_IMAGE_OVERRIDES[idKey];
  if (fullName.includes('activa')) return CLOUDINARY_IMAGE_OVERRIDES['honda-activa-6g'];
  if (fullName.includes('jupiter')) return CLOUDINARY_IMAGE_OVERRIDES['tvs-jupiter-110'];
  if (fullName.includes('access')) return CLOUDINARY_IMAGE_OVERRIDES['suzuki-access-125'];
  if (fullName.includes('ntorq')) return CLOUDINARY_IMAGE_OVERRIDES['tvs-ntorq-125'];
  if (fullName.includes('i4')) return CLOUDINARY_IMAGE_OVERRIDES['bmw-i4'];
  if (fullName.includes('i5')) return CLOUDINARY_IMAGE_OVERRIDES['bmw-i5'];
  if (fullName.includes('i7')) return CLOUDINARY_IMAGE_OVERRIDES['bmw-i7'];
  if (fullName.includes('eqs')) return CLOUDINARY_IMAGE_OVERRIDES['mercedes-benz-eqs'];
  if (fullName.includes('ex90')) return CLOUDINARY_IMAGE_OVERRIDES['volvo-ex90'];

  return vehicle.image_url || vehicle.image || '';
}

export const EXTRA_TWO_WHEELERS = [
  {
    id: 'honda-activa-6g',
    brand: 'Honda',
    title: 'Activa 6G',
    condition: 'NEW',
    vehicle_type: '2W',
    fuel_type: 'PETROL',
    price: 77720,
    max_price: 91920,
    body_type: 'Scooter',
    sub_category: 'Family Scooter',
    mileage: '50 kmpl',
    engine: '109.51 cc PGM-FI',
    transmission: 'CVT Automatic',
    seating_capacity: '2 Seater',
    city: 'Bhopal',
    state: 'Madhya Pradesh',
    image_url: 'https://res.cloudinary.com/rtgqlxoa/image/upload/v1796715044/honda-activa-6g-standard1782118367235.webp',
    variants: [
      { name: 'Standard (Base Model)', price: '₹77,720', features: 'Analog Meter, Sheet Metal Wheels, Kick & Self Start' },
      { name: 'Deluxe (Mid Model)', price: '₹81,250', features: 'LED DC Headlamp, Premium Chrome Garnish, Combi-Brake System' },
      { name: 'H-Smart (Top Model)', price: '₹91,920', features: 'Smart Key, Keyless Ignition, Alloy Wheels, Anti-Theft System' }
    ],
    colors: [
      { name: 'Decent Blue Metallic', hex: '#1E3A8A' },
      { name: 'Pearl Siren Blue', hex: '#0284C7' },
      { name: 'Matte Axis Grey Metallic', hex: '#4B5563' },
      { name: 'Rebel Red Metallic', hex: '#DC2626' },
      { name: 'Pearl Precious White', hex: '#F8FAFC' }
    ]
  },
  {
    id: 'tvs-jupiter-110',
    brand: 'TVS',
    title: 'Jupiter 110',
    condition: 'NEW',
    vehicle_type: '2W',
    fuel_type: 'PETROL',
    price: 74500,
    max_price: 88900,
    body_type: 'Scooter',
    sub_category: 'Family Scooter',
    mileage: '53 kmpl',
    engine: '113.3 cc iGO Assist',
    transmission: 'CVT Automatic',
    seating_capacity: '2 Seater',
    city: 'Bhopal',
    state: 'Madhya Pradesh',
    image_url: 'https://res.cloudinary.com/rtgqlxoa/image/upload/v1796715153/tvs-jupiter-drum-obd-2b1781094785153.webp',
    variants: [
      { name: 'Drum (Base Trim)', price: '₹74,500', features: 'External Fuel Fill, Analogue Speedo, Metal Body Frame' },
      { name: 'Drum Alloy (Mid Trim)', price: '₹80,200', features: 'Alloy Wheels, Tubeless Tyres, All-in-One Lock' },
      { name: 'SmartXonnect Disc (Top Trim)', price: '₹88,900', features: 'Front Disc Brake, Bluetooth Navigation, iGO Assist' }
    ],
    colors: [
      { name: 'Meteor Red Gloss', hex: '#991B1B' },
      { name: 'Titanium Grey Matte', hex: '#374151' },
      { name: 'Pristine White', hex: '#F3F4F6' },
      { name: 'Dawn Blue Matte', hex: '#1D4ED8' }
    ]
  },
  {
    id: 'suzuki-access-125',
    brand: 'Suzuki',
    title: 'Access 125',
    condition: 'NEW',
    vehicle_type: '2W',
    fuel_type: 'PETROL',
    price: 81200,
    max_price: 92500,
    body_type: 'Scooter',
    sub_category: 'Executive Scooter',
    mileage: '48 kmpl',
    engine: '124 cc SEP Engine',
    transmission: 'CVT Automatic',
    seating_capacity: '2 Seater',
    city: 'Bhopal',
    state: 'Madhya Pradesh',
    image_url: 'https://res.cloudinary.com/rtgqlxoa/image/upload/v1796733952/suzuki-access-125-standard1782208080044.webp',
    variants: [
      { name: 'Standard Drum Cast', price: '₹81,200', features: 'Drum Brakes, Retro Headlamp, Front Pocket with Hook' },
      { name: 'Special Edition Disc', price: '₹87,600', features: 'Front Disc Brake, Chrome Mirrors, Leatherette Seat' },
      { name: 'Ride Connect Edition', price: '₹92,500', features: 'Bluetooth Digital Console, Turn-by-Turn Navigation' }
    ],
    colors: [
      { name: 'Solid Ice Green', hex: '#0D9488' },
      { name: 'Metallic Royal Bronze', hex: '#78350F' },
      { name: 'Pearl Mirage White', hex: '#F9FAFB' },
      { name: 'Matte Black', hex: '#111827' }
    ]
  },
  {
    id: 'tvs-ntorq-125',
    brand: 'TVS',
    title: 'Ntorq 125',
    condition: 'NEW',
    vehicle_type: '2W',
    fuel_type: 'PETROL',
    price: 87800,
    max_price: 106000,
    body_type: 'Scooter',
    sub_category: 'Sports Scooter',
    mileage: '42 kmpl',
    engine: '124.8 cc 3-Valve Race Tuned',
    transmission: 'CVT Automatic',
    seating_capacity: '2 Seater',
    city: 'Bhopal',
    state: 'Madhya Pradesh',
    image_url: 'https://res.cloudinary.com/rtgqlxoa/image/upload/v1796734023/--disc1782726020880.webp',
    variants: [
      { name: 'Drum Standard', price: '₹87,800', features: 'Street Stealth Styling, Digital Console, Gaming Cockpit' },
      { name: 'Race Edition', price: '₹96,400', features: 'Signature LED DRL, Checkered Flag Graphics, Hazard Lamp' },
      { name: 'XT Edition (Top Spec)', price: '₹1,06,000', features: 'TFT Twin Screen, Voice Assist, SmartXonnect Social Alerts' }
    ],
    colors: [
      { name: 'Race Edition Red', hex: '#DC2626' },
      { name: 'Race Edition Yellow', hex: '#EAB308' },
      { name: 'Combat Blue', hex: '#2563EB' },
      { name: 'Stealth Black', hex: '#18181B' }
    ]
  }
];