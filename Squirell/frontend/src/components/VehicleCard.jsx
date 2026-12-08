import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Car } from 'lucide-react';

export default function VehicleCard({ vehicle }) {
  const navigate = useNavigate();

  if (!vehicle) return null;

  // Indian Currency Formatter (₹ Lakh / ₹ Cr)
  const formatPrice = (val) => {
    const num = Number(val || 0);
    if (num >= 10000000) {
      return `₹${(num / 10000000).toFixed(2)} Cr`;
    } else if (num >= 100000) {
      return `₹${(num / 100000).toFixed(2)} Lakh`;
    }
    return `₹${num.toLocaleString('en-IN')}`;
  };

  const getPriceRange = () => {
    const minP = formatPrice(vehicle.price);
    if (vehicle.max_price && Number(vehicle.max_price) > Number(vehicle.price)) {
      return `${minP} - ${formatPrice(vehicle.max_price)}*`;
    }
    return `${minP}*`;
  };

  // Image Fallback Selector
  const displayImage =
    vehicle.image_url ||
    vehicle.image ||
    (vehicle.images && vehicle.images.length > 0
      ? vehicle.images[0].image_url || vehicle.images[0].image
      : '');

  return (
    <div
      onClick={() => navigate(`/vehicle/${vehicle.id}`)}
      className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm hover:shadow-md transition-all duration-300 flex flex-col justify-between cursor-pointer group h-full"
    >
      {/* 1. Vehicle Image Stage */}
      <div className="relative w-full h-44 sm:h-48 flex items-center justify-center p-2 mb-3 bg-gray-50/70 rounded-xl overflow-hidden">
        {displayImage ? (
          <img
            src={displayImage}
            alt={vehicle.title}
            referrerPolicy="no-referrer"
            crossOrigin="anonymous"
            loading="lazy"
            className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="flex flex-col items-center justify-center text-gray-300">
            <Car className="w-12 h-12 mb-1 text-gray-300" />
            <span className="text-[11px] font-bold text-gray-400">NO IMAGE</span>
          </div>
        )}

        {/* Condition Tag (New / Pre-Owned) */}
        {vehicle.condition && (
          <span
            className={`absolute top-2 left-2 text-[10px] font-extrabold px-2 py-0.5 rounded-md uppercase tracking-wider ${
              vehicle.condition === 'NEW'
                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/60'
                : 'bg-amber-50 text-amber-700 border border-amber-200/60'
            }`}
          >
            {vehicle.condition}
          </span>
        )}
      </div>

      {/* 2. Card Content */}
      <div className="space-y-3 flex-1 flex flex-col justify-between">
        <div>
          {/* Category Pill & Seater */}
          <div className="flex items-center justify-between text-[11px] font-bold text-emerald-600 mb-1">
            <span className="uppercase tracking-wider">
              {vehicle.sub_category || (vehicle.fuel_type === 'ELECTRIC' ? 'BUDGET EV' : vehicle.body_type)}
            </span>
            <span className="text-gray-400 font-normal">
              {vehicle.seating_capacity || (vehicle.vehicle_type === '2W' ? '2 Seater' : '5 Seater')}
            </span>
          </div>

          {/* Title */}
          <h3 className="font-extrabold text-gray-900 text-base leading-snug group-hover:text-orange-600 transition-colors line-clamp-1">
            {vehicle.brand && !vehicle.title.toLowerCase().startsWith(vehicle.brand.toLowerCase())
              ? `${vehicle.brand} `
              : ''}
            {vehicle.title}
          </h3>

          {/* Price Range */}
          <div className="mt-2">
            <div className="text-base font-black text-gray-900 tracking-tight">
              {getPriceRange()}
            </div>
            <div className="text-[10px] text-gray-400 font-medium">
              Avg Ex-Showroom price
            </div>
          </div>
        </div>

        {/* 3. Specs Strip */}
        <div className="pt-2 border-t border-gray-100 flex items-center justify-between text-[11px] text-gray-500 font-medium">
          <span className="truncate max-w-[50%]">
            {vehicle.mileage || (vehicle.fuel_type === 'ELECTRIC' ? 'Electric Range' : 'N/A')}
          </span>
          <span className="truncate max-w-[50%] text-right text-gray-400">
            {vehicle.engine || vehicle.transmission || 'Automatic'}
          </span>
        </div>

        {/* 4. Action Button */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            navigate(`/vehicle/${vehicle.id}`);
          }}
          className="w-full mt-2 border border-orange-500 text-orange-600 hover:bg-orange-500 hover:text-white font-bold text-xs py-2.5 rounded-xl transition-all duration-200 text-center shadow-sm"
        >
          View Details & Offers
        </button>
      </div>
    </div>
  );
}