export const LOCATION_STORAGE_KEY = 'squirrel_user_location';
export const PROMPT_DISMISSED_KEY = 'squirrel_location_prompt_dismissed';

export function cleanAdminName(str) {
  return (str || '')
    .replace(/\b(Tahsil|Tehsil|Taluka|Sub-District|District)\b/gi, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function isValidLocality(val, city) {
  if (!val) return false;
  const clean = val.trim();
  if (!clean) return false;
  if (city && clean.toLowerCase() === city.toLowerCase()) return false;
  if (/\b(tahsil|tehsil|taluka|sub-district|district)\b/i.test(clean)) return false;
  return true;
}

export function getSavedLocation() {
  try {
    const raw = sessionStorage.getItem(LOCATION_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveUserLocation(locationObj) {
  if (!locationObj) return;
  try {
    sessionStorage.setItem(LOCATION_STORAGE_KEY, JSON.stringify(locationObj));
    sessionStorage.removeItem(PROMPT_DISMISSED_KEY);
  } catch {
    // Ignore storage errors
  }
  window.dispatchEvent(
    new CustomEvent('squirrel:locationChanged', { detail: locationObj })
  );
}

export function clearUserLocation() {
  try {
    localStorage.removeItem(LOCATION_STORAGE_KEY);
    sessionStorage.removeItem(LOCATION_STORAGE_KEY);
    sessionStorage.setItem(PROMPT_DISMISSED_KEY, 'true');
  } catch {
    // Ignore storage errors
  }
  window.dispatchEvent(new CustomEvent('squirrel:locationChanged', { detail: null }));
}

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

async function reverseGeocodeIndia(lat, lng, accuracyMeters) {
  const isApproximate = typeof accuracyMeters === 'number' && accuracyMeters > 1500;

  try {
    const [nomRes, bdcRes, photonRes] = await Promise.allSettled([
      fetch(
        `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`
      ).then((r) => (r.ok ? r.json() : null)),
      fetch(
        `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lng}&localityLanguage=en`
      ).then((r) => (r.ok ? r.json() : null)),
      fetch(
        `https://photon.komoot.io/reverse?lat=${lat}&lon=${lng}`
      ).then((r) => (r.ok ? r.json() : null))
    ]);

    const nomData = nomRes.status === 'fulfilled' ? nomRes.value : null;
    const bdcData = bdcRes.status === 'fulfilled' ? bdcRes.value : null;
    const photonData = photonRes.status === 'fulfilled' ? photonRes.value : null;

    const addr = nomData?.address || {};
    const photonProps = photonData?.features?.[0]?.properties || {};

    const resolvedCity =
      addr.city ||
      bdcData?.city ||
      photonProps.city ||
      addr.town ||
      addr.village ||
      addr.municipality ||
      cleanAdminName(addr.state_district) ||
      cleanAdminName(addr.county) ||
      'Current Location';

    const bdcSubLocalities = Array.isArray(bdcData?.localityInfo?.administrative)
      ? [...bdcData.localityInfo.administrative]
          .filter((item) => (item?.adminLevel ?? 0) >= 8)
          .sort((a, b) => (b?.order ?? 0) - (a?.order ?? 0))
          .map((item) => item?.name)
      : [];

    // Outer localities (like Gandhi Nagar, Bhopal) can appear in suburb, locality, town, village, or city_district
    const rawCandidates = [
      addr.neighbourhood,
      addr.suburb,
      addr.locality,
      addr.quarter,
      addr.residential,
      addr.hamlet,
      photonProps.district,
      photonProps.locality,
      addr.city_district,
      addr.city ? addr.town : '',
      addr.city ? addr.village : '',
      bdcData?.locality,
      ...bdcSubLocalities,
      addr.road,
      photonProps.street
    ];

    const areaParts = rawCandidates
      .filter((val) => isValidLocality(val, resolvedCity))
      .map((val) => val.trim())
      .filter(
        (val, idx, arr) =>
          arr.findIndex((x) => x.toLowerCase() === val.toLowerCase()) === idx
      );

    const streetOrArea = areaParts.slice(0, 2).join(', ');
    const state = addr.state || bdcData?.principalSubdivision || photonProps.state || '';
    const title = streetOrArea || resolvedCity;
    const fullLabel = streetOrArea
      ? `${streetOrArea}, ${resolvedCity}`
      : resolvedCity;

    return {
      lat,
      lng,
      accuracy: accuracyMeters ? Math.round(accuracyMeters) : null,
      isApproximate,
      title,
      subtitle: [resolvedCity !== title ? resolvedCity : '', state]
        .filter(Boolean)
        .join(', '),
      fullLabel,
      city: resolvedCity,
      state
    };
  } catch {
    return {
      lat,
      lng,
      accuracy: accuracyMeters ? Math.round(accuracyMeters) : null,
      isApproximate,
      title: 'Current Location',
      subtitle: `${lat.toFixed(5)}, ${lng.toFixed(5)}`,
      fullLabel: `${lat.toFixed(5)}, ${lng.toFixed(5)}`,
      city: 'Current Location',
      state: ''
    };
  }
}

export function detectHighAccuracyGps(onStatus) {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Geolocation is not supported by your browser.'));
      return;
    }

    let bestPos = null;
    let settled = false;
    let watchId = null;
    let lockTimer = null;

    const cleanup = () => {
      if (watchId !== null) navigator.geolocation.clearWatch(watchId);
      if (lockTimer !== null) clearTimeout(lockTimer);
    };

    const finalize = async (pos) => {
      if (settled) return;
      settled = true;
      cleanup();

      if (onStatus) onStatus('Resolving exact address...');
      const loc = await reverseGeocodeIndia(
        pos.coords.latitude,
        pos.coords.longitude,
        pos.coords.accuracy
      );
      saveUserLocation(loc);
      resolve(loc);
    };

    if (onStatus) onStatus('Locking exact GPS...');

    watchId = navigator.geolocation.watchPosition(
      (pos) => {
        if (!bestPos || pos.coords.accuracy < bestPos.coords.accuracy) {
          bestPos = pos;
        }
        if (pos.coords.accuracy <= 35) {
          finalize(pos);
        }
      },
      (err) => {
        if (bestPos) {
          finalize(bestPos);
          return;
        }
        if (settled) return;
        settled = true;
        cleanup();

        if (err.code === 1) {
          reject(
            new Error(
              'Location permission denied. Allow location in browser settings or search your city/street below.'
            )
          );
        } else {
          reject(
            new Error('Unable to lock GPS signal. Search your city, town, or PIN code below.')
          );
        }
      },
      {
        enableHighAccuracy: true,
        maximumAge: 0,
        timeout: 15000
      }
    );

    // Give indoor buildings up to 6.5s to refine from cell-tower to GPS/Wi-Fi fix
    lockTimer = setTimeout(() => {
      if (bestPos) {
        finalize(bestPos);
      }
    }, 6500);
  });
}

export async function searchIndiaLocations(query) {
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
    const cityOrTown =
      addr.city ||
      addr.town ||
      addr.village ||
      addr.municipality ||
      cleanAdminName(addr.state_district) ||
      cleanAdminName(addr.county) ||
      '';
    const resolvedCity = cityOrTown || item.name || clean;

    const areaParts = [
      addr.neighbourhood,
      addr.suburb,
      addr.locality,
      addr.quarter,
      addr.residential,
      addr.city_district,
      addr.road,
      addr.hamlet
    ]
      .filter((val) => isValidLocality(val, resolvedCity))
      .map((val) => val.trim())
      .filter(
        (val, idx, arr) =>
          arr.findIndex((x) => x.toLowerCase() === val.toLowerCase()) === idx
      );

    const streetOrArea = areaParts.slice(0, 2).join(', ');
    const state = addr.state || '';
    const title = streetOrArea || resolvedCity;
    const fullLabel = streetOrArea
      ? `${streetOrArea}, ${resolvedCity}`
      : resolvedCity;

    return {
      lat: Number(item.lat),
      lng: Number(item.lon),
      accuracy: null,
      isApproximate: false,
      title,
      subtitle: item.display_name || [resolvedCity, state].filter(Boolean).join(', '),
      fullLabel,
      city: resolvedCity,
      state
    };
  });
}