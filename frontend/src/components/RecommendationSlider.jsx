import React, { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function RecommendationSlider({
  vehicles = [],
  title = 'Popular Vehicles',
  subtitle = 'Trending vehicles with variant price ranges',
}) {
  const navigate = useNavigate();
  const scrollRef = useRef(null);
  const [activeTab, setActiveTab] = useState('ALL');

  // Body types dynamic list banata hai (SUV, Hatchback, Commuter, etc.)
  const categories = ['ALL', ...new Set(vehicles.map((v) => v.body_type).filter(Boolean))];

  // Tab filter
  const filteredVehicles =
    activeTab === 'ALL'
      ? vehicles
      : vehicles.filter((v) => v.body_type?.toLowerCase() === activeTab.toLowerCase());

  // Scroll controls (Left / Right)
  const handleScroll = (direction) => {
    if (scrollRef.current) {
      const scrollAmount = direction === 'left' ? -320 : 320;
      scrollRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  const formatPriceRange = (min, max) => {
    if (!min) return 'Price on Request';
    const minLakh = (min / 100000).toFixed(2);
    if (max && max > min) {
      const maxLakh = (max / 100000).toFixed(2);
      return `₹${minLakh} - ${maxLakh} Lakh*`;
    }
    return `₹${minLakh} Lakh*`;
  };

  if (!vehicles.length) return null;

  return (
    <div className="w-full my-6">
      {/* Header & Category Filter Tabs */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 tracking-tight">{title}</h2>
          {subtitle && <p className="text-sm text-gray-500 mt-1">{subtitle}</p>}
        </div>

        {categories.length > 2 && (
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveTab(cat)}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors ${
                  activeTab === cat
                    ? 'bg-gray-900 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Slider Carousel Container */}
      <div className="relative group">
        {/* Left Arrow Button */}
        <button
          onClick={() => handleScroll('left')}
          className="absolute -left-3 top-1/2 -translate-y-1/2 z-10 w-9 h-9 bg-white border border-gray-200 shadow-md rounded-full flex items-center justify-center hover:bg-gray-50 transition-all opacity-0 group-hover:opacity-100"
          aria-label="Scroll Left"
        >
          <ChevronLeft className="w-5 h-5 text-gray-700" />
        </button>

        {/* 1 Single Horizontal Row */}
        <div
          ref={scrollRef}
          className="flex gap-4 overflow-x-auto scroll-smooth py-2 px-1 scrollbar-none"
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
          {filteredVehicles.map((car) => {
            const cardImg =
              car.image_url ||
              car.image ||
              (car.gallery && car.gallery[0]?.image_url) ||
              '';

            return (
              <div
                key={car.id}
                onClick={() => navigate(`/vehicle/${car.id}`)}
                className="min-w-[270px] max-w-[270px] sm:min-w-[290px] sm:max-w-[290px] flex-shrink-0 bg-white border border-gray-200 rounded-xl overflow-hidden hover:shadow-lg transition-all cursor-pointer flex flex-col justify-between"
              >
                {/* Image Section */}
                <div className="w-full h-44 bg-neutral-100 flex items-center justify-center overflow-hidden">
                  {cardImg ? (
                    <img
                      src={cardImg}
                      alt={`${car.brand} ${car.title}`}
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                      loading="lazy"
                    />
                  ) : (
                    <span className="text-neutral-400 text-xs font-semibold uppercase tracking-wider">
                      No Image
                    </span>
                  )}
                </div>

                {/* Info Section */}
                <div className="p-4 flex flex-col flex-1 justify-between">
                  <div>
                    <span className="text-[11px] font-semibold tracking-wider text-emerald-600 uppercase">
                      {car.condition} • {car.fuel_type}
                    </span>
                    <h3 className="font-semibold text-gray-900 text-base line-clamp-1 mt-0.5">
                      {car.brand} {car.title}
                    </h3>
                    <p className="text-base font-bold text-gray-900 mt-1">
                      {formatPriceRange(car.price, car.max_price)}
                    </p>
                    <p className="text-[11px] text-gray-400">Avg Ex-Showroom price</p>

                    <div className="mt-3 pt-3 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">
                      <span>{car.mileage || 'Mileage N/A'}</span>
                      <span className="truncate max-w-[130px]">{car.engine || car.power}</span>
                    </div>
                  </div>

                  <button className="w-full mt-4 py-2 text-xs font-semibold text-orange-600 border border-orange-500 rounded-lg hover:bg-orange-50 transition-colors">
                    View Details & Offers
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Right Arrow Button */}
        <button
          onClick={() => handleScroll('right')}
          className="absolute -right-3 top-1/2 -translate-y-1/2 z-10 w-9 h-9 bg-white border border-gray-200 shadow-md rounded-full flex items-center justify-center hover:bg-gray-50 transition-all opacity-0 group-hover:opacity-100"
          aria-label="Scroll Right"
        >
          <ChevronRight className="w-5 h-5 text-gray-700" />
        </button>
      </div>
    </div>
  );
}