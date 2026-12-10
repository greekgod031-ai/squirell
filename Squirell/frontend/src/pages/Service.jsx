import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import {
  Wrench,
  MapPin,
  Crosshair,
  Navigation,
  Search,
  ExternalLink,
  Clock,
  Phone
} from 'lucide-react';

const LOCATION_STORAGE_KEY = 'squirrel_user_location';

// Future mein jab aapke service centres live honge, ya toh backend API (/api/service-centers/)
// se aayenge ya aap yahan directly add kar sakte hain:
// { id: 1, name: '...', address: '...', lat: 23.2599, lng: 77.4126, phone: '...', hours: '...' }
const SERVICE_CENTERS = [];

function calculateDistanceKm(lat1, lon1, lat2, lon2) {
  if (lat1 == null || lon1 == null || lat2 == null || lon2 == null) return null;
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(Number(lat2) - Number(lat1));
  const dLon = toRad(Number(lon2) - Number(lon1));
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(Number(lat1))) *
      Math.cos(toRad(Number(lat2))) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Number((R * c).toFixed(1));
}

export default function Service() {
  const [userLocation, setUserLocation] = useState(() => {
    try {
      const saved = localStorage.getItem(LOCATION_STORAGE_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [searchText, setSearchText] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState('');

  const [apiCenters, setApiCenters] = useState([]);
  const [selectedCenter, setSelectedCenter] = useState(null);

  const persistLocation = (loc) => {
    setUserLocation(loc);
    try {
      localStorage.setItem(LOCATION_STORAGE_KEY, JSON.stringify(loc));
    } catch {
      // Ignore storage errors
    }
    window.dispatchEvent(new CustomEvent('squirrel:locationChanged', { detail: loc }));
  };

  // Sync if user allowed location from startup popup
  useEffect(() => {
    const onLocationChanged = (e) => {
      if (e.detail) {
        setUserLocation(e.detail);
        setSelectedCenter(null);
      }
    };
    window.addEventListener('squirrel:locationChanged', onLocationChanged);
    return () => window.removeEventListener('squirrel:locationChanged', onLocationChanged);
  }, []);

  // Fetch real service centers from backend API when available
  useEffect(() => {
    axios
      .get('https://squirell-oucd.onrender.com/api/service-centers/')
      .then((res) => {
        const list = Array.isArray(res.data) ? res.data : res.data.results || [];
        setApiCenters(list);
      })
      .catch(() => {
        setApiCenters([]);
      });
  }, []);

  // All-India street / town / village / city / PIN code search
  useEffect(() => {
    const q = searchText.trim();
    if (q.length < 2) {
      setSuggestions([]);
      return;
    }

    const timer = setTimeout(async () => {
      try {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/search?format=jsonv2&countrycodes=in&addressdetails=1&limit=6&q=${encodeURIComponent(
            q
          )}`
        );
        const items = await res.json();
        if (!Array.isArray(items)) {
          setSuggestions([]);
          return;
        }

        const mapped = items.map((item) => {
          const addr = item.address || {};
          const streetOrArea =
            addr.road ||
            addr.neighbourhood ||
            addr.suburb ||
            addr.residential ||
            addr.village ||
            addr.town ||
            '';
          const cityOrTown =
            addr.city ||
            addr.town ||
            addr.village ||
            addr.state_district ||
            addr.county ||
            '';
          const state = addr.state || '';
          const title = streetOrArea || item.name || q;
          const fullLabel =
            streetOrArea && cityOrTown && streetOrArea !== cityOrTown
              ? `${streetOrArea}, ${cityOrTown}`
              : cityOrTown || title;

          return {
            lat: Number(item.lat),
            lng: Number(item.lon),
            title,
            subtitle: item.display_name || [cityOrTown, state].filter(Boolean).join(', '),
            fullLabel,
            city: cityOrTown || title,
            state
          };
        });

        setSuggestions(mapped);
      } catch {
        setSuggestions([]);
      }
    }, 350);

    return () => clearTimeout(timer);
  }, [searchText]);

  // Fetch Live GPS + Street/Town/City reverse geocoding across India
  const handleDetectLocation = () => {
    if (!navigator.geolocation) {
      setLocationError('Geolocation is not supported by your browser.');
      return;
    }

    setLocating(true);
    setLocationError('');

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;

        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`
          );
          const data = await res.json();
          const addr = data.address || {};

          const streetOrArea =
            addr.road ||
            addr.neighbourhood ||
            addr.suburb ||
            addr.residential ||
            addr.hamlet ||
            addr.village ||
            addr.town ||
            '';
          const cityOrTown =
            addr.city ||
            addr.town ||
            addr.village ||
            addr.municipality ||
            addr.county ||
            addr.state_district ||
            '';
          const state = addr.state || '';
          const title = streetOrArea || cityOrTown || 'Current Location';
          const fullLabel =
            streetOrArea && cityOrTown && streetOrArea !== cityOrTown
              ? `${streetOrArea}, ${cityOrTown}`
              : title;

          persistLocation({
            lat,
            lng,
            title,
            subtitle: [cityOrTown !== title ? cityOrTown : '', state].filter(Boolean).join(', '),
            fullLabel,
            city: cityOrTown || title,
            state
          });
          setSearchText('');
          setSuggestions([]);
          setSelectedCenter(null);
        } catch {
          persistLocation({
            lat,
            lng,
            title: 'Current Location',
            subtitle: `${lat.toFixed(4)}, ${lng.toFixed(4)}`,
            fullLabel: `${lat.toFixed(4)}, ${lng.toFixed(4)}`,
            city: '',
            state: ''
          });
        } finally {
          setLocating(false);
        }
      },
      (err) => {
        setLocating(false);
        if (err.code === 1) {
          setLocationError('Location permission denied. Allow location in browser settings or search your street/town below.');
        } else {
          setLocationError('Unable to fetch GPS. Search your city, town, or PIN code below.');
        }
      },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 }
    );
  };

  // Combine real service centers & sort nearest to user's GPS
  const nearestCenters = useMemo(() => {
    const all = [...apiCenters, ...SERVICE_CENTERS];
    const withDist = all.map((c) => {
      const dist = userLocation
        ? calculateDistanceKm(userLocation.lat, userLocation.lng, c.lat, c.lng)
        : null;
      return {
        ...c,
        distanceKm: dist,
        etaMins: dist != null ? Math.max(3, Math.round((dist / 28) * 60)) : null
      };
    });

    if (userLocation) {
      withDist.sort((a, b) => (a.distanceKm ?? 99999) - (b.distanceKm ?? 99999));
    }
    return withDist;
  }, [apiCenters, userLocation]);

  useEffect(() => {
    if (nearestCenters.length > 0 && !selectedCenter) {
      setSelectedCenter(nearestCenters[0]);
    }
  }, [nearestCenters, selectedCenter]);

  const mapEmbedUrl = useMemo(() => {
    if (selectedCenter && selectedCenter.lat && selectedCenter.lng) {
      if (userLocation) {
        return `https://maps.google.com/maps?saddr=${userLocation.lat},${userLocation.lng}&daddr=${selectedCenter.lat},${selectedCenter.lng}&output=embed`;
      }
      return `https://maps.google.com/maps?q=${selectedCenter.lat},${selectedCenter.lng}&z=15&output=embed`;
    }
    if (userLocation) {
      return `https://maps.google.com/maps?q=${userLocation.lat},${userLocation.lng}&z=15&output=embed`;
    }
    return '';
  }, [selectedCenter, userLocation]);

  const getDirectionsUrl = (center) => {
    if (userLocation) {
      return `https://www.google.com/maps/dir/?api=1&origin=${userLocation.lat},${userLocation.lng}&destination=${center.lat},${center.lng}&travelmode=driving`;
    }
    return `https://www.google.com/maps/dir/?api=1&destination=${center.lat},${center.lng}&travelmode=driving`;
  };

  return (
    <div className="min-h-[75vh] px-4 py-12 bg-slate-50">
      <div className="max-w-5xl mx-auto space-y-8">
        {/* TOP LOCATION PICKER BAR (ALL INDIA: METRO TO SMALL STREET/TOWN) */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Your Service Location</h2>
              <p className="text-xs text-slate-500">
                Fetch your live GPS or search any city, town, village, street, or PIN code across India
              </p>
            </div>

            <button
              onClick={handleDetectLocation}
              disabled={locating}
              className="inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-400 text-white text-xs sm:text-sm font-semibold px-4 py-2.5 rounded-xl transition cursor-pointer shrink-0"
            >
              <Crosshair className={`w-4 h-4 ${locating ? 'animate-spin' : ''}`} />
              <span>{locating ? 'Fetching GPS...' : 'Use Current GPS Location'}</span>
            </button>
          </div>

          {/* Search Input */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              placeholder="Search street, town, village, city, or PIN code..."
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-emerald-500 focus:bg-white transition"
            />

            {suggestions.length > 0 && (
              <div className="absolute left-0 right-0 top-12 z-30 bg-white border border-slate-200 rounded-xl shadow-lg overflow-hidden">
                {suggestions.map((item, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      persistLocation(item);
                      setSearchText('');
                      setSuggestions([]);
                      setSelectedCenter(null);
                    }}
                    className="w-full flex items-start gap-2.5 px-4 py-2.5 hover:bg-emerald-50 text-left border-b border-slate-100 last:border-0 cursor-pointer"
                  >
                    <MapPin className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-slate-900 truncate">{item.title}</div>
                      <div className="text-[11px] text-slate-500 truncate">{item.subtitle}</div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {userLocation && (
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-full">
              <MapPin className="w-3.5 h-3.5" />
              <span>
                Detected: <strong>{userLocation.fullLabel}</strong>
                {userLocation.subtitle ? ` (${userLocation.subtitle})` : ''}
              </span>
            </div>
          )}

          {locationError && (
            <p className="text-xs font-medium text-red-600 bg-red-50 border border-red-200 px-3.5 py-2 rounded-xl">
              {locationError}
            </p>
          )}
        </div>

        {/* WHEN REAL SERVICE CENTERS EXIST -> SHOW NEAREST LIST + NAVIGATION MAP */}
        {nearestCenters.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-5 space-y-3">
              {nearestCenters.map((center, idx) => {
                const isNearest = idx === 0 && center.distanceKm !== null;
                const isSelected = selectedCenter?.id === center.id;

                return (
                  <div
                    key={center.id}
                    onClick={() => setSelectedCenter(center)}
                    className={`bg-white rounded-2xl border p-5 transition cursor-pointer space-y-3 ${
                      isSelected
                        ? 'border-emerald-600 ring-1 ring-emerald-600 shadow-md'
                        : 'border-slate-200 hover:border-slate-300 shadow-sm'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        {isNearest && (
                          <span className="inline-block text-[10px] font-bold uppercase tracking-wider bg-emerald-600 text-white px-2.5 py-0.5 rounded-full mb-1">
                            Nearest Service Centre
                          </span>
                        )}
                        <h3 className="font-bold text-base text-slate-900">{center.name}</h3>
                        <p className="text-xs text-slate-500 mt-0.5">{center.address}</p>
                      </div>

                      {center.distanceKm !== null && (
                        <div className="text-right shrink-0 bg-emerald-50 px-2.5 py-1 rounded-lg">
                          <div className="text-xs font-extrabold text-emerald-700">
                            {center.distanceKm} km
                          </div>
                          <div className="text-[10px] text-slate-500">~{center.etaMins} mins</div>
                        </div>
                      )}
                    </div>

                    {(center.hours || center.phone) && (
                      <div className="flex flex-wrap gap-3 text-xs text-slate-500 pt-2 border-t border-slate-100">
                        {center.hours && (
                          <span className="flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5" /> {center.hours}
                          </span>
                        )}
                        {center.phone && (
                          <span className="flex items-center gap-1">
                            <Phone className="w-3.5 h-3.5" /> {center.phone}
                          </span>
                        )}
                      </div>
                    )}

                    <a
                      href={getDirectionsUrl(center)}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="w-full py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-xl flex items-center justify-center gap-2 transition"
                    >
                      <Navigation className="w-3.5 h-3.5" />
                      <span>Navigate on Google Maps</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                );
              })}
            </div>

            <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
              {mapEmbedUrl && (
                <iframe
                  title="Service Centre Navigation Map"
                  src={mapEmbedUrl}
                  className="w-full h-[460px] border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              )}
            </div>
          </div>
        ) : (
          /* NO SERVICE CENTRES YET -> CLEAN COMING SOON CARD + LIVE LOCATION MAP */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div
              className={`${
                mapEmbedUrl ? 'lg:col-span-5' : 'lg:col-span-12 max-w-md mx-auto w-full'
              } text-center bg-white border border-slate-200 rounded-2xl p-8 shadow-sm`}
            >
              <div className="w-14 h-14 mx-auto mb-5 rounded-full bg-emerald-50 flex items-center justify-center">
                <Wrench className="w-7 h-7 text-emerald-600" />
              </div>

              <h1 className="text-2xl font-bold text-slate-900 mb-2">
                {userLocation
                  ? `Coming Soon to ${userLocation.title}`
                  : 'Coming Soon to Your Location'}
              </h1>

              <p className="text-slate-600 text-sm leading-relaxed mb-6">
                Sorry for the inconvenience. Currently we are expanding our network of verified service centres and will be available in{' '}
                {userLocation ? <strong>{userLocation.fullLabel}</strong> : 'your location'} very soon.
              </p>

              <div className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-full mb-6">
                <MapPin className="w-3.5 h-3.5" />
                <span>
                  {userLocation ? `Saved: ${userLocation.fullLabel}` : 'Expanding across cities'}
                </span>
              </div>

              <div>
                <Link
                  to="/buy"
                  className="inline-block w-full py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-lg transition"
                >
                  Explore Vehicles to Buy
                </Link>
              </div>
            </div>

            {mapEmbedUrl && (
              <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
                <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-800">
                    Your Pinpointed Location: {userLocation.fullLabel}
                  </span>
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${userLocation.lat},${userLocation.lng}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-emerald-600 font-semibold hover:underline flex items-center gap-1"
                  >
                    Open Maps <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
                <iframe
                  title="User Location Map"
                  src={mapEmbedUrl}
                  className="w-full h-[360px] border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}