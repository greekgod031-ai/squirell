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
  AlertCircle
} from 'lucide-react';
import {
  getSavedLocation,
  saveUserLocation,
  detectHighAccuracyGps,
  searchIndiaLocations,
  calculateDistanceKm,
  estimateEtaMins
} from '../utils/locationService';

// Future mein jab service centres add honge, backend (/api/service-centers/) ya yahan se load honge:
const SERVICE_CENTERS = [];

export default function Service() {
  const [userLocation, setUserLocation] = useState(() => getSavedLocation());
  const [searchText, setSearchText] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [locating, setLocating] = useState(false);
  const [gpsStatus, setGpsStatus] = useState('Use Current GPS Location');
  const [locationError, setLocationError] = useState('');

  const [apiCenters, setApiCenters] = useState([]);
  const [selectedCenter, setSelectedCenter] = useState(null);

  useEffect(() => {
    const onLocationChanged = (e) => {
      const loc = e && 'detail' in e ? e.detail : null;
      setUserLocation(loc);
      setSelectedCenter(null);
    };
    window.addEventListener('squirrel:locationChanged', onLocationChanged);
    return () => window.removeEventListener('squirrel:locationChanged', onLocationChanged);
  }, []);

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

  useEffect(() => {
    if (searchText.trim().length < 2) {
      setSuggestions([]);
      return;
    }

    const timer = setTimeout(async () => {
      try {
        const list = await searchIndiaLocations(searchText);
        setSuggestions(list);
      } catch {
        setSuggestions([]);
      }
    }, 350);

    return () => clearTimeout(timer);
  }, [searchText]);

  const handleDetectLocation = async () => {
    setLocating(true);
    setLocationError('');
    try {
      const loc = await detectHighAccuracyGps((msg) => setGpsStatus(msg));
      setUserLocation(loc);
      setSearchText('');
      setSuggestions([]);
      setSelectedCenter(null);
    } catch (err) {
      setLocationError(err.message);
    } finally {
      setLocating(false);
      setGpsStatus('Use Current GPS Location');
    }
  };

  // Nearest service centres sorted by exact GPS distance
  const nearestCenters = useMemo(() => {
    const all = [...apiCenters, ...SERVICE_CENTERS];
    const withDist = all.map((c) => {
      const dist = userLocation
        ? calculateDistanceKm(userLocation.lat, userLocation.lng, c.lat, c.lng)
        : null;
      return {
        ...c,
        distanceKm: dist,
        etaMins: estimateEtaMins(dist)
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
      return `https://maps.google.com/maps?q=${userLocation.lat},${userLocation.lng}&z=16&output=embed`;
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
        {/* TOP GPS & PAN-INDIA LOCATION BAR */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Your Service Location</h2>
              <p className="text-xs text-slate-500">
                Lock your exact GPS location or search any street, town, village, city, or PIN code in India
              </p>
            </div>

            <button
              onClick={handleDetectLocation}
              disabled={locating}
              className="inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-400 text-white text-xs sm:text-sm font-semibold px-4 py-2.5 rounded-xl transition cursor-pointer shrink-0"
            >
              <Crosshair className={`w-4 h-4 ${locating ? 'animate-spin' : ''}`} />
              <span>{locating ? gpsStatus : 'Use Current GPS Location'}</span>
            </button>
          </div>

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
                      saveUserLocation(item);
                      setUserLocation(item);
                      setSearchText('');
                      setSuggestions([]);
                      setSelectedCenter(null);
                    }}
                    className="w-full flex items-start gap-2.5 px-4 py-2.5 hover:bg-emerald-50 text-left border-b border-slate-100 last:border-0 cursor-pointer"
                  >
                    <MapPin className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-slate-900 truncate">
                        {item.title}{item.state ? `, ${item.state}` : ''}
                      </div>
                      <div className="text-[11px] text-slate-500 truncate">{item.subtitle}</div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {userLocation && (
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-full">
                  <MapPin className="w-3.5 h-3.5" />
                  <span>
                    Detected: <strong>{userLocation.fullLabel}</strong>
                    {userLocation.state ? `, ${userLocation.state}` : ''}
                  </span>
                </div>

                {userLocation.accuracy && (
                  <span className="text-[11px] font-medium text-slate-500 bg-slate-100 px-2.5 py-1 rounded-full">
                    GPS Accuracy: ±{userLocation.accuracy}m
                  </span>
                )}
              </div>

              {userLocation.isApproximate && (
                <div className="text-xs text-amber-800 bg-amber-50 border border-amber-200 px-3.5 py-2 rounded-xl flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <span>
                    Approximate network location detected (device without GPS chip). Search your exact street or city above if needed.
                  </span>
                </div>
              )}
            </div>
          )}

          {locationError && (
            <p className="text-xs font-medium text-red-600 bg-red-50 border border-red-200 px-3.5 py-2 rounded-xl">
              {locationError}
            </p>
          )}
        </div>

        {/* WHEN REAL SERVICE CENTRES ARE AVAILABLE -> SHOW NEAREST LIST + DIRECTIONS MAP */}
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

                    <a
                      href={getDirectionsUrl(center)}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="w-full py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-xl flex items-center justify-center gap-2 transition"
                    >
                      <Navigation className="w-3.5 h-3.5" />
                      <span>Get Directions</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                );
              })}
            </div>

            <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
              {mapEmbedUrl && (
                <iframe
                  title="Service Centre Route Map"
                  src={mapEmbedUrl}
                  className="w-full h-[460px] border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              )}
            </div>
          </div>
        ) : (
          /* ZERO SERVICE CENTRES YET -> COMING SOON + LIVE PINPOINTED MAP */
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
                  ? `Coming Soon to ${userLocation.city || userLocation.title}`
                  : 'Coming Soon to Your Location'}
              </h1>

              <p className="text-slate-600 text-sm leading-relaxed mb-6">
                Sorry for the inconvenience. Currently we are expanding our network of verified service centres and will be available in{' '}
                {userLocation ? (
                  <strong>
                    {userLocation.fullLabel}
                    {userLocation.state ? `, ${userLocation.state}` : ''}
                  </strong>
                ) : (
                  'your location'
                )}{' '}
                very soon.
              </p>

              <div className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-full mb-6">
                <MapPin className="w-3.5 h-3.5" />
                <span>
                  {userLocation
                    ? `Saved: ${userLocation.city || userLocation.title}${
                        userLocation.state ? `, ${userLocation.state}` : ''
                      }`
                    : 'Expanding across cities'}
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