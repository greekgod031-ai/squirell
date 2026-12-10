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
import {
  EXTRA_TWO_WHEELERS,
  EXTRA_EV_TWO_WHEELERS,
  resolveVehicleImage
} from '../data/extraTwoWheelers';

export default function Buy() {
  const navigate = useNavigate();
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [brokenIds, setBrokenIds] = useState({});

  const markImageBroken = (id) => {
    setBrokenIds((prev) => (prev[id] ? prev : { ...prev, [id]: true }));
  };

  const getVehicleImage = (vehicle) => {
    return (
      resolveVehicleImage(vehicle) ||
      (vehicle.images && vehicle.images.length > 0
        ? vehicle.images[0].image_url || vehicle.images[0].image
        : '')
    );
  };

  const [showWizard, setShowWizard] = useState(() => {
    return !sessionStorage.getItem('buy_wizard_completed');
  });
  const [wizardStep, setWizardStep] = useState(1);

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

  const allVehicles = useMemo(() => {
    return [...vehicles, ...EXTRA_TWO_WHEELERS, ...EXTRA_EV_TWO_WHEELERS];
  }, [vehicles]);

  const filteredVehicles = useMemo(() => {
    return allVehicles.filter((v) => {
      if (!v.isEvTwoWheeler) {
        const imgUrl = getVehicleImage(v);
        if (!imgUrl || brokenIds[v.id]) return false;
      }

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
  }, [allVehicles, conditionFilter, typeFilter, fuelFilter, cityFilter, brokenIds]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 text-gray-500 font-semibold">
        Loading vehicles showroom...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 text-gray-800 font-sans pb-20">
      {showWizard && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl relative border border-gray-100">
            <button
              onClick={closeWizard}
              className="absolute right-5 top-5 w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-500 transition"
            >
              <X className="w-4 h-4" />
            </button>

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
                    Choose vehicle condition to explore best prices across top dealerships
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
                      <h3 className="font-extrabold text-base text-gray-900">Bikes & Scooters (2W)</h3>
                      <p className="text-[11px] text-gray-500 mt-1">
                        Petrol & Electric scooters and motorcycles
                      </p>
                    </div>
                    <div className="flex items-center text-xs font-bold text-orange-600 pt-1">
                      <span>View 2-Wheelers</span>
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
              <option value="2W">Bike & Scooter (2W)</option>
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
              placeholder="Filter by city (e.g., Indore, Bhopal)"
              value={cityFilter}
              onChange={(e) => setCityFilter(e.target.value)}
              className="text-xs bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 focus:outline-none focus:border-emerald-500 w-48"
            />
          </div>

          <button
            onClick={openSelectionWizard}
            className="text-xs font-bold text-gray-700 hover:text-orange-600 border border-gray-200 hover:border-orange-500 px-4 py-2 rounded-xl hover:bg-orange-50/50 transition shadow-sm"
          >
            Change Selection
          </button>
        </div>

        {filteredVehicles.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center text-gray-500 font-medium border border-gray-100">
            No vehicles match the selected criteria. Try changing your filters.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {filteredVehicles.map((vehicle) => {
              const displayImage = getVehicleImage(vehicle);

              return (
                <div
                  key={vehicle.id}
                  onClick={() => navigate(`/vehicle/${vehicle.id}`)}
                  className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition duration-200 overflow-hidden flex flex-col justify-between cursor-pointer group"
                >
                  <div className="relative w-full h-44 bg-gray-50 flex items-center justify-center p-3 border-b border-gray-100">
                    {displayImage && !brokenIds[vehicle.id] ? (
                      <img
                        src={displayImage}
                        alt={vehicle.title}
                        onError={() => markImageBroken(vehicle.id)}
                        className="w-full h-full object-contain group-hover:scale-105 transition duration-300"
                      />
                    ) : (
                      <div className="flex flex-col items-center justify-center text-gray-400 gap-1">
                        <Bike className="w-7 h-7 text-emerald-500/60" />
                        <span className="text-[11px] font-semibold">Upload Image in Cloudinary</span>
                      </div>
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
                      {vehicle.city || 'India'}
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