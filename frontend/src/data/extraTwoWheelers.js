export const CLOUDINARY_IMAGE_OVERRIDES = {
  // Petrol Scooters
  'honda-activa-6g': 'https://res.cloudinary.com/rtgqlxoa/image/upload/v1796715044/honda-activa-6g-standard1782118367235.webp',
  'tvs-jupiter-110': 'https://res.cloudinary.com/rtgqlxoa/image/upload/v1796715153/tvs-jupiter-drum-obd-2b1781094785153.webp',
  'suzuki-access-125': 'https://res.cloudinary.com/rtgqlxoa/image/upload/v1796733952/suzuki-access-125-standard1782208080044.webp',
  'tvs-ntorq-125': 'https://res.cloudinary.com/rtgqlxoa/image/upload/v1796734023/--disc1782726020880.webp',

  // Electric 2-Wheelers
  'ather-rizta': 'https://res.cloudinary.com/rtgqlxoa/image/upload/v1796896989/ather-select-model-deccan-grey-1712392628151',
  'tvs-iqube': 'https://res.cloudinary.com/rtgqlxoa/image/upload/v1796897048/--22-kwh1747293190144',
  'bajaj-chetak': 'https://res.cloudinary.com/rtgqlxoa/image/upload/v1796897108/bajaj-chetak-30011750149309517',
  'ather-450x': 'https://res.cloudinary.com/rtgqlxoa/image/upload/v1796897267/ather-450x-29-kwh-20251735974741344',
  'honda-activa-e': 'https://res.cloudinary.com/rtgqlxoa/image/upload/v1796897311/honda-activa-e-standard1732724252825',
  'river-indie': 'https://res.cloudinary.com/rtgqlxoa/image/upload/v1796897364/river-indie-standard1772089718469',
  'ola-roadster-x-plus': 'https://res.cloudinary.com/rtgqlxoa/image/upload/v1796897418/--25-kwh1723807297522',
  'revolt-rv400': 'https://res.cloudinary.com/rtgqlxoa/image/upload/v1796897462/revolt-select-model-pacific-blue-1706178230423',
  'ultraviolette-f77': 'https://res.cloudinary.com/rtgqlxoa/image/upload/v1796897502/ultraviolette-f77-mach-2-std-supersonic-silver1742896201550',
  'ola-s1-pro': '',

  // Luxury & Premium EVs
  'bmw-i4': 'https://res.cloudinary.com/rtgqlxoa/image/upload/v1796790035/i4-exterior-right-front-three-quarter-2.webp',
  'bmw-i5': 'https://res.cloudinary.com/rtgqlxoa/image/upload/v1796791011/i5-exterior-right-front-three-quarter-6.webp',
  'bmw-i7': 'https://res.cloudinary.com/rtgqlxoa/image/upload/v1796791576/i7-facelift-exterior-right-front-three-quarter-13.webp',
  'mercedes-benz-eqs': 'https://res.cloudinary.com/rtgqlxoa/image/upload/v1796791778/eqs-exterior-right-front-three-quarter-31.webp',
  'volvo-ex90': 'https://res.cloudinary.com/rtgqlxoa/image/upload/v1796791891/ex90-exterior-right-front-three-quarter-36.webp',
  'mg-cyberster': 'https://res.cloudinary.com/rtgqlxoa/image/upload/v1796830444/cyberster-exterior-right-front-three-quarter-10.webp',
  'mini-cooper-se': 'https://imgd.aeplcdn.com/664x374/n/cw/ec/230484/cooper-se-facelift-exterior-right-front-three-quarter-2.png?isig=0&q=80&q=80',
  'tesla-model-y': 'https://res.cloudinary.com/rtgqlxoa/image/upload/v1796830560/model-y-exterior-right-front-three-quarter-5.webp',
  'hyundai-ioniq-5': 'https://imgd.aeplcdn.com/664x374/n/cw/ec/201627/ioniq-5-exterior-right-front-three-quarter-2.jpeg?isig=0&q=80&q=80',
  'byd-seal': 'https://res.cloudinary.com/rtgqlxoa/image/upload/v1796830658/seal-exterior-right-front-three-quarter-10.webp',

  // Mid-Budget & Budget EVs
  'tata-sierra-ev': 'https://imgd.aeplcdn.com/664x374/n/cw/ec/139467/sierra-ev-exterior-right-front-three-quarter-341.png?isig=0&q=80&q=80',
  'kia-carens-ev': 'https://res.cloudinary.com/rtgqlxoa/image/upload/v1796830765/carens-clavis-ev-exterior-right-front-three-quarter-4.webp',
  'mahindra-xev-9e': 'https://res.cloudinary.com/rtgqlxoa/image/upload/v1796830842/xev-9e-sporteq-exterior-right-front-three-quarter-9.webp',
  'tata-harrier-ev': 'https://res.cloudinary.com/rtgqlxoa/image/upload/v1796830904/harrier-ev-exterior-right-front-three-quarter-58.webp',
  'hyundai-creta-ev': 'https://res.cloudinary.com/rtgqlxoa/image/upload/v1796831002/creta-electric-exterior-right-front-three-quarter-15.webp',
  'tata-curvv-ev': 'https://res.cloudinary.com/rtgqlxoa/image/upload/v1796831078/curvv-ev-exterior-right-front-three-quarter-8.webp',
  'maruti-e-vitara': 'https://res.cloudinary.com/rtgqlxoa/image/upload/v1796831134/e-vitara-exterior-right-front-three-quarter-5.webp',
  'tata-nexon-ev': 'https://res.cloudinary.com/rtgqlxoa/image/upload/v1796831236/nexon-ev-exterior-right-front-three-quarter-80.webp'
};

