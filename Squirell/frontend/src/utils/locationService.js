const LOCATION_STORAGE_KEY = 'squirrel_user_location';
const PROMPT_DISMISSED_KEY = 'squirrel_location_prompt_dismissed';

export function getSavedLocation() {
  try {
    const raw = localStorage.getItem(LOCATION_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveUserLocation(locationObj) {
  if (!locationObj) return;
  try {
    localStorage.setItem(LOCATION_STORAGE_KEY, JSON.stringify(locationObj));
    sessionStorage.removeItem(PROMPT_DISMISSED_KEY);
  } catch {
    // Ignore storage errors
  }

  window.dispatchEvent(
    new CustomEvent('squirrel:locationChanged', { detail: locationObj })
  );
}

export function isPromptDismissed() {
  try {
    return sessionStorage.getItem(PROMPT_DISMISSED_KEY) === 'true';
  } catch {
    return false;
  }
}

export function dismissLocationPrompt() {
  try {
    sessionStorage.setItem(PROMPT_DISMISSED_KEY, 'true');
  } catch {
    // Ignore storage errors
  }
}

// Haversine formula: exact distance in km between two GPS points
export function calculateDistanceKm(lat1, lon1, lat2, lon2) {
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

export function estimateEtaMins(distanceKm) {
  if (distanceKm == null) return null;
  return Math.max(3, Math.round((distanceKm / 28) * 60));
}

// Pan-India GPS + Street/Town/Village/City Reverse Geocoding
export function detectGpsLocation() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Geolocation is not supported by your browser.'));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;

        // 1. Primary: Street/Town/Village-level resolution across India
        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`
          );
          if (res.ok) {
            const data = await res.json();
            const addr = data.address || {};

            const streetOrArea =
              addr.road ||
              addr.neighbourhood ||
              addr.suburb ||
              addr.residential ||
              addr.quarter ||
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
            const postcode = addr.postcode || '';

            const title = streetOrArea || cityOrTown || 'Current Location';
            const subtitleParts = [
              cityOrTown && cityOrTown !== title ? cityOrTown : '',
              state,
              postcode
            ].filter(Boolean);

            const subtitle =
              subtitleParts.join(', ') || `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
            const fullLabel =
              streetOrArea && cityOrTown && streetOrArea !== cityOrTown
                ? `${streetOrArea}, ${cityOrTown}`
                : title;

            const loc = {
              lat,
              lng,
              title,
              subtitle,
              fullLabel,
              city: cityOrTown || title,
              state,
              postcode
            };
            saveUserLocation(loc);
            resolve(loc);
            return;
          }
        } catch {
          // Fall through to backup geocoder
        }

        // 2. Fallback geocoder
        try {
          const backupRes = await fetch(
            `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lng}&localityLanguage=en`
          );
          const data = await backupRes.json();
          const area = data.locality || '';
          const city = data.city || data.principalSubdivision || '';
          const state = data.principalSubdivision || '';

          const title = area || city || 'Current Location';
          const subtitle =
            area && city && area !== city
              ? `${city}${state && state !== city ? `, ${state}` : ''}`
              : state || `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
          const fullLabel =
            area && city && area !== city ? `${area}, ${city}` : title;

          const loc = {
            lat,
            lng,
            title,
            subtitle,
            fullLabel,
            city: city || title,
            state,
            postcode: data.postcode || ''
          };
          saveUserLocation(loc);
          resolve(loc);
        } catch {
          const fallbackLoc = {
            lat,
            lng,
            title: 'Current Location',
            subtitle: `${lat.toFixed(5)}, ${lng.toFixed(5)}`,
            fullLabel: `${lat.toFixed(4)}, ${lng.toFixed(4)}`,
            city: '',
            state: '',
            postcode: ''
          };
          saveUserLocation(fallbackLoc);
          resolve(fallbackLoc);
        }
      },
      (err) => {
        if (err.code === 1) {
          reject(
            new Error(
              'Location access was denied. You can allow it in your browser settings or search your town/street below.'
            )
          );
        } else {
          reject(
            new Error(
              'Could not fetch GPS signal. Please search your city, town, or PIN code below.'
            )
          );
        }
      },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 }
    );
  });
}

// All-India Forward Search (Metros, Small Towns, Streets, Villages & PIN codes)
export async function searchLocations(query) {
  const clean = query.trim();
  if (clean.length < 2) return [];

  const res = await fetch(
    `https://nominatim.openstreetmap.org/search?format=jsonv2&countrycodes=in&addressdetails=1&limit=6&q=${encodeURIComponent(
      clean
    )}`
  );
  if (!res.ok) return [];

  const items = await res.json();
  if (!Array.isArray(items)) return [];

  return items.map((item) => {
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
    const postcode = addr.postcode || '';

    const title = streetOrArea || item.name || clean;
    const subtitle = item.display_name || [cityOrTown, state].filter(Boolean).join(', ');
    const fullLabel =
      streetOrArea && cityOrTown && streetOrArea !== cityOrTown
        ? `${streetOrArea}, ${cityOrTown}`
        : cityOrTown || title;

    return {
      lat: Number(item.lat),
      lng: Number(item.lon),
      title,
      subtitle,
      fullLabel,
      city: cityOrTown || title,
      state,
      postcode
    };
  });
}