import React, { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  ChevronLeft,
  ChevronRight,
  Sparkles,
  ShieldCheck,
  Search,
  Fuel,
  Gauge,
  ArrowRight
} from 'lucide-react';
import { EXTRA_TWO_WHEELERS } from '../data/extraTwoWheelers';

export default function Home() {
  const navigate = useNavigate();
  const [cars, setCars] = useState([]);
  const [loadingCars, setLoadingCars] = useState(true);

  const carsScrollRef = useRef(null);
  const bikesScrollRef = useRef(null);

  // Fallback 4-wheelers data in case backend takes time to respond
  const fallbackCars = [
    {
      id: 'maruti-suzuki-fronx',
      brand: 'Maruti Suzuki',
      title: 'Fronx',
      fuel_type: 'PETROL',
      price: '6.95 Lakh',
      mileage: '21.5 kmpl',
      engine: '1.0L Turbo Boosterjet',
      image_url: 'https://imgd.aeplcdn.com/664x374/n/cw/ec/130583/fronx-exterior-right-front-three-quarter-109.jpeg'
    },
    {
      id: 'maruti-suzuki-ertiga',
      brand: 'Maruti Suzuki',
      title: 'Ertiga',
      fuel_type: 'PETROL',
      price: '8.69 Lakh',
      mileage: '20.5 kmpl',
      engine: '1.5L DualJet Hybrid',
      image_url: 'https://imgd.aeplcdn.com/664x374/n/cw/ec/107543/ertiga-exterior-right-front-three-quarter-3.jpeg'
    },
    {
      id: 'maruti-suzuki-wagon-r',
      brand: 'Maruti Suzuki',
      title: 'Wagon R',
      fuel_type: 'PETROL',
      price: '4.99 Lakh - ₹7.24 Lakh',
      mileage: '24.3 kmpl',
      engine: '1.2L K-Series DualJet',
      image_url: 'https://imgd.aeplcdn.com/664x374/n/cw/ec/112947/wagon-r-exterior-right-front-three-quarter-3.jpeg'
    },
    {
      id: 'maruti-suzuki-baleno',
      brand: 'Maruti Suzuki',
      title: 'Baleno',
      fuel_type: 'PETROL',
      price: '5.99 Lakh - ₹9.99 Lakh',
      mileage: '22.3 kmpl',
      engine: '1.2L DualJet',
      image_url: 'https://imgd.aeplcdn.com/664x374/n/cw/ec/102663/baleno-exterior-right-front-three-quarter-66.jpeg'
    },
    {
      id: 'maruti-suzuki-brezza',
      brand: 'Maruti Suzuki',
      title: 'Brezza',
      fuel_type: 'PETROL',
      price: '8.34 Lakh',
      mileage: '19.8 kmpl',
      engine: '1.5L K15C Smart Hybrid',
      image_url: 'https://imgd.aeplcdn.com/664x374/n/cw/ec/107543/brezza-exterior-right-front-three-quarter.jpeg'
    }
  ];

  useEffect(() => {
    axios
      .get('https://squirell-oucd.onrender.com/api/vehicles/')
      .then((res) => {
        if (res.data && res.data.length > 0) {
          const carList = res.data.filter((v) => v.vehicle_type !== '2W');
          setCars(carList.length > 0 ? carList : fallbackCars);
        } else {
          setCars(fallbackCars);
        }
        setLoadingCars(false);
      })
      .catch(() => {
        setCars(fallbackCars);
        setLoadingCars(false);
      });
  }, []);

  const scroll = (ref, direction) => {
    if (ref.current) {
      const scrollAmount = direction === 'left' ? -380 : 380;
      ref.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  const formatPriceDisplay = (v) => {
    if (v.price && v.max_price) {
      return `₹${(v.price / 100000).toFixed(2)} Lakh - ₹${(v.max_price / 100000).toFixed(2)} Lakh*`;
    }
    if (typeof v.price === 'number') {
      return `₹${(v.price / 100000).toFixed(2)} Lakh*`;
    }
    return `₹${v.price}*`;
  };

  return (
    <div className="min-h-screen bg-[#0e0f12] text-gray-100 font-sans pb-24">
      {/* HERO SECTION */}
      <section className="relative overflow-hidden pt-12 pb-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center space-y-4 max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-orange-500/10 border border-orange-500/20 text-orange-400 text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            Verified Bhopal Dealerships & Showroom Inventory
          </div>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-white leading-tight">
            Find Your Dream Ride at the <span className="text-orange-500">Right Price</span>
          </h1>
          <p className="text-sm sm:text-base text-gray-400">
            Compare on-road prices, check specs, calculate EMIs, and book verified cars, scooters, and bikes across Madhya Pradesh.
          </p>

          <div className="pt-4 flex justify-center gap-3">
            <button
              onClick={() => navigate('/buy')}
              className="bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs sm:text-sm px-6 py-3 rounded-xl transition shadow-lg shadow-orange-500/20 flex items-center gap-2"
            >
              Explore Full Showroom <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* POPULAR CARS CAROUSEL */}
      <section className="max-w-[1520px] mx-auto px-4 sm:px-6 lg:px-8 space-y-4 mb-14">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">Popular Cars</h2>
            <p className="text-xs text-gray-400">Explore top rated hatchbacks, sedans, and SUVs</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => scroll(carsScrollRef, 'left')}
              className="p-2 rounded-xl bg-gray-800/80 hover:bg-gray-700 text-gray-300 transition border border-gray-700/60"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => scroll(carsScrollRef, 'right')}
              className="p-2 rounded-xl bg-gray-800/80 hover:bg-gray-700 text-gray-300 transition border border-gray-700/60"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div
          ref={carsScrollRef}
          className="flex gap-5 overflow-x-auto no-scrollbar scroll-smooth pb-3"
        >
          {cars.map((car, idx) => (
            <div
              key={car.id || idx}
              onClick={() => navigate(`/vehicle/${car.id}`)}
              className="min-w-[280px] sm:min-w-[320px] bg-[#16171d] border border-gray-800/80 hover:border-orange-500/50 rounded-2xl p-5 flex flex-col justify-between cursor-pointer transition-all hover:-translate-y-1 group shadow-lg"
            >
              <div className="space-y-1">
                <span className="text-[10px] font-bold text-emerald-400 tracking-wider uppercase block">
                  NEW • {car.fuel_type || 'PETROL'}
                </span>
                <h3 className="font-bold text-white text-base group-hover:text-orange-400 transition truncate">
                  {car.brand} {car.title}
                </h3>
                <div className="pt-1">
                  <span className="text-sm font-black text-white block">
                    {typeof car.price === 'number' ? `₹${(car.price / 100000).toFixed(2)} Lakh*` : `₹${car.price}*`}
                  </span>
                  <span className="text-[10px] text-gray-500 block">Avg Ex-Showroom price</span>
                </div>
              </div>

              <div className="my-5 h-36 flex items-center justify-center p-2 rounded-xl bg-[#1d1f27] overflow-hidden">
                <img
                  src={car.image_url || car.image}
                  alt={car.title}
                  className="max-h-full max-w-full object-contain group-hover:scale-105 transition-transform duration-300"
                />
              </div>

              <div className="space-y-3 pt-2 border-t border-gray-800/80">
                <div className="flex justify-between items-center text-[11px] text-gray-400">
                  <span>{car.mileage || '20+ kmpl'}</span>
                  <span>{car.engine || 'Standard'}</span>
                </div>
                <div className="text-center text-xs font-bold text-orange-500 group-hover:text-orange-400">
                  View Details & Offers
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* POPULAR 2-WHEELERS CAROUSEL */}
      <section className="max-w-[1520px] mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">Popular 2-Wheelers</h2>
            <p className="text-xs text-gray-400">India's best-selling petrol scooters and commuter bikes</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => scroll(bikesScrollRef, 'left')}
              className="p-2 rounded-xl bg-gray-800/80 hover:bg-gray-700 text-gray-300 transition border border-gray-700/60"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => scroll(bikesScrollRef, 'right')}
              className="p-2 rounded-xl bg-gray-800/80 hover:bg-gray-700 text-gray-300 transition border border-gray-700/60"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div
          ref={bikesScrollRef}
          className="flex gap-5 overflow-x-auto no-scrollbar scroll-smooth pb-3"
        >
          {EXTRA_TWO_WHEELERS.map((bike) => (
            <div
              key={bike.id}
              onClick={() => navigate(`/vehicle/${bike.id}`)}
              className="min-w-[280px] sm:min-w-[320px] bg-[#16171d] border border-gray-800/80 hover:border-orange-500/50 rounded-2xl p-5 flex flex-col justify-between cursor-pointer transition-all hover:-translate-y-1 group shadow-lg"
            >
              <div className="space-y-1">
                <span className="text-[10px] font-bold text-emerald-400 tracking-wider uppercase block">
                  {bike.condition} • {bike.fuel_type} • {bike.body_type?.toUpperCase()}
                </span>
                <h3 className="font-bold text-white text-base group-hover:text-orange-400 transition truncate">
                  {bike.brand} {bike.title}
                </h3>
                <div className="pt-1">
                  <span className="text-sm font-black text-white block">
                    {formatPriceDisplay(bike)}
                  </span>
                  <span className="text-[10px] text-gray-500 block">Avg Ex-Showroom price</span>
                </div>
              </div>

              <div className="my-5 h-36 flex items-center justify-center p-2 rounded-xl bg-[#1d1f27] overflow-hidden">
                <img
                  src={bike.image_url}
                  alt={bike.title}
                  className="max-h-full max-w-full object-contain group-hover:scale-105 transition-transform duration-300"
                />
              </div>

              <div className="space-y-3 pt-2 border-t border-gray-800/80">
                <div className="flex justify-between items-center text-[11px] text-gray-400">
                  <span>{bike.mileage}</span>
                  <span>{bike.engine}</span>
                </div>
                <div className="text-center text-xs font-bold text-orange-500 group-hover:text-orange-400">
                  View Details & Offers
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* QUALITY PROMISE */}
      <section className="max-w-[1520px] mx-auto px-4 sm:px-6 lg:px-8 mt-16">
        <div className="rounded-3xl bg-gradient-to-r from-orange-500/10 via-orange-500/5 to-transparent border border-orange-500/20 p-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2 text-center md:text-left">
            <h3 className="text-lg sm:text-xl font-bold text-white flex items-center justify-center md:justify-start gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-400" />
              100% Genuine Pricing & Verified Bhopal Showrooms
            </h3>
            <p className="text-xs sm:text-sm text-gray-400 max-w-2xl">
              All vehicle prices, road tax breakdowns, and finance rates reflect authorized dealership quotes in Bhopal and Madhya Pradesh.
            </p>
          </div>
          <button
            onClick={() => navigate('/buy')}
            className="bg-white text-gray-950 font-bold text-xs sm:text-sm px-6 py-3 rounded-xl hover:bg-gray-100 transition whitespace-nowrap"
          >
            Browse All 2-Wheelers
          </button>
        </div>
      </section>
    </div>
  );
}