export function resolveVehicleImage(vehicle) {
  if (!vehicle) return '';
  const idKey = String(vehicle.id || '').toLowerCase();
  const fullName = `${vehicle.brand || ''} ${vehicle.title || ''}`.toLowerCase();
  const isEv =
    (vehicle.fuel_type || '').toUpperCase() === 'ELECTRIC' ||
    /\bev\b/.test(fullName) ||
    fullName.includes('electric');

  if (CLOUDINARY_IMAGE_OVERRIDES[idKey]) return CLOUDINARY_IMAGE_OVERRIDES[idKey];

  // Petrol 2-Wheelers
  if (fullName.includes('activa') && !isEv) return CLOUDINARY_IMAGE_OVERRIDES['honda-activa-6g'];
  if (fullName.includes('jupiter')) return CLOUDINARY_IMAGE_OVERRIDES['tvs-jupiter-110'];
  if (fullName.includes('access')) return CLOUDINARY_IMAGE_OVERRIDES['suzuki-access-125'];
  if (fullName.includes('ntorq')) return CLOUDINARY_IMAGE_OVERRIDES['tvs-ntorq-125'];

  // Dedicated EVs
  if (/\bi4\b/.test(fullName)) return CLOUDINARY_IMAGE_OVERRIDES['bmw-i4'];
  if (/\bi5\b/.test(fullName)) return CLOUDINARY_IMAGE_OVERRIDES['bmw-i5'];
  if (/\bi7\b/.test(fullName)) return CLOUDINARY_IMAGE_OVERRIDES['bmw-i7'];
  if (fullName.includes('eqs')) return CLOUDINARY_IMAGE_OVERRIDES['mercedes-benz-eqs'];
  if (fullName.includes('ex90')) return CLOUDINARY_IMAGE_OVERRIDES['volvo-ex90'];
  if (fullName.includes('cyberster')) return CLOUDINARY_IMAGE_OVERRIDES['mg-cyberster'];
  if (fullName.includes('cooper')) return CLOUDINARY_IMAGE_OVERRIDES['mini-cooper-se'];
  if (fullName.includes('model y')) return CLOUDINARY_IMAGE_OVERRIDES['tesla-model-y'];
  if (fullName.includes('ioniq 5') || fullName.includes('ioniq5')) return CLOUDINARY_IMAGE_OVERRIDES['hyundai-ioniq-5'];
  if (fullName.includes('seal')) return CLOUDINARY_IMAGE_OVERRIDES['byd-seal'];
  if (fullName.includes('xev')) return CLOUDINARY_IMAGE_OVERRIDES['mahindra-xev-9e'];
  if (fullName.includes('e-vitara') || fullName.includes('e vitara') || fullName.includes('evitara')) {
    return CLOUDINARY_IMAGE_OVERRIDES['maruti-e-vitara'];
  }

  // EV variants of ICE models
  if (isEv && fullName.includes('sierra')) return CLOUDINARY_IMAGE_OVERRIDES['tata-sierra-ev'];
  if (isEv && fullName.includes('carens')) return CLOUDINARY_IMAGE_OVERRIDES['kia-carens-ev'];
  if (isEv && fullName.includes('harrier')) return CLOUDINARY_IMAGE_OVERRIDES['tata-harrier-ev'];
  if (isEv && fullName.includes('creta')) return CLOUDINARY_IMAGE_OVERRIDES['hyundai-creta-ev'];
  if (isEv && fullName.includes('curvv')) return CLOUDINARY_IMAGE_OVERRIDES['tata-curvv-ev'];
  if (isEv && fullName.includes('nexon')) return CLOUDINARY_IMAGE_OVERRIDES['tata-nexon-ev'];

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

export const EXTRA_EV_TWO_WHEELERS = [
  {
    id: 'ather-rizta',
    brand: 'Ather',
    title: 'Rizta',
    condition: 'NEW',
    vehicle_type: '2W',
    fuel_type: 'ELECTRIC',
    price: 121000,
    max_price: 146000,
    body_type: 'Electric Scooter',
    sub_category: 'Electric Scooter',
    mileage: '160 km (Claimed Range)',
    top_speed: '80 km/h',
    battery: '3.7 kWh Li-ion',
    charging_time: '4.3 hrs (0-80%)',
    engine: '4.3 kW PMSM Motor',
    transmission: 'Automatic',
    seating_capacity: '2 Seater',
    city: 'Bhopal',
    state: 'Madhya Pradesh',
    image_url: 'https://res.cloudinary.com/rtgqlxoa/image/upload/v1796896989/ather-select-model-deccan-grey-1712392628151',
    variants: [
      { name: 'Rizta S (2.9 kWh)', price: '₹1.21 Lakh', features: '123 km Range, DeepView Display, 34L Underseat Storage' },
      { name: 'Rizta Z (2.9 kWh)', price: '₹1.36 Lakh', features: '7-inch TFT Touchscreen, SkidControl, Magic Twist Regen' },
      { name: 'Rizta Z (3.7 kWh)', price: '₹1.46 Lakh', features: '160 km Range, Google Maps Navigation, FallSafe & Tow Alert' }
    ],
    colors: [
      { name: 'Siachen White', hex: '#F8FAFC' },
      { name: 'Deccan Grey', hex: '#4B5563' },
      { name: 'Pangong Blue', hex: '#0284C7' },
      { name: 'Alphonso Yellow', hex: '#EAB308' }
    ]
  },
  {
    id: 'tvs-iqube',
    brand: 'TVS',
    title: 'iQube',
    condition: 'NEW',
    vehicle_type: '2W',
    fuel_type: 'ELECTRIC',
    price: 116000,
    max_price: 156000,
    body_type: 'Electric Scooter',
    sub_category: 'Electric Scooter',
    mileage: '212 km (Claimed Range)',
    top_speed: '82 km/h',
    battery: '5.1 kWh Dual Battery',
    charging_time: '4.5 hrs (0-80%)',
    engine: '4.4 kW BLDC Hub Motor',
    transmission: 'Automatic',
    seating_capacity: '2 Seater',
    city: 'Bhopal',
    state: 'Madhya Pradesh',
    image_url: 'https://res.cloudinary.com/rtgqlxoa/image/upload/v1796897048/--22-kwh1747293190144',
    variants: [
      { name: 'iQube (3.4 kWh)', price: '₹1.16 Lakh', features: '100 km Real Range, 5-inch TFT, Turn-by-Turn Navigation' },
      { name: 'iQube S (3.4 kWh)', price: '₹1.22 Lakh', features: '7-inch TFT, Joystick Control, 32L Underseat Boot' },
      { name: 'iQube ST (5.1 kWh)', price: '₹1.56 Lakh', features: '212 km IDC Range, 7-inch Touchscreen, TPMS & Alexa' }
    ],
    colors: [
      { name: 'Titanium Grey Matte', hex: '#374151' },
      { name: 'Pearl White', hex: '#F3F4F6' },
      { name: 'Starlight Blue', hex: '#1D4ED8' },
      { name: 'Copper Bronze Matte', hex: '#92400E' }
    ]
  },
  {
    id: 'bajaj-chetak',
    brand: 'Bajaj',
    title: 'Chetak',
    condition: 'NEW',
    vehicle_type: '2W',
    fuel_type: 'ELECTRIC',
    price: 111000,
    max_price: 135000,
    body_type: 'Electric Scooter',
    sub_category: 'Electric Scooter',
    mileage: '153 km (Claimed Range)',
    top_speed: '80 km/h',
    battery: '3.5 kWh IP67 Battery',
    charging_time: '3.5 hrs (0-80%)',
    engine: '4.2 kW PMSM Motor',
    transmission: 'Automatic',
    seating_capacity: '2 Seater',
    city: 'Bhopal',
    state: 'Madhya Pradesh',
    image_url: 'https://res.cloudinary.com/rtgqlxoa/image/upload/v1796897108/bajaj-chetak-30011750149309517',
    variants: [
      { name: 'Chetak 2903', price: '₹1.11 Lakh', features: '123 km Range, All-Metal Body, Colored LCD Console' },
      { name: 'Chetak 3502', price: '₹1.20 Lakh', features: '153 km Range, 35L Boot Space, Hill Hold Assist' },
      { name: 'Chetak 3501 (Top)', price: '₹1.35 Lakh', features: 'TFT Touch Display, On-board Charger, Sequential Blinkers' }
    ],
    colors: [
      { name: 'Brooklyn Black', hex: '#111827' },
      { name: 'Indigo Metallic', hex: '#1E3A8A' },
      { name: 'Hazelnut', hex: '#78350F' },
      { name: 'Cyber White', hex: '#F8FAFC' }
    ]
  },
  {
    id: 'ather-450x',
    brand: 'Ather',
    title: '450X',
    condition: 'NEW',
    vehicle_type: '2W',
    fuel_type: 'ELECTRIC',
    price: 151000,
    max_price: 176000,
    body_type: 'Electric Scooter',
    sub_category: 'Electric Scooter',
    mileage: '161 km (Claimed Range)',
    top_speed: '90 km/h',
    battery: '3.7 kWh Li-ion',
    charging_time: '4.3 hrs (0-80%)',
    engine: '6.4 kW PMSM (26 Nm)',
    transmission: 'Automatic',
    seating_capacity: '2 Seater',
    city: 'Bhopal',
    state: 'Madhya Pradesh',
    image_url: 'https://res.cloudinary.com/rtgqlxoa/image/upload/v1796897267/ather-450x-29-kwh-20251735974741344',
    variants: [
      { name: '450X (2.9 kWh)', price: '₹1.51 Lakh', features: '126 km Range, Warp Mode, 7-inch Touchscreen Dashboard' },
      { name: '450X (3.7 kWh)', price: '₹1.64 Lakh', features: '161 km Range, Multi-Mode Traction Control, Google Maps' },
      { name: '450X Pro Pack (3.7 kWh)', price: '₹1.76 Lakh', features: 'Magic Twist, AutoHold, Ather Grid Fast Charging' }
    ],
    colors: [
      { name: 'Stealth Blue', hex: '#1E293B' },
      { name: 'Cosmic Black', hex: '#111827' },
      { name: 'Lunar Grey', hex: '#6B7280' },
      { name: 'True Red', hex: '#DC2626' }
    ]
  },
  {
    id: 'honda-activa-e',
    brand: 'Honda',
    title: 'Activa e',
    condition: 'NEW',
    vehicle_type: '2W',
    fuel_type: 'ELECTRIC',
    price: 120000,
    max_price: 152000,
    body_type: 'Electric Scooter',
    sub_category: 'Electric Scooter',
    mileage: '102 km (Claimed Range)',
    top_speed: '80 km/h',
    battery: 'Dual 1.5 kWh Swappable',
    charging_time: '2 Min Battery Swap',
    engine: '6 kW PMSM Motor',
    transmission: 'Automatic',
    seating_capacity: '2 Seater',
    city: 'Bhopal',
    state: 'Madhya Pradesh',
    image_url: 'https://res.cloudinary.com/rtgqlxoa/image/upload/v1796897311/honda-activa-e-standard1732724252825',
    variants: [
      { name: 'Activa e Standard', price: '₹1.20 Lakh', features: 'Dual Honda Mobile Power Pack e, 5-inch TFT, 3 Modes' },
      { name: 'Activa e RoadSync Duo', price: '₹1.52 Lakh', features: '7-inch TFT, Turn-by-Turn Navigation, Smart Key H-Smart' }
    ],
    colors: [
      { name: 'Pearl Shallow Blue', hex: '#38BDF8' },
      { name: 'Pearl Serenity Blue', hex: '#1D4ED8' },
      { name: 'Pearl Misty White', hex: '#F8FAFC' },
      { name: 'Matt Foggy Silver', hex: '#64748B' }
    ]
  },
  {
    id: 'river-indie',
    brand: 'River',
    title: 'Indie',
    condition: 'NEW',
    vehicle_type: '2W',
    fuel_type: 'ELECTRIC',
    price: 157000,
    max_price: 159000,
    body_type: 'Electric Scooter',
    sub_category: 'Electric Scooter',
    mileage: '163 km (Claimed Range)',
    top_speed: '90 km/h',
    battery: '4 kWh IP67 Battery',
    charging_time: '5 hrs (0-80%)',
    engine: '6.7 kW Mid-Drive Motor',
    transmission: 'Automatic',
    seating_capacity: '2 Seater',
    city: 'Bhopal',
    state: 'Madhya Pradesh',
    image_url: 'https://res.cloudinary.com/rtgqlxoa/image/upload/v1796897364/river-indie-standard1772089718469',
    variants: [
      { name: 'River Indie Standard', price: '₹1.57 Lakh', features: '55L Total Storage (43L Boot + 12L Glovebox), 14-inch Wheels' },
      { name: 'River Indie Gen-2', price: '₹1.59 Lakh', features: 'Chain Drive, Twin Hydraulic Suspension, Front Footpegs' }
    ],
    colors: [
      { name: 'Monsoon Blue', hex: '#0284C7' },
      { name: 'Summer Red', hex: '#DC2626' },
      { name: 'Spring Yellow', hex: '#EAB308' },
      { name: 'Winter White', hex: '#F8FAFC' }
    ]
  },
  {
    id: 'ola-roadster-x-plus',
    brand: 'Ola',
    title: 'Roadster X+',
    condition: 'NEW',
    vehicle_type: '2W',
    fuel_type: 'ELECTRIC',
    price: 124000,
    max_price: 155000,
    body_type: 'Electric Bike',
    sub_category: 'Electric Bike',
    mileage: '501 km (Claimed Range)',
    top_speed: '125 km/h',
    battery: '9.1 kWh 4680 Bharat Cell',
    charging_time: '4.6 hrs (0-80%)',
    engine: '11 kW Peak Motor',
    transmission: 'Automatic',
    seating_capacity: '2 Seater',
    city: 'Bhopal',
    state: 'Madhya Pradesh',
    image_url: 'https://res.cloudinary.com/rtgqlxoa/image/upload/v1796897418/--25-kwh1723807297522',
    variants: [
      { name: 'Roadster X+ (4.5 kWh)', price: '₹1.24 Lakh', features: '252 km Range, 125 km/h Top Speed, MoveOS 5' },
      { name: 'Roadster X+ (9.1 kWh)', price: '₹1.55 Lakh', features: '501 km IDC Range, Single-Channel ABS, Cruise Control' }
    ],
    colors: [
      { name: 'Anthracite', hex: '#27272A' },
      { name: 'Ceramic White', hex: '#F8FAFC' },
      { name: 'Pine Green', hex: '#15803D' },
      { name: 'Stellar Blue', hex: '#1D4ED8' }
    ]
  },
  {
    id: 'revolt-rv400',
    brand: 'Revolt',
    title: 'RV400',
    condition: 'NEW',
    vehicle_type: '2W',
    fuel_type: 'ELECTRIC',
    price: 140000,
    max_price: 150000,
    body_type: 'Electric Bike',
    sub_category: 'Electric Bike',
    mileage: '150 km (Claimed Range)',
    top_speed: '85 km/h',
    battery: '3.24 kWh Removable Li-ion',
    charging_time: '3.5 hrs (0-80%)',
    engine: '3 kW Mid-Drive Motor',
    transmission: 'Automatic',
    seating_capacity: '2 Seater',
    city: 'Bhopal',
    state: 'Madhya Pradesh',
    image_url: 'https://res.cloudinary.com/rtgqlxoa/image/upload/v1796897462/revolt-select-model-pacific-blue-1706178230423',
    variants: [
      { name: 'RV400 Standard', price: '₹1.40 Lakh', features: '150 km Range, USD Front Forks, Removable Battery' },
      { name: 'RV400 BRZ / Stealth', price: '₹1.50 Lakh', features: 'Artificial Exhaust Sounds, MyRevolt App, Geo-Fencing' }
    ],
    colors: [
      { name: 'Cosmic Black', hex: '#111827' },
      { name: 'Mist Grey', hex: '#6B7280' },
      { name: 'Rebel Red', hex: '#DC2626' },
      { name: 'India Blue', hex: '#1D4ED8' }
    ]
  },
  {
    id: 'ultraviolette-f77',
    brand: 'Ultraviolette',
    title: 'F77 Mach 2',
    condition: 'NEW',
    vehicle_type: '2W',
    fuel_type: 'ELECTRIC',
    price: 309000,
    max_price: 399000,
    body_type: 'Electric Bike',
    sub_category: 'Electric Bike',
    mileage: '211 km (Claimed Range)',
    top_speed: '155 km/h',
    battery: '10.3 kWh SRB10',
    charging_time: '2.5 hrs (Boost Charger)',
    engine: '30 kW (40.2 hp / 100 Nm)',
    transmission: 'Automatic',
    seating_capacity: '2 Seater',
    city: 'Bhopal',
    state: 'Madhya Pradesh',
    image_url: 'https://res.cloudinary.com/rtgqlxoa/image/upload/v1796897502/ultraviolette-f77-mach-2-std-supersonic-silver1742896201550',
    variants: [
      { name: 'F77 Mach 2 Standard (7.1 kWh)', price: '₹3.09 Lakh', features: '211 km Range, Dual-Channel ABS, 3 Riding Modes' },
      { name: 'F77 Mach 2 Recon (10.3 kWh)', price: '₹3.99 Lakh', features: '323 km IDC Range, 10-Level Regen, Traction Control & Violette AI' }
    ],
    colors: [
      { name: 'Lightning Blue', hex: '#0284C7' },
      { name: 'Supersonic Silver', hex: '#94A3B8' },
      { name: 'Stealth Grey', hex: '#334155' },
      { name: 'Afterburner Yellow', hex: '#EAB308' }
    ]
  },
  {
    id: 'ola-s1-pro',
    brand: 'Ola',
    title: 'S1 Pro',
    condition: 'NEW',
    vehicle_type: '2W',
    fuel_type: 'ELECTRIC',
    price: 130000,
    max_price: 155000,
    body_type: 'Electric Scooter',
    sub_category: 'Electric Scooter',
    mileage: '176 km (Claimed Range)',
    top_speed: '117 km/h',
    battery: '4 kWh Li-ion',
    charging_time: '4.5 hrs (0-80%)',
    engine: '11 kW Mid-Drive IPM',
    transmission: 'Automatic',
    seating_capacity: '2 Seater',
    city: 'Bhopal',
    state: 'Madhya Pradesh',
    image_url: '',
    variants: [
      { name: 'S1 Pro (3 kWh)', price: '₹1.30 Lakh', features: '176 km Range, MoveOS 5, Hyper & Sport Riding Modes' },
      { name: 'S1 Pro (4 kWh)', price: '₹1.45 Lakh', features: '195 km Range, Dual Disc Brakes, Cruise Control' },
      { name: 'S1 Pro+ (4 kWh)', price: '₹1.55 Lakh', features: 'Dual-Channel ABS, 117 km/h Top Speed, Built-in Maps' }
    ],
    colors: [
      { name: 'Jet Black', hex: '#09090B' },
      { name: 'Stellar Blue', hex: '#2563EB' },
      { name: 'Porcelain White', hex: '#F8FAFC' },
      { name: 'Industrial Silver', hex: '#9CA3AF' }
    ]
  }
];