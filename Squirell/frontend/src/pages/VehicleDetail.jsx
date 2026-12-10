import React, { useEffect, useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  ArrowLeft,
  MapPin,
  Car,
  Calculator,
  Camera,
  Sparkles,
  ShieldCheck,
  Layers,
  Info,
  Zap,
  Gauge,
  Battery
} from 'lucide-react';
import {
  EXTRA_TWO_WHEELERS,
  EXTRA_EV_TWO_WHEELERS,
  resolveVehicleImage
} from '../data/extraTwoWheelers';

export default function VehicleDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [vehicle, setVehicle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState('');
  const [selectedVariant, setSelectedVariant] = useState(null);
  const [showOfferSuccess, setShowOfferSuccess] = useState(false);

  // EMI States
  const [downPayment, setDownPayment] = useState(0);
  const [tenureYears, setTenureYears] = useState(5);
  const [interestRate, setInterestRate] = useState(9.5);

  useEffect(() => {
    setLoading(true);

    // 1. Check local petrol & electric 2-wheelers first
    const allLocalVehicles = [...EXTRA_TWO_WHEELERS, ...EXTRA_EV_TWO_WHEELERS];
    const localVehicle = allLocalVehicles.find(
      (v) => String(v.id).toLowerCase() === String(id).toLowerCase()
    );

    if (localVehicle) {
      setVehicle(localVehicle);
      setSelectedImage(resolveVehicleImage(localVehicle));
      if (localVehicle.variants && localVehicle.variants.length > 0) {
        setSelectedVariant(localVehicle.variants[0]);
      }
      const price = Number(localVehicle.price || 0);
      setDownPayment(Math.round(price * 0.2));
      setLoading(false);
      return;
    }

    // 2. Fetch from Render backend for database vehicles
    axios
      .get(`https://squirell-oucd.onrender.com/api/vehicles/${id}/`)
      .then((res) => {
        setVehicle(res.data);
        const mainImg =
          resolveVehicleImage(res.data) ||
          (res.data.images && res.data.images.length > 0
            ? res.data.images[0].image_url || res.data.images[0].image
            : '');
        setSelectedImage(mainImg);

        if (res.data.variants && res.data.variants.length > 0) {
          setSelectedVariant(res.data.variants[0]);
        }

        const price = Number(res.data.price || 0);
        setDownPayment(Math.round(price * 0.2));
        setLoading(false);
      })
      .catch((err) => {
        console.error('Error fetching vehicle details:', err);
        setVehicle(null);
        setLoading(false);
      });
  }, [id]);

  const parsePrice = (priceStr, fallback) => {
    if (!priceStr) return fallback;
    if (typeof priceStr === 'number') return priceStr;
    const clean = priceStr.replace(/[^0-9.]/g, '');
    const num = parseFloat(clean);
    if (isNaN(num)) return fallback;
    if (priceStr.toLowerCase().includes('cr')) return Math.round(num * 10000000);
    if (priceStr.toLowerCase().includes('lakh')) return Math.round(num * 100000);
    return Math.round(num);
  };

  const activeBasePrice = useMemo(() => {
    if (!vehicle) return 0;
    if (selectedVariant && selectedVariant.price) {
      return parsePrice(selectedVariant.price, Number(vehicle.price || 0));
    }
    return Number(vehicle.price || 0);
  }, [vehicle, selectedVariant]);

  useEffect(() => {
    if (activeBasePrice > 0) {
      setDownPayment(Math.round(activeBasePrice * 0.2));
    }
  }, [activeBasePrice]);

  const availableColors = useMemo(() => {
    if (!vehicle) return [];
    if (vehicle.colors && vehicle.colors.length > 0) return vehicle.colors;

    return [
      { name: 'Pure White', hex: '#F8FAFC' },
      { name: 'Metallic Grey', hex: '#4B5563' },
      { name: 'Midnight Black', hex: '#111827' },
      { name: 'Crimson Red', hex: '#DC2626' }
    ];
  }, [vehicle]);

  const variantsList = useMemo(() => {
    if (!vehicle) return [];
    if (vehicle.variants && vehicle.variants.length > 0) return vehicle.variants;

    const p = Number(vehicle.price || 0);
    return [
      { name: 'Standard (Base Model)', price: `₹${(p / 100000).toFixed(2)} Lakh`, features: 'Drum Brakes, Standard Features' },
      { name: 'Plus (Mid Model)', price: `₹${((p * 1.08) / 100000).toFixed(2)} Lakh`, features: 'Alloy Wheels, Modern Cluster' },
      { name: 'Pro (Top Model)', price: `₹${((p * 1.15) / 100000).toFixed(2)} Lakh`, features: 'Disc Brake, Connected Bluetooth' }
    ];
  }, [vehicle]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 text-gray-500 font-semibold">
        Loading showroom view...
      </div>
    );
  }

  if (!vehicle) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 space-y-4">
        <p className="text-gray-600 font-semibold">Vehicle not found.</p>
        <button
          onClick={() => navigate(-1)}
          className="bg-orange-500 hover:bg-orange-600 text-white px-5 py-2 rounded-xl text-sm font-bold transition"
        >
          Go Back
        </button>
      </div>
    );
  }

  const isElectric = vehicle.fuel_type === 'ELECTRIC';
  const rtoTax = isElectric ? Math.round(activeBasePrice * 0.01) : Math.round(activeBasePrice * 0.08);
  const insurance = Math.round(activeBasePrice * 0.038);
  const fastagCess = vehicle.vehicle_type === '2W' ? 0 : 2500;
  const totalOnRoad = activeBasePrice + rtoTax + insurance + fastagCess;

  const formatCurrency = (amt) => `₹${Number(amt || 0).toLocaleString('en-IN')}`;

  const loanAmount = Math.max(0, activeBasePrice - downPayment);
  const totalMonths = tenureYears * 12;
  const monthlyRate = interestRate / 12 / 100;
  const monthlyEmi =
    monthlyRate > 0 && totalMonths > 0 && loanAmount > 0
      ? Math.round(
          (loanAmount * monthlyRate * Math.pow(1 + monthlyRate, totalMonths)) /
            (Math.pow(1 + monthlyRate, totalMonths) - 1)
        )
      : 0;

  const totalPayable = monthlyEmi * totalMonths;
  const totalInterest = Math.max(0, totalPayable - loanAmount);

  const cleanTitle = vehicle.title
    ? vehicle.title.split('#')[0].replace(/Creative|ZXi Plus|Z8L|Top M Disc|Fearless Plus/gi, '').trim()
    : '';

  const studioImage = selectedImage || resolveVehicleImage(vehicle);

  return (
    <div className="min-h-screen bg-[#f8fafc] text-gray-800 font-sans pb-20">
      <main className="max-w-[1520px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-10">
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-2 text-xs font-bold text-gray-600 hover:text-gray-900 bg-white border border-gray-200 px-4 py-2 rounded-xl hover:bg-gray-50 transition shadow-xs"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Showroom</span>
        </button>

        {/* HERO SECTION */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT COLUMN */}
          <div className="lg:col-span-7 xl:col-span-7 space-y-6">
            {studioImage ? (
              <div className="bg-white rounded-3xl border border-gray-100 p-8 flex flex-col items-center justify-between min-h-[460px] sm:min-h-[520px] shadow-xs relative overflow-hidden">
                <div className="w-full flex items-center justify-between text-xs font-bold text-gray-400">
                  <span className="flex items-center gap-1.5 bg-gray-50 px-3 py-1.5 rounded-lg border border-gray-100">
                    <Camera className="w-4 h-4 text-gray-500" />
                    {vehicle.brand} {cleanTitle}
                  </span>
                  <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-lg border border-emerald-100">
                    Verified Studio View
                  </span>
                </div>

                <div className="w-full flex-1 flex items-center justify-center p-4 my-auto">
                  <img
                    src={studioImage}
                    alt={cleanTitle}
                    className="w-full max-h-[380px] object-contain"
                  />
                </div>
              </div>
            ) : (
              /* Full Technical Dossier Card for EV 2-Wheelers without image */
              <div className="bg-white rounded-3xl border border-emerald-100 p-7 sm:p-8 shadow-xs space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-lg border border-emerald-200/70">
                    <Zap className="w-4 h-4 fill-emerald-600" />
                    {vehicle.body_type || 'Electric 2-Wheeler'} • Technical Dossier
                  </span>
                  <span className="text-xs font-bold text-gray-500 bg-gray-50 px-3 py-1.5 rounded-lg border border-gray-100">
                    Zero Tailpipe Emissions
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="p-4 rounded-2xl bg-emerald-50/60 border border-emerald-100 space-y-1">
                    <span className="text-xs font-semibold text-emerald-700 flex items-center gap-1.5">
                      <Battery className="w-4 h-4" /> Claimed Range
                    </span>
                    <div className="text-xl font-black text-gray-900">
                      {(vehicle.mileage || 'N/A').replace(' (Claimed Range)', '')}
                    </div>
                    <p className="text-[11px] text-gray-500">IDC Certified Range</p>
                  </div>

                  <div className="p-4 rounded-2xl bg-orange-50/60 border border-orange-100 space-y-1">
                    <span className="text-xs font-semibold text-orange-700 flex items-center gap-1.5">
                      <Gauge className="w-4 h-4" /> Top Speed
                    </span>
                    <div className="text-xl font-black text-gray-900">
                      {vehicle.top_speed || '85 km/h'}
                    </div>
                    <p className="text-[11px] text-gray-500">Sport / Warp Mode</p>
                  </div>

                  <div className="p-4 rounded-2xl bg-blue-50/60 border border-blue-100 space-y-1">
                    <span className="text-xs font-semibold text-blue-700 flex items-center gap-1.5">
                      <Zap className="w-4 h-4" /> Battery Pack
                    </span>
                    <div className="text-xl font-black text-gray-900">
                      {vehicle.battery || 'Li-ion Pack'}
                    </div>
                    <p className="text-[11px] text-gray-500">
                      {vehicle.charging_time || 'Fast Charge Ready'}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* KEY SPECIFICATIONS */}
            <div className="bg-white rounded-3xl border border-gray-100 p-6 sm:p-7 shadow-xs space-y-4">
              <h2 className="text-lg font-black text-gray-900 tracking-tight">Key Specifications</h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
                <div className="p-3.5 rounded-2xl bg-gray-50 border border-gray-100 space-y-1">
                  <span className="text-gray-400 font-medium block">Engine / Motor</span>
                  <span className="font-bold text-gray-900 text-sm block truncate">
                    {vehicle.engine || 'Standard'}
                  </span>
                </div>
                <div className="p-3.5 rounded-2xl bg-gray-50 border border-gray-100 space-y-1">
                  <span className="text-gray-400 font-medium block">Mileage / Range</span>
                  <span className="font-bold text-gray-900 text-sm block truncate">
                    {vehicle.mileage || 'N/A'}
                  </span>
                </div>
                <div className="p-3.5 rounded-2xl bg-gray-50 border border-gray-100 space-y-1">
                  <span className="text-gray-400 font-medium block">Transmission</span>
                  <span className="font-bold text-gray-900 text-sm block truncate">
                    {vehicle.transmission || 'Automatic'}
                  </span>
                </div>
                <div className="p-3.5 rounded-2xl bg-gray-50 border border-gray-100 space-y-1">
                  <span className="text-gray-400 font-medium block">Seating Capacity</span>
                  <span className="font-bold text-gray-900 text-sm block truncate">
                    {vehicle.seating_capacity || '2 Seater'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN */}
          <div className="lg:col-span-5 xl:col-span-5 space-y-6 lg:sticky lg:top-6">
            <div className="bg-white rounded-3xl border border-gray-100 p-6 sm:p-7 shadow-xs space-y-5">
              <div>
                <span className="text-[11px] font-bold text-emerald-600 tracking-wider uppercase block mb-1">
                  {vehicle.condition || 'NEW'} • {vehicle.fuel_type} • {vehicle.sub_category || vehicle.body_type}
                </span>
                <h1 className="text-2xl sm:text-3xl font-black text-gray-900">
                  {vehicle.brand} {cleanTitle}
                </h1>
                <div className="flex items-center gap-1.5 text-xs text-gray-400 mt-1">
                  <MapPin className="w-3.5 h-3.5 text-gray-400" />
                  <span>{vehicle.city || 'Bhopal'}, {vehicle.state || 'Madhya Pradesh'}</span>
                </div>
              </div>

              {/* 1. TRIM SELECTOR */}
              <div className="bg-orange-50/50 border border-orange-100 rounded-2xl p-4 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-gray-900 flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5 text-orange-600" />
                    Select Variant / Trim
                  </span>
                  <span className="text-[11px] font-extrabold text-orange-600">
                    {variantsList.length} Options
                  </span>
                </div>

                <div className="space-y-2 pt-1 max-h-48 overflow-y-auto pr-1">
                  {variantsList.map((v, i) => {
                    const isSelected = selectedVariant?.name === v.name;
                    return (
                      <div
                        key={i}
                        onClick={() => setSelectedVariant(v)}
                        className={`p-3 rounded-xl border text-xs cursor-pointer transition-all flex items-center justify-between ${
                          isSelected
                            ? 'bg-white border-orange-500 shadow-xs ring-1 ring-orange-500'
                            : 'bg-white/60 border-gray-200 hover:bg-white'
                        }`}
                      >
                        <div className="space-y-0.5">
                          <div className="font-bold text-gray-900 flex items-center gap-1.5">
                            <span>{v.name}</span>
                            {isSelected && (
                              <span className="text-[10px] bg-orange-500 text-white px-1.5 py-0.2 rounded font-semibold">
                                Selected
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-gray-500 line-clamp-1">{v.features}</p>
                        </div>
                        <span className="font-black text-gray-900 whitespace-nowrap ml-2">
                          {v.price}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 2. AVAILABLE COLOURS */}
              <div className="bg-gray-50/80 border border-gray-200/80 rounded-2xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-gray-900 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-orange-500" />
                    Available Colours
                  </span>
                  <span className="text-xs font-bold text-gray-600 bg-white px-2 py-0.5 rounded-md border border-gray-200">
                    {availableColors.length} Factory Shades
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  {availableColors.map((col, idx) => (
                    <div
                      key={idx}
                      className="flex items-center gap-1.5 bg-white px-2.5 py-1 rounded-lg border border-gray-200/90 shadow-2xs"
                    >
                      <span
                        className="w-3 h-3 rounded-full border border-gray-300 shrink-0"
                        style={{ backgroundColor: col.hex }}
                      />
                      <span className="text-xs font-semibold text-gray-700">{col.name}</span>
                    </div>
                  ))}
                </div>

                <p className="text-[11px] text-gray-500 flex items-center gap-1 pt-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  All color options available for booking across Bhopal dealerships.
                </p>
              </div>

              {/* Price Details with Location Disclaimer */}
              <div className="border-t border-b border-gray-100 py-3 space-y-1.5">
                <div className="flex items-center justify-between text-xs text-gray-400 font-medium">
                  <span>Ex-Showroom Price</span>
                  <span className="text-gray-600 font-semibold">{selectedVariant?.name || 'Base Trim'}</span>
                </div>
                <div className="text-2xl font-black text-gray-900">
                  {formatCurrency(activeBasePrice)}*
                </div>
                <div className="flex items-center gap-1 text-[11px] text-amber-700 bg-amber-50/80 px-2.5 py-1 rounded-lg border border-amber-200/60 font-medium">
                  <Info className="w-3.5 h-3.5 shrink-0 text-amber-600" />
                  <span>*Price may vary as per location, dealership, and state taxes.</span>
                </div>
              </div>

              {/* On-Road Summary with Location Note */}
              <div className="bg-gray-50/80 rounded-2xl p-4 space-y-3 text-xs">
                <div className="font-bold text-gray-900 text-sm flex items-center justify-between">
                  <span>On-Road Price Breakdown</span>
                  <span className="text-[10px] font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md">
                    Bhopal (MP)
                  </span>
                </div>

                <div className="space-y-2 pt-1 text-gray-600">
                  <div className="flex justify-between">
                    <span>Ex-Showroom Price</span>
                    <span className="font-semibold text-gray-900">{formatCurrency(activeBasePrice)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>RTO & Registration (MP)</span>
                    <span className="font-semibold text-gray-900">{formatCurrency(rtoTax)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Comprehensive Insurance (1+4 Yr)</span>
                    <span className="font-semibold text-gray-900">{formatCurrency(insurance)}</span>
                  </div>
                  {fastagCess > 0 && (
                    <div className="flex justify-between">
                      <span>FASTag & Municipal Cess</span>
                      <span className="font-semibold text-gray-900">{formatCurrency(fastagCess)}</span>
                    </div>
                  )}
                </div>

                <div className="pt-3 border-t border-gray-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <span className="text-[10px] text-gray-400 block font-medium">Estimated On-Road</span>
                    <span className="text-lg font-black text-orange-600">
                      {formatCurrency(totalOnRoad)}*
                    </span>
                    <span className="text-[10px] text-gray-400 block font-normal">
                      (Final on-road price may vary by location & RTO district)
                    </span>
                  </div>
                  <button
                    onClick={() => setShowOfferSuccess(true)}
                    className="bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs px-5 py-2.5 rounded-xl transition shadow-md shadow-orange-500/20"
                  >
                    Get Dealer Offers
                  </button>
                </div>
              </div>

              {showOfferSuccess && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-700 font-semibold flex items-center justify-between">
                  <span>Inquiry registered for Bhopal authorized dealers!</span>
                  <button onClick={() => setShowOfferSuccess(false)} className="text-emerald-900 font-bold ml-2">✕</button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* EMI CALCULATOR */}
        <section className="bg-white rounded-3xl border border-gray-100 p-6 sm:p-8 shadow-xs space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-gray-100 pb-4">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-orange-600 bg-orange-50 px-2.5 py-0.5 rounded-full mb-1">
                <Calculator className="w-3.5 h-3.5" /> Finance Planner
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-gray-900 tracking-tight">
                EMI Calculator for {vehicle.brand} {cleanTitle} ({selectedVariant?.name || 'Selected Trim'})
              </h2>
            </div>
            <p className="text-xs text-gray-400">Live rate updates based on selected variant</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="space-y-2">
                <div className="flex justify-between items-center text-xs font-bold text-gray-700">
                  <span>Down Payment</span>
                  <span className="text-orange-600 font-extrabold text-sm">
                    {formatCurrency(downPayment)}
                    <span className="text-gray-400 font-normal text-xs ml-1">
                      ({activeBasePrice > 0 ? Math.round((downPayment / activeBasePrice) * 100) : 0}%)
                    </span>
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={activeBasePrice}
                  step={2000}
                  value={downPayment}
                  onChange={(e) => setDownPayment(Number(e.target.value))}
                  className="w-full accent-orange-500 cursor-pointer"
                />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between items-center text-xs font-bold text-gray-700">
                  <span>Loan Tenure</span>
                  <span className="text-orange-600 font-extrabold text-sm">
                    {tenureYears} Years ({tenureYears * 12} Months)
                  </span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={7}
                  step={1}
                  value={tenureYears}
                  onChange={(e) => setTenureYears(Number(e.target.value))}
                  className="w-full accent-orange-500 cursor-pointer"
                />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between items-center text-xs font-bold text-gray-700">
                  <span>Bank Interest Rate (p.a.)</span>
                  <span className="text-orange-600 font-extrabold text-sm">{interestRate}%</span>
                </div>
                <input
                  type="range"
                  min={7.5}
                  max={15.0}
                  step={0.25}
                  value={interestRate}
                  onChange={(e) => setInterestRate(Number(e.target.value))}
                  className="w-full accent-orange-500 cursor-pointer"
                />
              </div>
            </div>

            <div className="lg:col-span-5 bg-gradient-to-br from-gray-900 to-gray-800 text-white rounded-2xl p-6 space-y-5 shadow-lg">
              <div>
                <span className="text-xs text-gray-400 font-medium block">Monthly Instalment</span>
                <div className="text-3xl font-black text-orange-400 mt-1">
                  {formatCurrency(monthlyEmi)}
                  <span className="text-xs font-normal text-gray-300"> / month</span>
                </div>
              </div>

              <div className="divide-y divide-gray-700/60 text-xs text-gray-300 pt-1 space-y-2.5">
                <div className="flex justify-between pt-2">
                  <span className="text-gray-400">Total Principal Loan:</span>
                  <span className="font-bold text-white">{formatCurrency(loanAmount)}</span>
                </div>
                <div className="flex justify-between pt-2">
                  <span className="text-gray-400">Total Interest:</span>
                  <span className="font-bold text-white">{formatCurrency(totalInterest)}</span>
                </div>
                <div className="flex justify-between pt-2">
                  <span className="text-gray-400">Total Amount:</span>
                  <span className="font-bold text-orange-400">{formatCurrency(totalPayable)}</span>
                </div>
              </div>

              <button
                onClick={() => setShowOfferSuccess(true)}
                className="w-full bg-orange-500 hover:bg-orange-600 text-white font-bold py-2.5 rounded-xl text-xs transition shadow-md shadow-orange-500/20"
              >
                Apply for Loan on {selectedVariant?.name || 'Selected Trim'}
              </button>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}