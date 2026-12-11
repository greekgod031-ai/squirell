import React, { useState, useEffect } from 'react';
import { MapPin, Navigation, Search, X, AlertCircle } from 'lucide-react';
import {
  LOCATION_STORAGE_KEY,
  PROMPT_DISMISSED_KEY,
  getSavedLocation,
  saveUserLocation,
  clearUserLocation,
  detectHighAccuracyGps,
  searchIndiaLocations
} from '../utils/locationService';

export default function LocationPromptModal() {
  const [isOpen, setIsOpen] = useState(false);
  const [detecting, setDetecting] = useState(false);
  const [statusText, setStatusText] = useState('Allow');
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    try {
      localStorage.removeItem(LOCATION_STORAGE_KEY);
    } catch {
      // Ignore
    }

    const saved = getSavedLocation();
    const dismissed = sessionStorage.getItem(PROMPT_DISMISSED_KEY);
    if (!saved && !dismissed) {
      const timer = setTimeout(() => setIsOpen(true), 400);
      return () => clearTimeout(timer);
    }
  }, []);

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

  useEffect(() => {
    if (query.trim().length < 2) {
      setResults([]);
      return;
    }

    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const list = await searchIndiaLocations(query);
        setResults(list);
      } catch {
        setResults([]);
      } finally {
        setSearching(false);
      }
    }, 350);

    return () => clearTimeout(timer);
  }, [query]);

  if (!isOpen) return null;

  const handleDontAllow = () => {
    clearUserLocation();
    setIsOpen(false);
  };

  const handleAllow = async () => {
    setDetecting(true);
    setError('');
    try {
      const loc = await detectHighAccuracyGps((msg) => setStatusText(msg));
      if (loc.isApproximate) {
        setError(
          `Your device returned a coarse network location (${loc.city}${
            loc.state ? `, ${loc.state}` : ''
          }). For exact street accuracy, turn on GPS or search your area below.`
        );
      } else {
        setIsOpen(false);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setDetecting(false);
      setStatusText('Allow');
    }
  };

  const handleSelectPlace = (loc) => {
    saveUserLocation(loc);
    setIsOpen(false);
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
          We lock onto your exact GPS location across India to find the nearest service centre and open turn-by-turn directions.
        </p>

        {error && (
          <div className="text-xs text-amber-800 bg-amber-50 border border-amber-200 px-3 py-2.5 rounded-xl flex items-start gap-2 text-left">
            <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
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
            <span>{detecting ? statusText : 'Allow'}</span>
          </button>
        </div>

        <div className="pt-2 border-t border-slate-100 text-left space-y-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              placeholder="Or search your street, town, city, or PIN..."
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
                  onClick={() => handleSelectPlace(item)}
                  className="w-full flex items-start gap-2 p-2.5 hover:bg-emerald-50 text-left cursor-pointer"
                >
                  <MapPin className="w-3.5 h-3.5 text-emerald-600 mt-0.5 shrink-0" />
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
      </div>
    </div>
  );
}