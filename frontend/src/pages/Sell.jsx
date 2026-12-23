import { useEffect, useState } from 'react';
import { Upload, CheckCircle2, AlertCircle, X, MapPin, Loader2 } from 'lucide-react';
import { createVehicle } from '../api';
import { useAuth } from '../context/AuthContext';
import {
  detectHighAccuracyGps,
  getSavedLocation,
  searchIndiaLocations,
} from '../utils/locationService';

const extractErrorMessage = (err, fallback) => {
  const data = err?.response?.data;
  if (!data) return fallback;
  if (typeof data === 'string') return data;
  if (data.error) return data.error;
  if (data.detail) return data.detail;
  const firstKey = Object.keys(data)[0];
  if (firstKey) {
    const val = data[firstKey];
    return Array.isArray(val) ? `${firstKey}: ${val[0]}` : `${firstKey}: ${val}`;
  }
  return fallback;
};

export default function Sell() {
  const { user, openAuthModal } = useAuth();
  const initialLoc = getSavedLocation();

  const [formData, setFormData] = useState({
    title: '',
    brand: '',
    condition: 'USED',
    vehicle_type: '2W',
    fuel_type: 'PETROL',
    price: '',
    address: '',
    city: initialLoc?.city || '',
    state: initialLoc?.state || '',
    pincode: initialLoc?.pincode || '',
    description: '',
  });

  const [coords, setCoords] = useState(
    initialLoc?.lat != null && initialLoc?.lng != null
      ? { lat: initialLoc.lat, lng: initialLoc.lng, label: initialLoc.fullLabel || '' }
      : null
  );
  const [gpsLoading, setGpsLoading] = useState(false);
  const [gpsStatus, setGpsStatus] = useState('');

  const [images, setImages] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [status, setStatus] = useState({ type: '', message: '' });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const onLocationChanged = (e) => {
      const loc = e?.detail || getSavedLocation();
      if (loc?.lat != null && loc?.lng != null) {
        setCoords({ lat: loc.lat, lng: loc.lng, label: loc.fullLabel || '' });
        setFormData((prev) => ({
          ...prev,
          city: prev.city || loc.city || '',
          state: prev.state || loc.state || '',
          pincode: prev.pincode || loc.pincode || '',
        }));
      }
    };
    window.addEventListener('squirrel:locationChanged', onLocationChanged);
    return () => window.removeEventListener('squirrel:locationChanged', onLocationChanged);
  }, []);

  const fuelOptions =
    formData.vehicle_type === '2W'
      ? [
          { value: 'PETROL', label: 'Petrol' },
          { value: 'ELECTRIC', label: 'Electric (EV)' },
        ]
      : [
          { value: 'PETROL', label: 'Petrol' },
          { value: 'DIESEL', label: 'Diesel' },
          { value: 'CNG', label: 'CNG' },
          { value: 'ELECTRIC', label: 'Electric (EV)' },
        ];

  const handleVehicleTypeChange = (type) => {
    const validFuel =
      type === '2W' && (formData.fuel_type === 'DIESEL' || formData.fuel_type === 'CNG')
        ? 'PETROL'
        : formData.fuel_type;

    setFormData((prev) => ({ ...prev, vehicle_type: type, fuel_type: validFuel }));
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleUseGps = async () => {
    setStatus({ type: '', message: '' });
    setGpsLoading(true);
    setGpsStatus('Locking exact GPS...');
    try {
      const loc = await detectHighAccuracyGps(setGpsStatus);
      setCoords({ lat: loc.lat, lng: loc.lng, label: loc.fullLabel || '' });
      setFormData((prev) => ({
        ...prev,
        address: prev.address || loc.title || '',
        city: loc.city && loc.city !== 'Current Location' ? loc.city : prev.city,
        state: loc.state || prev.state,
        pincode: loc.pincode || prev.pincode,
      }));
      setGpsStatus('');
    } catch (err) {
      setGpsStatus('');
      setStatus({
        type: 'error',
        message: err?.message || 'Unable to detect GPS location. Enter your address below.',
      });
    } finally {
      setGpsLoading(false);
    }
  };

  const handleImageChange = (e) => {
    const selectedFiles = Array.from(e.target.files);
    if (selectedFiles.length === 0) return;

    if (images.length + selectedFiles.length > 10) {
      setStatus({
        type: 'error',
        message: `Maximum 10 photos allowed. You already added ${images.length} photo(s).`,
      });
      e.target.value = '';
      return;
    }

    setStatus({ type: '', message: '' });
    const newPreviews = selectedFiles.map((file) => URL.createObjectURL(file));
    setImages((prev) => [...prev, ...selectedFiles]);
    setPreviews((prev) => [...prev, ...newPreviews]);
    e.target.value = '';
  };

  const removeImage = (index) => {
    URL.revokeObjectURL(previews[index]);
    setImages((prev) => prev.filter((_, i) => i !== index));
    setPreviews((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus({ type: '', message: '' });

    if (!user) {
      setStatus({ type: 'error', message: 'Please login first to list your vehicle.' });
      openAuthModal?.('login');
      return;
    }

    if (images.length < 4) {
      setStatus({
        type: 'error',
        message: `Minimum 4 photos required (${images.length}/4 uploaded).`,
      });
      return;
    }

    if (!/^\d{6}$/.test(formData.pincode.trim())) {
      setStatus({
        type: 'error',
        message: 'Please enter a valid 6-digit pincode.',
      });
      return;
    }

    setLoading(true);

    try {
      let lat = coords?.lat ?? null;
      let lng = coords?.lng ?? null;

      // Fallback geocode on submit so listings still appear in 15 km search
      if (lat == null || lng == null) {
        let matches = await searchIndiaLocations(
          `${formData.pincode.trim()} ${formData.city.trim()}, India`
        );
        if (!matches.length) {
          await new Promise((r) => setTimeout(r, 1100));
          matches = await searchIndiaLocations(
            `${formData.city.trim()}, ${formData.state.trim()}, India`
          );
        }
        if (matches.length > 0 && Number.isFinite(matches[0].lat) && Number.isFinite(matches[0].lng)) {
          lat = matches[0].lat;
          lng = matches[0].lng;
          setCoords({ lat, lng, label: matches[0].fullLabel || '' });
        }
      }

      if (lat == null || lng == null) {
        setStatus({
          type: 'error',
          message:
            'Could not determine map coordinates from your address. Please click "Use Current GPS Location" and try again.',
        });
        setLoading(false);
        return;
      }

      const data = new FormData();
      Object.keys(formData).forEach((key) => data.append(key, formData[key].trim()));
      data.append('latitude', String(lat));
      data.append('longitude', String(lng));
      images.forEach((img) => data.append('uploaded_images', img));

      await createVehicle(data);

      previews.forEach((src) => URL.revokeObjectURL(src));
      setStatus({
        type: 'success',
        message: 'Vehicle listed successfully! It is now live on the Buy page for buyers within 15 km.',
      });
      setFormData({
        title: '',
        brand: '',
        condition: 'USED',
        vehicle_type: '2W',
        fuel_type: 'PETROL',
        price: '',
        address: '',
        city: initialLoc?.city || '',
        state: initialLoc?.state || '',
        pincode: initialLoc?.pincode || '',
        description: '',
      });
      setImages([]);
      setPreviews([]);
    } catch (err) {
      console.error(err);
      if (err?.response?.status === 401) {
        openAuthModal?.('login');
      }
      setStatus({
        type: 'error',
        message: extractErrorMessage(
          err,
          'Could not submit listing. Please check all fields and try again.'
        ),
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm">
        <div className="flex items-center justify-between mb-1">
          <h1 className="text-2xl font-extrabold text-slate-900">
            Sell Your Used Vehicle
          </h1>
          <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-700">
            Used Only
          </span>
        </div>
        <p className="text-sm text-slate-500 mb-6">
          Fill in your vehicle details and upload 4 to 10 clear photos. Buyers within 15 km will see it on the Buy page.
        </p>

        {!user && (
          <div className="flex items-center justify-between gap-3 p-4 mb-6 rounded-xl bg-amber-50 border border-amber-200 text-sm">
            <span className="text-amber-800 font-medium">
              Please login to publish your vehicle and manage it from your Profile.
            </span>
            <button
              type="button"
              onClick={() => openAuthModal?.('login')}
              className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold rounded-lg shrink-0 cursor-pointer"
            >
              Login
            </button>
          </div>
        )}

        {status.message && (
          <div
            className={`flex items-start gap-2.5 p-4 mb-6 rounded-xl text-sm font-medium ${
              status.type === 'success'
                ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                : 'bg-red-50 text-red-800 border border-red-200'
            }`}
          >
            {status.type === 'success' ? (
              <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-600" />
            ) : (
              <AlertCircle className="w-5 h-5 shrink-0 text-red-600" />
            )}
            <span>{status.message}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Vehicle Type */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-2">
              Vehicle Type *
            </label>
            <div className="grid grid-cols-2 gap-3">
              {['2W', '4W'].map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => handleVehicleTypeChange(type)}
                  className={`py-2.5 rounded-lg text-sm font-semibold border transition cursor-pointer ${
                    formData.vehicle_type === type
                      ? 'bg-emerald-50 border-emerald-600 text-emerald-700'
                      : 'bg-white border-slate-300 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {type === '2W' ? '2-Wheeler' : '4-Wheeler'}
                </button>
              ))}
            </div>
          </div>

          {/* Title & Brand */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Vehicle Model / Title *
              </label>
              <input
                name="title"
                placeholder="e.g., Honda Activa 6G 2022"
                value={formData.title}
                onChange={handleChange}
                required
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-emerald-600"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Brand *
              </label>
              <input
                name="brand"
                placeholder="e.g., Honda, Maruti, Tata"
                value={formData.brand}
                onChange={handleChange}
                required
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-emerald-600"
              />
            </div>
          </div>

          {/* Price & Fuel Type */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Expected Price (₹) *
              </label>
              <input
                name="price"
                type="number"
                min="1"
                placeholder="e.g., 55000"
                value={formData.price}
                onChange={handleChange}
                required
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-emerald-600"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Fuel Type *
              </label>
              <select
                name="fuel_type"
                value={formData.fuel_type}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-emerald-600"
              >
                {fuelOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Location */}
          <div className="pt-2 border-t border-slate-100">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <h2 className="text-sm font-bold text-slate-800">
                Vehicle Location
              </h2>
              <button
                type="button"
                onClick={handleUseGps}
                disabled={gpsLoading}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 transition cursor-pointer disabled:opacity-60"
              >
                {gpsLoading ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <MapPin className="w-3.5 h-3.5" />
                )}
                <span>{gpsLoading ? gpsStatus || 'Detecting...' : 'Use Current GPS Location'}</span>
              </button>
            </div>

            {coords && (
              <div className="mb-3 px-3 py-2 rounded-lg bg-emerald-50 border border-emerald-100 text-xs text-emerald-700 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">
                  Location pinned for 15 km search:{' '}
                  <strong>{coords.label || `${coords.lat.toFixed(4)}, ${coords.lng.toFixed(4)}`}</strong>
                </span>
              </div>
            )}

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Street Address / Area / Landmark *
                </label>
                <input
                  name="address"
                  placeholder="e.g., MP Nagar Zone 2, near DB Mall"
                  value={formData.address}
                  onChange={handleChange}
                  required
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-emerald-600"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    City *
                  </label>
                  <input
                    name="city"
                    placeholder="e.g., Bhopal"
                    value={formData.city}
                    onChange={handleChange}
                    required
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-emerald-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    State *
                  </label>
                  <input
                    name="state"
                    placeholder="e.g., Madhya Pradesh"
                    value={formData.state}
                    onChange={handleChange}
                    required
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-emerald-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Pincode *
                  </label>
                  <input
                    name="pincode"
                    type="text"
                    maxLength={6}
                    placeholder="e.g., 462011"
                    value={formData.pincode}
                    onChange={handleChange}
                    required
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-emerald-600"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Vehicle Details / Description
            </label>
            <textarea
              name="description"
              rows="3"
              placeholder="Km driven, owner count (1st/2nd), insurance status, tyre condition..."
              value={formData.description}
              onChange={handleChange}
              className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-emerald-600"
            />
          </div>

          {/* Multiple Photos Upload */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-semibold text-slate-700">
                Vehicle Photos (Min 4, Max 10) *
              </label>
              <span
                className={`text-xs font-semibold ${
                  images.length >= 4 ? 'text-emerald-600' : 'text-amber-600'
                }`}
              >
                {images.length} / 10 uploaded
              </span>
            </div>

            {images.length < 10 && (
              <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-slate-300 rounded-xl cursor-pointer hover:border-emerald-500 hover:bg-slate-50 transition">
                <Upload className="w-6 h-6 mb-1.5 text-slate-400" />
                <span className="text-sm font-medium text-slate-600">
                  Click to add photos (Front, Back, Side, Odometer)
                </span>
                <span className="text-xs text-slate-400 mt-0.5">
                  {10 - images.length} slots left
                </span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleImageChange}
                  className="hidden"
                />
              </label>
            )}

            {previews.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mt-3">
                {previews.map((src, idx) => (
                  <div
                    key={idx}
                    className="relative h-24 rounded-lg overflow-hidden border border-slate-200"
                  >
                    <img
                      src={src}
                      alt={`Preview ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => removeImage(idx)}
                      className="absolute top-1 right-1 bg-slate-900/70 hover:bg-red-600 text-white p-1 rounded-full cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                    {idx === 0 && (
                      <span className="absolute bottom-1 left-1 bg-emerald-600 text-white text-[10px] font-semibold px-1.5 py-0.5 rounded">
                        Cover
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-400 text-white text-sm font-bold rounded-xl transition cursor-pointer"
          >
            {loading ? 'Submitting...' : 'Submit Used Vehicle'}
          </button>
        </form>
      </div>
    </div>
  );
}