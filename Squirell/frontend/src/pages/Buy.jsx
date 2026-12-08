import React, { useEffect, useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  SlidersHorizontal,
  Car,
  Bike,
  Sparkles,
  History,
  X,
  ChevronRight
} from 'lucide-react';

// Extra Petrol Scooters & Bikes for Buy Showroom
const EXTRA_TWO_WHEELERS = [
  {
    id: 'honda-activa-6g',
    brand: 'Honda',
    title: 'Activa 6G',
    condition: 'NEW',
    vehicle_type: '2W',
    fuel_type: 'PETROL',
    price: 77720,
    max_price: 91900,
    body_type: 'Scooter',
    sub_category: 'Family Scooter',
    mileage: '50 kmpl',
    engine: '109.51 cc',
    city: 'Bhopal',
    image_url: 'https://imgd.aeplcdn.com/664x374/n/cw/ec/44686/activa-6g-right-front-three-quarter.jpeg'
  },
  {
    id: 'tvs-jupiter-110',
    brand: 'TVS',
    title: 'Jupiter 110',
    condition: 'NEW',
    vehicle_type: '2W',
    fuel_type: 'PETROL',
    price: 76700,
    max_price: 89700,
    body_type: 'Scooter',
    sub_category: 'Family Scooter',
    mileage: '53 kmpl',
    engine: '113.3 cc',
    city: 'Bhopal',
    image_url: 'https://imgd.aeplcdn.com/664x374/n/cw/ec/184131/jupiter-right-front-three-quarter-3.jpeg'
  },
  {
    id: 'suzuki-access-125',
    brand: 'Suzuki',
    title: 'Access 125',
    condition: 'NEW',
    vehicle_type: '2W',
    fuel_type: 'PETROL',
    price: 84000,
    max_price: 94800,
    body_type: 'Scooter',
    sub_category: 'Premium Scooter',
    mileage: '48 kmpl',
    engine: '124 cc',
    city: 'Bhopal',
    image_url: 'https://imgd.aeplcdn.com/664x374/n/cw/ec/124013/access-125-right-front-three-quarter-3.jpeg'
  },
  {
    id: 'hero-destini-125',
    brand: 'Hero',
    title: 'Destini 125 XTEC',
    condition: 'NEW',
    vehicle_type: '2W',
    fuel_type: 'PETROL',
    price: 82700,
    max_price: 93700,
    body_type: 'Scooter',
    sub_category: 'Family Scooter',
    mileage: '50 kmpl',
    engine: '124.6 cc',
    city: 'Bhopal',
    image_url: 'https://imgd.aeplcdn.com/664x374/n/cw/ec/184851/new-destini-125-right-front-three-quarter.jpeg'
  },
  {
    id: 'hero-pleasure-plus',
    brand: 'Hero',
    title: 'Pleasure Plus',
    condition: 'NEW',
    vehicle_type: '2W',
    fuel_type: 'PETROL',
    price: 71900,
    max_price: 82500,
    body_type: 'Scooter',
    sub_category: 'Compact Scooter',
    mileage: '52 kmpl',
    engine: '110.9 cc',
    city: 'Bhopal',
    image_url: 'https://imgd.aeplcdn.com/664x374/n/cw/ec/104107/pleasure-plus-right-front-three-quarter.jpeg'
  },
  {
    id: 'tvs-ntorq-125',
    brand: 'TVS',
    title: 'Ntorq 125',
    condition: 'NEW',
    vehicle_type: '2W',
    fuel_type: 'PETROL',
    price: 89500,
    max_price: 106000,
    body_type: 'Scooter',
    sub_category: 'Sporty Scooter',
    mileage: '45 kmpl',
    engine: '124.8 cc',
    city: 'Bhopal',
    image_url: 'https://imgd.aeplcdn.com/664x374/n/cw/ec/49652/ntorq-125-right-front-three-quarter-11.jpeg'
  },
  {
    id: 'hero-splendor-xtec',
    brand: 'Hero',
    title: 'Splendor Plus XTEC',
    condition: 'NEW',
    vehicle_type: '2W',
    fuel_type: 'PETROL',
    price: 78500,
    max_price: 82000,
    body_type: 'Commuter',
    sub_category: 'Commuter Bike',
    mileage: '68 kmpl',
    engine: '97.2 cc',
    city: 'Bhopal',
    image_url: 'https://imgd.aeplcdn.com/664x374/n/cw/ec/121873/splendor-plus-xtec-right-front-three-quarter.jpeg'
  },
  {
    id: 'honda-shine-125',
    brand: 'Honda',
    title: 'Shine 125',
    condition: 'NEW',
    vehicle_type: '2W',
    fuel_type: 'PETROL',
    price: 81200,
    max_price: 86500,
    body_type: 'Commuter',
    sub_category: 'Commuter Bike',
    mileage: '55 kmpl',
    engine: '123.94 cc',
    city: 'Bhopal',
    image_url: 'https://imgd.aeplcdn.com/664x374/n/cw/ec/43482/shine-right-front-three-quarter-3.jpeg'
  },
  {
    id: 'bajaj-pulsar-150',
    brand: 'Bajaj',
    title: 'Pulsar 150',
    condition: 'NEW',
    vehicle_type: '2W',
    fuel_type: 'PETROL',
    price: 114000,
    max_price: 119000,
    body_type: 'Commuter',
    sub_category: 'Sporty Bike',
    mileage: '45 kmpl',
    engine: '149.5 cc',
    city: 'Bhopal',
    image_url: 'https://imgd.aeplcdn.com/664x374/n/cw/ec/124017/pulsar-150-right-front-three-quarter.jpeg'
  },
  {
    id: 'royal-enfield-classic-350',
    brand: 'Royal Enfield',
    title: 'Classic 350',
    condition: 'NEW',
    vehicle_type: '2W',
    fuel_type: 'PETROL',
    price: 193000,
    max_price: 225000,
    body_type: 'Cruiser',
    sub_category: 'Retro Cruiser',
    mileage: '35 kmpl',
    engine: '349 cc',
    city: 'Bhopal',
    image_url: 'https://imgd.aeplcdn.com/664x374/n/cw/ec/101487/classic-350-right-front-three-quarter-8.jpeg'
  }
];

