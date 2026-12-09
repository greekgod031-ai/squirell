import React, { useEffect, useState, useRef, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  ChevronLeft,
  ChevronRight,
  Search,
  Zap,
  Car
} from 'lucide-react';
import { EXTRA_TWO_WHEELERS, resolveVehicleImage } from '../data/extraTwoWheelers';

export default function Home() {
  const navigate = useNavigate();
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  // 3 Independent Slider References
  const carsRef = useRef(null);
  const bikesRef = useRef(null);
  const evsRef = useRef(null);

  // Filter States
  const [carFilter, setCarFilter] = useState('ALL');
  const [evCategory, setEvCategory] = useState('ALL');

  const scrollSlider = (ref, offset) => {
    if (ref.current) {
      ref.current.scrollBy({ left: offset, behavior: 'smooth' });
    }
  };

  useEffect(() => {
    setLoading(true);
    axios
      .get('https://squirell-oucd.onrender.com/api/vehicles/')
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

  // 1. POPULAR CARS (ICE: PETROL / DIESEL ONLY)
  const popularIceCars = useMemo(() => {
    return vehicles.filter(
      (v) => (v.vehicle_type === '4W' || !v.vehicle_type) && v.fuel_type !== 'ELECTRIC'
    );
  }, [vehicles]);

  // 2. POPULAR 2-WHEELERS (DATABASE 2W + EXTRA PETROL SCOOTERS)
  const popularBikes = useMemo(() => {
    const apiBikes = vehicles.filter((v) => v.vehicle_type === '2W');
    return [...apiBikes, ...EXTRA_TWO_WHEELERS];
  }, [vehicles]);

  // 3. EV CARS (ELECTRIC VEHICLES ONLY)
  const evCars = useMemo(() => {
    return vehicles.filter((v) => v.fuel_type === 'ELECTRIC');
  }, [vehicles]);

  // Filtered Popular Cars
  const filteredCars = useMemo(() => {
    return popularIceCars.filter((v) => {
      const matchesFilter =
        carFilter === 'ALL' || (v.body_type || '').toUpperCase() === carFilter.toUpperCase();
      const matchesSearch =
        !searchQuery || `${v.brand} ${v.title}`.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesFilter && matchesSearch;
    });
  }, [popularIceCars, carFilter, searchQuery]);

  // Filtered Bikes
  const filteredBikes = useMemo(() => {
    return popularBikes.filter((v) => {
      return (
        !searchQuery || `${v.brand} ${v.title}`.toLowerCase().includes(searchQuery.toLowerCase())
      );
    });
  }, [popularBikes, searchQuery]);

  // Filtered EVs (Strict match with 4 tabs)
  const filteredEvs = useMemo(() => {
    return evCars.filter((v) => {
      const sub = (v.sub_category || '').toLowerCase();
      const matchesTab =
        evCategory === 'ALL' ||
        (evCategory === 'Budget EV' && sub.includes('budget') && !sub.includes('mid')) ||
        (evCategory === 'Mid Budget' && sub.includes('mid')) ||
        (evCategory === 'Premium EV' && sub.includes('premium')) ||
        (evCategory === 'Luxury EV' && sub.includes('luxury'));
      const matchesSearch =
        !searchQuery || `${v.brand} ${v.title}`.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesTab && matchesSearch;
    });
  }, [evCars, evCategory, searchQuery]);

  const formatPrice = (price, maxPrice) => {
    if (!price) return 'Price on Request';
    const fmt = (p) =>
      p >= 10000000 ? `₹${(p / 10000000).toFixed(2)} Cr` : `₹${(p / 100000).toFixed(2)} Lakh`;
    return maxPrice && maxPrice > price ? `${fmt(price)} - ${fmt(maxPrice)}*` : `${fmt(price)}*`;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 text-gray-500 font-semibold">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-orange-500 border-t-transparent rounded-full animate-spin" />
          <span className="text-sm">Loading showroom...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 text-gray-800 font-sans pb-20">
      
      {/* HERO & SEARCH BAR */}
      <section className="bg-white border-b border-gray-100 py-10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center space-y-4">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 tracking-tight">
            Find the Right Vehicle at the <span className="text-orange-600">Best Price</span>
          </h1>
          <p className="text-xs sm:text-sm text-gray-500">
            Compare ex-showroom prices, verified specs, and book free test drives across top dealerships
          </p>

          <div className="relative max-w-2xl mx-auto mt-4">
            <Search className="w-5 h-5 text-gray-400 absolute left-4 top-3.5" />
            <input
              type="text"
              placeholder="Search by car, bike or EV name (e.g. Scorpio, Nexon, Activa, BMW i4)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-11 pr-4 py-3 text-sm bg-gray-50 border border-gray-200 rounded-2xl focus:outline-none focus:border-orange-500 focus:bg-white transition shadow-xs font-medium"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3.5 top-3.5 text-xs text-gray-400 hover:text-gray-600 font-bold"
              >
                Clear
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Main Wide Container */}
      <main className="max-w-[1520px] mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-16">
        
        {/* ============================================================== */}
        {/* 1. POPULAR CARS (ICE: PETROL / DIESEL ONLY)                   */}
        {/* ============================================================== */}
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-black text-gray-900 tracking-tight">Popular Cars</h2>
              <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
                Most trending petrol & diesel 4-wheelers in India
              </p>
            </div>

            <div className="flex items-center gap-1.5 bg-gray-200/60 p-1 rounded-xl text-xs font-semibold overflow-x-auto">
              {['ALL', 'MUV', 'SUV', 'Hatchback'].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setCarFilter(tab)}
                  className={`px-3 py-1.5 rounded-lg transition whitespace-nowrap ${
                    carFilter === tab
                      ? 'bg-gray-900 text-white shadow-xs'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          <div className="relative group">
            <button
              onClick={() => scrollSlider(carsRef, -320)}
              className="absolute -left-3 top-1/2 -translate-y-1/2 z-10 w-9 h-9 bg-white border border-gray-200 shadow-md rounded-full flex items-center justify-center text-gray-700 hover:bg-gray-50 transition cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            <div
              ref={carsRef}
              className="flex gap-5 overflow-x-auto scroll-smooth pb-3 pt-1 scrollbar-none"
              style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
            >
              {filteredCars.map((car) => {
                const carImage = resolveVehicleImage(car);
                return (
                  <div
                    key={car.id}
                    onClick={() => navigate(`/vehicle/${car.id}`)}
                    className="w-72 sm:w-80 flex-shrink-0 bg-white rounded-2xl border border-gray-100 shadow-xs hover:shadow-md transition duration-200 overflow-hidden flex flex-col justify-between cursor-pointer"
                  >
                    <div className="relative w-full h-44 bg-gray-50 flex items-center justify-center p-3">
                      {carImage ? (
                        <img
                          src={carImage}
                          alt={car.title}
                          className="w-full h-full object-contain hover:scale-105 transition duration-300"
                        />
                      ) : (
                        <div className="flex flex-col items-center justify-center text-gray-400 gap-1">
                          <Car className="w-8 h-8 text-gray-300" />
                          <span className="text-xs font-semibold">NO IMAGE</span>
                        </div>
                      )}
                    </div>

                    <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                      <div>
                        <span className="text-[10px] font-bold text-emerald-600 tracking-wider uppercase block mb-1">
                          {car.condition || 'NEW'} • {car.fuel_type}
                        </span>
                        <h3 className="font-bold text-base text-gray-900 line-clamp-1">
                          {car.brand} {car.title}
                        </h3>
                        <div className="text-sm font-extrabold text-gray-900 mt-1">
                          {formatPrice(car.price, car.max_price)}
                        </div>
                        <p className="text-[10px] text-gray-400">Avg Ex-Showroom price</p>
                      </div>

                      <div className="pt-2 border-t border-gray-100 flex items-center justify-between text-[11px] text-gray-500 font-medium">
                        <span>{car.mileage || '18-24 kmpl'}</span>
                        <span className="truncate max-w-[140px] text-right">{car.engine}</span>
                      </div>

                      <button className="w-full py-2 border border-orange-500 text-orange-600 hover:bg-orange-500 hover:text-white rounded-xl text-xs font-bold transition">
                        View Details & Offers
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <button
              onClick={() => scrollSlider(carsRef, 320)}
              className="absolute -right-3 top-1/2 -translate-y-1/2 z-10 w-9 h-9 bg-white border border-gray-200 shadow-md rounded-full flex items-center justify-center text-gray-700 hover:bg-gray-50 transition cursor-pointer"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </section>

        {/* ============================================================== */}
        {/* 2. POPULAR 2-WHEELERS (CONNECTED DIRECTLY TO EXTRATWOWHEELERS) */}
        {/* ============================================================== */}
        <section className="space-y-4">
          <div>
            <h2 className="text-2xl font-black text-gray-900 tracking-tight">
              Popular 2-Wheelers
            </h2>
            <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
              India’s best-selling petrol scooters and commuter bikes
            </p>
          </div>

          <div className="relative group">
            <button
              onClick={() => scrollSlider(bikesRef, -320)}
              className="absolute -left-3 top-1/2 -translate-y-1/2 z-10 w-9 h-9 bg-white border border-gray-200 shadow-md rounded-full flex items-center justify-center text-gray-700 hover:bg-gray-50 transition cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            <div
              ref={bikesRef}
              className="flex gap-5 overflow-x-auto scroll-smooth pb-3 pt-1 scrollbar-none"
              style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
            >
              {filteredBikes.map((bike) => {
                const bikeImage = resolveVehicleImage(bike);
                return (
                  <div
                    key={bike.id}
                    onClick={() => navigate(`/vehicle/${bike.id}`)}
                    className="w-72 sm:w-80 flex-shrink-0 bg-white rounded-2xl border border-gray-100 shadow-xs hover:shadow-md transition duration-200 overflow-hidden flex flex-col justify-between cursor-pointer"
                  >
                    <div className="relative w-full h-44 bg-gray-50 flex items-center justify-center p-3">
                      {bikeImage ? (
                        <img
                          src={bikeImage}
                          alt={bike.title}
                          className="w-full h-full object-contain hover:scale-105 transition duration-300"
                        />
                      ) : (
                        <span className="text-xs font-semibold text-gray-400">NO IMAGE</span>
                      )}
                    </div>

                    <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                      <div>
                        <span className="text-[10px] font-bold text-emerald-600 tracking-wider uppercase block mb-1">
                          {bike.condition || 'NEW'} • {bike.fuel_type} • {bike.body_type || '2W'}
                        </span>
                        <h3 className="font-bold text-base text-gray-900 line-clamp-1">
                          {bike.brand} {bike.title}
                        </h3>
                        <div className="text-sm font-extrabold text-gray-900 mt-1">
                          {formatPrice(bike.price, bike.max_price)}
                        </div>
                        <p className="text-[10px] text-gray-400">Avg Ex-Showroom price</p>
                      </div>

                      <div className="pt-2 border-t border-gray-100 flex items-center justify-between text-[11px] text-gray-500 font-medium">
                        <span>{bike.mileage}</span>
                        <span className="truncate max-w-[140px] text-right">{bike.engine}</span>
                      </div>

                      <button className="w-full py-2 border border-orange-500 text-orange-600 hover:bg-orange-500 hover:text-white rounded-xl text-xs font-bold transition">
                        View Details & Offers
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <button
              onClick={() => scrollSlider(bikesRef, 320)}
              className="absolute -right-3 top-1/2 -translate-y-1/2 z-10 w-9 h-9 bg-white border border-gray-200 shadow-md rounded-full flex items-center justify-center text-gray-700 hover:bg-gray-50 transition cursor-pointer"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </section>

        {/* ============================================================== */}
        {/* 3. EV CARS (WITH CLOUDINARY IMAGES + 4 TABS)                  */}
        {/* ============================================================== */}
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-600 bg-emerald-50 px-2.5 py-0.5 rounded-full mb-1">
                <Zap className="w-3.5 h-3.5 fill-emerald-600" /> Electric Mobility
              </div>
              <h2 className="text-2xl font-black text-gray-900 tracking-tight">
                EV Cars
              </h2>
              <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
                Explore electric cars across Budget, Mid Budget, Premium, and Luxury segments
              </p>
            </div>

            <div className="flex items-center gap-1.5 bg-gray-200/60 p-1 rounded-xl text-xs font-semibold overflow-x-auto scrollbar-none">
              {[
                { label: 'ALL', key: 'ALL' },
                { label: 'Budget (<₹15L)', key: 'Budget EV' },
                { label: 'Mid Budget', key: 'Mid Budget' },
                { label: 'Premium', key: 'Premium EV' },
                { label: 'Luxury', key: 'Luxury EV' },
              ].map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => setEvCategory(tab.key)}
                  className={`px-3 py-1.5 rounded-lg transition whitespace-nowrap ${
                    evCategory === tab.key
                      ? 'bg-gray-900 text-white shadow-xs'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="relative group">
            <button
              onClick={() => scrollSlider(evsRef, -320)}
              className="absolute -left-3 top-1/2 -translate-y-1/2 z-10 w-9 h-9 bg-white border border-gray-200 shadow-md rounded-full flex items-center justify-center text-gray-700 hover:bg-gray-50 transition cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            <div
              ref={evsRef}
              className="flex gap-5 overflow-x-auto scroll-smooth pb-3 pt-1 scrollbar-none"
              style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
            >
              {filteredEvs.map((ev) => {
                const evImage = resolveVehicleImage(ev);
                return (
                  <div
                    key={ev.id}
                    onClick={() => navigate(`/vehicle/${ev.id}`)}
                    className="w-72 sm:w-80 flex-shrink-0 bg-white rounded-2xl border border-gray-100 shadow-xs hover:shadow-md transition duration-200 overflow-hidden flex flex-col justify-between cursor-pointer"
                  >
                    {evImage ? (
                      <div className="relative w-full h-44 bg-gray-50 flex items-center justify-center p-3 border-b border-gray-100">
                        <img
                          src={evImage}
                          alt={ev.title}
                          className="w-full h-full object-contain hover:scale-105 transition duration-300"
                        />
                      </div>
                    ) : (
                      <div className="relative w-full h-44 bg-gradient-to-br from-emerald-50/60 via-gray-50 to-emerald-50/30 flex flex-col items-center justify-center p-3 border-b border-gray-100">
                        <div className="w-12 h-12 rounded-2xl bg-white shadow-xs border border-emerald-100 flex items-center justify-center mb-2">
                          <Zap className="w-6 h-6 text-emerald-600 fill-emerald-500" />
                        </div>
                        <span className="text-xs font-black text-gray-800 uppercase tracking-wider text-center">
                          {ev.brand} {ev.title}
                        </span>
                        <span className="text-[10px] text-emerald-700 font-bold bg-emerald-100/80 px-2.5 py-0.5 rounded-full mt-1.5 border border-emerald-200/50">
                          {ev.sub_category}
                        </span>
                      </div>
                    )}

                    <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-[10px] font-bold text-emerald-600 tracking-wider uppercase">
                            {ev.sub_category}
                          </span>
                          <span className="text-[10px] font-semibold text-gray-400">
                            {ev.seating_capacity}
                          </span>
                        </div>
                        <h3 className="font-bold text-base text-gray-900 line-clamp-1">
                          {ev.brand} {ev.title}
                        </h3>
                        <div className="text-sm font-extrabold text-gray-900 mt-1">
                          {formatPrice(ev.price, ev.max_price)}
                        </div>
                        <p className="text-[10px] text-gray-400">Avg Ex-Showroom price</p>
                      </div>

                      <div className="pt-2 border-t border-gray-100 flex items-center justify-between text-[11px] text-gray-500 font-medium">
                        <span>{ev.mileage}</span>
                        <span className="truncate max-w-[140px] text-right">{ev.engine}</span>
                      </div>

                      <button className="w-full py-2 border border-emerald-500 text-emerald-600 hover:bg-emerald-500 hover:text-white rounded-xl text-xs font-bold transition">
                        View Details & Offers
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <button
              onClick={() => scrollSlider(evsRef, 320)}
              className="absolute -right-3 top-1/2 -translate-y-1/2 z-10 w-9 h-9 bg-white border border-gray-200 shadow-md rounded-full flex items-center justify-center text-gray-700 hover:bg-gray-50 transition cursor-pointer"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </section>

      </main>
    </div>
  );
}