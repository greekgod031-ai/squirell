import React, { useState, useEffect } from 'react';
import { MapPin, Navigation, Search, X } from 'lucide-react';
import {
  getSavedLocation,
  isPromptDismissed,
  dismissLocationPrompt,
  detectGpsLocation,
  searchLocations,
  saveUserLocation
} from '../utils/locationService';

export default function LocationPromptModal() {
  const [isOpen, setIsOpen] = useState(false);
  const [showManualSearch, setShowManualSearch] = useState(false);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [detecting, setDetecting] = useState(false);
  const [error, setError] = useState('');

  // Ask right after opening the website if location is not saved & not dismissed
  useEffect(() => {
    const existing = getSavedLocation();
    if (!existing && !isPromptDismissed()) {
      const timer = setTimeout(() => setIsOpen(true), 400);
      return () => clearTimeout(timer);
    }
  }, []);

  // Allow any button in the app to reopen this modal via custom event
  useEffect(() => {
    const handleOpenRequest = () => {
      setError('');
      setIsOpen(true);
    };
    window.addEventListener('squirrel:openLocationModal', handleOpenRequest);
    return () =>
      window.removeEventListener('squirrel:openLocationModal', handleOpenRequest);
  }, []);

  // Debounced All-India search
  useEffect(() => {
    if (query.trim().length < 2) {
      setResults([]);
      return;
    }

    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const list = await searchLocations(query);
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

  const handleAllow = async () => {
    setDetecting(true);
    setError('');
    try {
      await detectGpsLocation();
      setIsOpen(false);
    } catch (err) {
      setError(err.message);
      setShowManualSearch(true);
    } finally {
      setDetecting(false);
    }
  };

  const handleDontAllow = () => {
    dismissLocationPrompt();
    setIsOpen(false);
  };

  const handleSelectPlace = (loc) => {
    saveUserLocation(loc);
    setIsOpen(false);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-7 shadow-2xl border border-gray-100 relative space-y-5">
        <button
          onClick={handleDontAllow}
          aria-label="Close"
          className="absolute right-5 top-5 w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-500 transition cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Icon & Prompt Copy */}
        <div className="flex flex-col items-center text-center space-y-2.5 pt-1">
          <div className="w-14 h-14 rounded-2xl bg-orange-100 text-orange-600 flex items-center justify-center">
            <MapPin className="w-7 h-7" />
          </div>

          <h2 className="text-xl font-black text-gray-900">
            Allow Squirrel to access your location?
          </h2>
          <p className="text-xs text-gray-500 leading-relaxed max-w-sm">
            We use your location to show accurate city availability and help you navigate to the nearest service center anywhere in India.
          </p>
        </div>

        {/* Error Message if browser blocked GPS */}
        {error && (
          <p className="text-xs font-semibold text-red-600 bg-red-50 border border-red-200 px-3.5 py-2.5 rounded-xl text-center">
            {error}
          </p>
        )}

        {/* Primary Action Buttons: Allow / Don't Allow */}
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={handleDontAllow}
            disabled={detecting}
            className="py-3 px-4 rounded-2xl border border-gray-200 hover:bg-gray-100 text-gray-700 font-bold text-xs sm:text-sm transition cursor-pointer"
          >
            Don&apos;t Allow
          </button>

          <button
            onClick={handleAllow}
            disabled={detecting}
            className="py-3 px-4 rounded-2xl bg-orange-600 hover:bg-orange-700 disabled:bg-orange-400 text-white font-bold text-xs sm:text-sm inline-flex items-center justify-center gap-1.5 transition shadow-sm cursor-pointer"
          >
            <Navigation className={`w-4 h-4 ${detecting ? 'animate-spin' : ''}`} />
            <span>{detecting ? 'Fetching...' : 'Allow'}</span>
          </button>
        </div>

        {/* Optional Manual Search across India */}
        <div className="pt-2 border-t border-gray-100 space-y-2.5">
          {!showManualSearch ? (
            <button
              onClick={() => setShowManualSearch(true)}
              className="w-full text-center text-xs font-bold text-gray-500 hover:text-orange-600 transition cursor-pointer"
            >
              Or enter your city, town, street, or PIN code manually
            </button>
          ) : (
            <div className="space-y-2">
              <div className="relative">
                <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
                <input
                  type="text"
                  autoFocus
                  placeholder="Type street, village, town, city, or PIN..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:border-orange-500 focus:bg-white font-medium"
                />
              </div>

              {searching && (
                <p className="text-center text-[11px] text-gray-400 py-2">
                  Searching across India...
                </p>
              )}

              {!searching && results.length > 0 && (
                <div className="max-h-44 overflow-y-auto rounded-xl border border-gray-100 divide-y divide-gray-100">
                  {results.map((item, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleSelectPlace(item)}
                      className="w-full flex items-start gap-2.5 p-2.5 hover:bg-orange-50 text-left transition cursor-pointer"
                    >
                      <MapPin className="w-3.5 h-3.5 text-orange-500 mt-0.5 shrink-0" />
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-gray-900 truncate">
                          {item.title}
                        </div>
                        <div className="text-[11px] text-gray-500 line-clamp-1">
                          {item.subtitle}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}