export default function Buy() {
  const navigate = useNavigate();
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);

  // 1. Session-based Wizard State
  const [showWizard, setShowWizard] = useState(() => {
    return !sessionStorage.getItem('buy_wizard_completed');
  });
  const [wizardStep, setWizardStep] = useState(1);

  // 2. Persisted Filters State
  const [conditionFilter, setConditionFilter] = useState(() => {
    return sessionStorage.getItem('buy_condition') || 'NEW';
  });
  const [typeFilter, setTypeFilter] = useState(() => {
    return sessionStorage.getItem('buy_type') || '4W';
  });
  const [fuelFilter, setFuelFilter] = useState('ALL');
  const [cityFilter, setCityFilter] = useState('');

  useEffect(() => {
    setLoading(true);
    axios
      .get('https://squirell-oucd.onrender.com/api/vehicles/?page_size=150')
      .catch(() => axios.get('https://squirell-oucd.onrender.com/api/vehicles/'))
      .then((res) => {
        const data = Array.isArray(res.data) ? res.data : res.data.results || [];
        setVehicles(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Error fetching vehicles:', err);
        setLoading(false);
      });
  }, []);

  // Wizard Handlers
  const handleSelectCondition = (condition) => {
    setConditionFilter(condition);
    sessionStorage.setItem('buy_condition', condition);
    setWizardStep(2);
  };

  const handleSelectType = (type) => {
    setTypeFilter(type);
    sessionStorage.setItem('buy_type', type);
    sessionStorage.setItem('buy_wizard_completed', 'true');
    setShowWizard(false);
    setWizardStep(1);
  };

  const closeWizard = () => {
    sessionStorage.setItem('buy_wizard_completed', 'true');
    setShowWizard(false);
  };

  const openSelectionWizard = () => {
    setWizardStep(1);
    setShowWizard(true);
  };

  // Combined Inventory: Database + Extra 2-Wheelers
  const allVehicles = useMemo(() => {
    return [...vehicles, ...EXTRA_TWO_WHEELERS];
  }, [vehicles]);

  // Filter Logic
  const filteredVehicles = useMemo(() => {
    return allVehicles.filter((v) => {
      if (conditionFilter !== 'ALL' && (v.condition || 'NEW').toUpperCase() !== conditionFilter.toUpperCase()) {
        return false;
      }
      if (typeFilter !== 'ALL' && (v.vehicle_type || '4W').toUpperCase() !== typeFilter.toUpperCase()) {
        return false;
      }
      if (fuelFilter !== 'ALL' && (v.fuel_type || '').toUpperCase() !== fuelFilter.toUpperCase()) {
        return false;
      }
      if (cityFilter.trim()) {
        const city = (v.city || '').toLowerCase();
        if (!city.includes(cityFilter.trim().toLowerCase())) return false;
      }
      return true;
    });
  }, [allVehicles, conditionFilter, typeFilter, fuelFilter, cityFilter]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 text-gray-500 font-semibold">
        Loading vehicles showroom...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 text-gray-800 font-sans pb-20">
      
      {/* 2-STEP ONBOARDING SELECTION MODAL */}
      {showWizard && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl relative border border-gray-100">
            <button
              onClick={closeWizard}
              className="absolute right-5 top-5 w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-500 transition"
            >
              <X className="w-4 h-4" />
            </button>

            {/* STEP 1: Brand New vs Used */}
            {wizardStep === 1 && (
              <div className="space-y-6">
                <div>
                  <span className="text-[11px] font-black tracking-widest text-orange-600 uppercase">
                    Step 1 of 2
                  </span>
                  <h2 className="text-2xl font-black text-gray-900 mt-1">
                    What are you looking to buy?
                  </h2>
                  <p className="text-xs text-gray-500 mt-0.5">
                    Choose vehicle condition to explore best prices in Bhopal
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div
                    onClick={() => handleSelectCondition('NEW')}
                    className="border-2 border-gray-200 hover:border-orange-500 bg-white hover:bg-orange-50/30 p-5 rounded-2xl cursor-pointer transition group flex flex-col justify-between space-y-3"
                  >
                    <div className="w-10 h-10 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center group-hover:scale-110 transition">
                      <Sparkles className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-extrabold text-base text-gray-900">Brand New</h3>
                      <p className="text-[11px] text-gray-500 mt-1">
                        Latest showroom models with warranty & ex-showroom offers
                      </p>
                    </div>
                    <div className="flex items-center text-xs font-bold text-orange-600 pt-1">
                      <span>Select</span>
                      <ChevronRight className="w-4 h-4 ml-0.5 group-hover:translate-x-1 transition" />
                    </div>
                  </div>

                  <div
                    onClick={() => handleSelectCondition('USED')}
                    className="border-2 border-gray-200 hover:border-orange-500 bg-white hover:bg-orange-50/30 p-5 rounded-2xl cursor-pointer transition group flex flex-col justify-between space-y-3"
                  >
                    <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center group-hover:scale-110 transition">
                      <History className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-extrabold text-base text-gray-900">Pre-Owned</h3>
                      <p className="text-[11px] text-gray-500 mt-1">
                        Verified second-hand vehicles with great resale value
                      </p>
                    </div>
                    <div className="flex items-center text-xs font-bold text-orange-600 pt-1">
                      <span>Select</span>
                      <ChevronRight className="w-4 h-4 ml-0.5 group-hover:translate-x-1 transition" />
                    </div>
                  </div>
                </div>

                <button
                  onClick={closeWizard}
                  className="w-full text-center text-xs font-semibold text-gray-400 hover:text-gray-600 pt-1"
                >
                  Skip & Browse All Inventory
                </button>
              </div>
            )}

            {/* STEP 2: Cars vs Bikes */}
            {wizardStep === 2 && (
              <div className="space-y-6">
                <div>
                  <span className="text-[11px] font-black tracking-widest text-orange-600 uppercase">
                    Step 2 of 2
                  </span>
                  <h2 className="text-2xl font-black text-gray-900 mt-1">
                    Select vehicle type
                  </h2>
                  <p className="text-xs text-gray-500 mt-0.5">
                    Browsing <span className="font-bold text-orange-600">{conditionFilter === 'NEW' ? 'Brand New' : 'Pre-Owned'}</span> vehicles
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div
                    onClick={() => handleSelectType('4W')}
                    className="border-2 border-gray-200 hover:border-orange-500 bg-white hover:bg-orange-50/30 p-5 rounded-2xl cursor-pointer transition group flex flex-col justify-between space-y-3"
                  >
                    <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center group-hover:scale-110 transition">
                      <Car className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-extrabold text-base text-gray-900">Cars (4-Wheeler)</h3>
                      <p className="text-[11px] text-gray-500 mt-1">
                        Hatchbacks, Sedans, SUVs, MPVs & Electric Cars
                      </p>
                    </div>
                    <div className="flex items-center text-xs font-bold text-orange-600 pt-1">
                      <span>View Cars</span>
                      <ChevronRight className="w-4 h-4 ml-0.5 group-hover:translate-x-1 transition" />
                    </div>
                  </div>

                  <div
                    onClick={() => handleSelectType('2W')}
                    className="border-2 border-gray-200 hover:border-orange-500 bg-white hover:bg-orange-50/30 p-5 rounded-2xl cursor-pointer transition group flex flex-col justify-between space-y-3"
                  >
                    <div className="w-10 h-10 rounded-xl bg-purple-100 text-purple-600 flex items-center justify-center group-hover:scale-110 transition">
                      <Bike className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-extrabold text-base text-gray-900">Bikes (2-Wheeler)</h3>
                      <p className="text-[11px] text-gray-500 mt-1">
                        High mileage commuter & sporty motorcycles
                      </p>
                    </div>
                    <div className="flex items-center text-xs font-bold text-orange-600 pt-1">
                      <span>View Bikes</span>
                      <ChevronRight className="w-4 h-4 ml-0.5 group-hover:translate-x-1 transition" />
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <button
                    onClick={() => setWizardStep(1)}
                    className="text-xs font-bold text-gray-500 hover:text-gray-800"
                  >
                    ← Back to Step 1
                  </button>
                  <button
                    onClick={closeWizard}
                    className="text-xs font-semibold text-gray-400 hover:text-gray-600"
                  >
                    Skip
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TOP FILTERS BAR */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-8">
        <div className="bg-white border border-gray-100 rounded-2xl p-4 shadow-sm flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1.5 text-xs font-bold text-gray-700 mr-2">
              <SlidersHorizontal className="w-4 h-4 text-gray-500" />
              <span>Filters:</span>
            </div>

            <select
              value={conditionFilter}
              onChange={(e) => {
                setConditionFilter(e.target.value);
                sessionStorage.setItem('buy_condition', e.target.value);
              }}
              className="text-xs font-semibold bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 focus:outline-none focus:border-emerald-500"
            >
              <option value="ALL">All Conditions</option>
              <option value="NEW">Brand New</option>
              <option value="USED">Pre-Owned</option>
            </select>

            <select
              value={typeFilter}
              onChange={(e) => {
                setTypeFilter(e.target.value);
                sessionStorage.setItem('buy_type', e.target.value);
              }}
              className="text-xs font-semibold bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 focus:outline-none focus:border-emerald-500"
            >
              <option value="ALL">All Categories</option>
              <option value="4W">Car (4-Wheeler)</option>
              <option value="2W">Bike (2-Wheeler)</option>
            </select>

            <select
              value={fuelFilter}
              onChange={(e) => setFuelFilter(e.target.value)}
              className="text-xs font-semibold bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 focus:outline-none focus:border-emerald-500"
            >
              <option value="ALL">All Fuel Types</option>
              <option value="PETROL">Petrol</option>
              <option value="DIESEL">Diesel</option>
              <option value="ELECTRIC">Electric</option>
            </select>

            <input
              type="text"
              placeholder="Filter by city (e.g., Bhopal)"
              value={cityFilter}
              onChange={(e) => setCityFilter(e.target.value)}
              className="text-xs bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 focus:outline-none focus:border-emerald-500 w-44"
            />
          </div>

          <button
            onClick={openSelectionWizard}
            className="text-xs font-bold text-gray-700 hover:text-orange-600 border border-gray-200 hover:border-orange-500 px-4 py-2 rounded-xl hover:bg-orange-50/50 transition shadow-sm"
          >
            Change Selection
          </button>
        </div>

        {/* VEHICLES GRID */}
        {filteredVehicles.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center text-gray-500 font-medium border border-gray-100">
            No vehicles match the selected criteria. Try changing your filters.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {filteredVehicles.map((vehicle) => {
              const displayImage =
                vehicle.image_url ||
                vehicle.image ||
                (vehicle.images && vehicle.images.length > 0
                  ? vehicle.images[0].image_url || vehicle.images[0].image
                  : null);

              return (
                <div
                  key={vehicle.id}
                  onClick={() => navigate(`/vehicle/${vehicle.id}`)}
                  className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition duration-200 overflow-hidden flex flex-col justify-between cursor-pointer group"
                >
                  <div className="relative w-full h-44 bg-gray-50 flex items-center justify-center p-3">
                    {displayImage ? (
                      <img
                        src={displayImage}
                        alt={vehicle.title}
                        className="w-full h-full object-contain group-hover:scale-105 transition duration-300"
                      />
                    ) : (
                      <span className="text-xs font-semibold text-gray-400">No Image</span>
                    )}
                  </div>

                  <div className="p-4 space-y-2">
                    <span className="text-[10px] font-bold text-emerald-600 tracking-wider uppercase block">
                      {vehicle.condition || 'NEW'} • {vehicle.fuel_type} • {vehicle.body_type || vehicle.vehicle_type}
                    </span>

                    <h3 className="font-bold text-base text-gray-900 group-hover:text-orange-600 transition line-clamp-1">
                      {vehicle.brand} {vehicle.title}
                    </h3>

                    <div className="text-base font-extrabold text-gray-900">
                      ₹{Number(vehicle.price || 0).toLocaleString('en-IN')}
                    </div>

                    <p className="text-xs text-gray-400">
                      {vehicle.city || 'Bhopal'}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}