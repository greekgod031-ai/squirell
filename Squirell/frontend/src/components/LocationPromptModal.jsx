import React, { useState, useEffect } from 'react';
import { MapPin, Navigation, Search, X } from 'lucide-react';

const LOCATION_STORAGE_KEY = 'squirrel_user_location';
const PROMPT_DISMISSED_KEY = 'squirrel_location_prompt_dismissed';

export default function LocationPromptModal() {
  const [isOpen, setIsOpen] = useState(false);
  const [detecting, setDetecting] = useState(false);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);

  // Purana stale localStorage clear karke fresh session check karein
  useEffect(() => {
    try {
      localStorage.removeItem(LOCATION_STORAGE_KEY);
    } catch {
      // Ignore
    }

    const saved = sessionStorage.getItem(LOCATION_STORAGE_KEY);
    const dismissed = sessionStorage.getItem(PROMPT_DISMISSED_KEY);
    if (!saved && !dismissed) {
      const timer = setTimeout(() => setIsOpen(true), 400);
      return () => clearTimeout(timer);
    }
  }, []);

  // Top Navbar ke location button par click karne se popup kholne ke liye
  useEffect(() => {
    const handleOpen = () => {
      setError('');
      setQuery('');
      setResults([]);
      setIsOpen(true);
    };
    window.addEventListener('squirrel:openLocationModal', handleOpen);
    return () => window.removeEventListener('squirrel:openLocationModal', handleOpen);
  }, []);

  // All-India city / town / street / PIN search
  useEffect(() => {
    const clean = query.trim();
    if (clean.length < 2) {
      setResults([]);
      return;
    }

    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/search?format=jsonv2&countrycodes=in&addressdetails=1&limit=6&q=${encodeURIComponent(
            clean
          )}`
        );
        const items = await res.json();
        if (!Array.isArray(items)) {
          setResults([]);
          return;
        }

        const mapped = items.map((item) => {
          const addr = item.address || {};
          const streetOrArea =
            addr.suburb ||
            addr.neighbourhood ||
            addr.road ||
            addr.residential ||
            addr.hamlet ||
            '';
          const cityOrTown =
            addr.city ||
            addr.town ||
            addr.village ||
            addr.municipality ||
            addr.state_district ||
            addr.county ||
            '';
          const state = addr.state || '';
          const resolvedCity = cityOrTown || item.name || clean;
          const title = streetOrArea || resolvedCity;
          const fullLabel =
            streetOrArea && cityOrTown && streetOrArea !== cityOrTown
              ? `${streetOrArea}, ${cityOrTown}`
              : resolvedCity;

          return {
            lat: Number(item.lat),
            lng: Number(item.lon),
            title,
            subtitle: item.display_name || [cityOrTown, state].filter(Boolean).join(', '),
            fullLabel,
            city: resolvedCity,
            state
          };
        });

        setResults(mapped);
      } catch {
        setResults([]);
      } finally {
        setSearching(false);
      }
    }, 350);

    return () => clearTimeout(timer);
  }, [query]);

  if (!isOpen) return null;

  const saveAndClose = (loc) => {
    try {
      sessionStorage.setItem(LOCATION_STORAGE_KEY, JSON.stringify(loc));
      sessionStorage.removeItem(PROMPT_DISMISSED_KEY);
    } catch {
      // Ignore storage errors
    }
    window.dispatchEvent(new CustomEvent('squirrel:locationChanged', { detail: loc }));
    setIsOpen(false);
  };

  // Don't Allow dabane par location clear hokar wapas 'Select Location' ho jayegi
  const handleDontAllow = () => {
    try {
      localStorage.removeItem(LOCATION_STORAGE_KEY);
      sessionStorage.removeItem(LOCATION_STORAGE_KEY);
      sessionStorage.setItem(PROMPT_DISMISSED_KEY, 'true');
    } catch {
      // Ignore storage errors
    }
    window.dispatchEvent(new CustomEvent('squirrel:locationChanged', { detail: null }));
    setIsOpen(false);
  };

  const handleAllow = () => {
    if (!navigator.geolocation) {
      setError('Aapke browser mein GPS location supported nahi hai.');
      return;
    }

    setDetecting(true);
    setError('');

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;

        // 1. Primary: OpenStreetMap Nominatim (Metro cities se lekar small town/village/street tak)
        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`
          );
          if (res.ok) {
            const data = await res.json();
            const addr = data.address || {};

            const streetOrArea =
              addr.suburb ||
              addr.neighbourhood ||
              addr.road ||
              addr.residential ||
              addr.hamlet ||
              '';
            const cityOrTown =
              addr.city ||
              addr.town ||
              addr.village ||
              addr.municipality ||
              addr.state_district ||
              addr.county ||
              '';
            const state = addr.state || '';
            const resolvedCity = cityOrTown || streetOrArea;

            if (resolvedCity) {
              const title = streetOrArea || resolvedCity;
              const fullLabel =
                streetOrArea && cityOrTown && streetOrArea !== cityOrTown
                  ? `${streetOrArea}, ${cityOrTown}`
                  : resolvedCity;

              saveAndClose({
                lat,
                lng,
                title,
                subtitle: [cityOrTown !== title ? cityOrTown : '', state]
                  .filter(Boolean)
                  .join(', '),
                fullLabel,
                city: resolvedCity,
                state
              });
              setDetecting(false);
              return;
            }
          }
        } catch {
          // Backup geocoder par jayenge
        }

        // 2. Backup: BigDataCloud Reverse Geocode
        try {
          const backupRes = await fetch(
            `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lng}&localityLanguage=en`
          );
          const data = await backupRes.json();
          const area = data.locality || '';
          const city = data.city || data.principalSubdivision || '';
          const state = data.principalSubdivision || '';
          const resolvedCity = city || area || 'Current Location';

          saveAndClose({
            lat,
            lng,
            title: area || resolvedCity,
            subtitle: [city && city !== area ? city : '', state].filter(Boolean).join(', '),
            fullLabel: area && city && area !== city ? `${area}, ${city}` : resolvedCity,
            city: resolvedCity,
            state
          });
        } catch {
          saveAndClose({
            lat,
            lng,
            title: 'Current Location',
            subtitle: `${lat.toFixed(4)}, ${lng.toFixed(4)}`,
            fullLabel: `${lat.toFixed(4)}, ${lng.toFixed(4)}`,
            city: 'Current Location',
            state: ''
          });
        } finally {
          setDetecting(false);
        }
      },
      () => {
        setDetecting(false);
        setError('Location access denied hai. Neeche apna city, town, ya PIN search karein.');
      },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 0 }
    );
  };

  return (
    <div
      onClick={handleDontAllow}
      className="fixed inset-0 z-[9999] bg-black/55 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white border border-slate-200 rounded-2xl max-w-sm w-full p-6 shadow-2xl relative text-center space-y-4"
      >
        <button
          type="button"
          onClick={handleDontAllow}
          className="absolute right-4 top-4 w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-500 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="w-12 h-12 mx-auto rounded-full bg-emerald-50 flex items-center justify-center">
          <MapPin className="w-6 h-6 text-emerald-600" />
        </div>

        <h2 className="text-lg font-bold text-slate-900">
          Allow Squirrel to access your location?
        </h2>

        <p className="text-xs text-slate-600 leading-relaxed">
          We detect your city or town across India to show nearby service centres and accurate navigation.
        </p>

        {error && (
          <p className="text-xs text-red-600 bg-red-50 border border-red-200 px-3 py-2 rounded-lg">
            {error}
          </p>
        )}

        <div className="grid grid-cols-2 gap-3 pt-1">
          <button
            type="button"
            onClick={handleDontAllow}
            disabled={detecting}
            className="py-2.5 px-4 rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-700 text-xs font-semibold transition cursor-pointer"
          >
            Don&apos;t Allow
          </button>

          <button
            type="button"
            onClick={handleAllow}
            disabled={detecting}
            className="py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition cursor-pointer"
          >
            <Navigation className={`w-3.5 h-3.5 ${detecting ? 'animate-spin' : ''}`} />
            <span>{detecting ? 'Fetching...' : 'Allow'}</span>
          </button>
        </div>

        <div className="pt-2 border-t border-slate-100 text-left space-y-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              placeholder="Or search your city, town, or PIN..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-emerald-500 focus:bg-white"
            />
          </div>

          {searching && (
            <p className="text-[11px] text-slate-400 text-center py-1">Searching...</p>
          )}

          {!searching && results.length > 0 && (
            <div className="max-h-40 overflow-y-auto rounded-xl border border-slate-100 divide-y divide-slate-100">
              {results.map((item, idx) => (
                <button
                  type="button"
                  key={idx}
                  onClick={() => saveAndClose(item)}
                  className="w-full flex items-start gap-2 p-2.5 hover:bg-emerald-50 text-left cursor-pointer"
                >
                  <MapPin className="w-3.5 h-3.5 text-emerald-600 mt-0.5 shrink-0" />
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-slate-900 truncate">{item.city}</div>
                    <div className="text-[11px] text-slate-500 truncate">{item.subtitle}</div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}