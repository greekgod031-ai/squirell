import { useState } from 'react';
import { Upload, CheckCircle2, AlertCircle, X } from 'lucide-react';
import { createVehicle } from '../api';

export default function Sell() {
  const [formData, setFormData] = useState({
    title: '',
    brand: '',
    condition: 'USED',
    vehicle_type: '2W',
    fuel_type: 'PETROL',
    price: '',
    address: '',
    city: '',
    state: '',
    pincode: '',
    description: '',
  });

  const [images, setImages] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [status, setStatus] = useState({ type: '', message: '' });
  const [loading, setLoading] = useState(false);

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

    setFormData({ ...formData, vehicle_type: type, fuel_type: validFuel });
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleImageChange = (e) => {
    const selectedFiles = Array.from(e.target.files);
    if (selectedFiles.length === 0) return;

    if (images.length + selectedFiles.length > 10) {
      setStatus({
        type: 'error',
        message: `Maximum 10 photos allowed. Aapne already ${images.length} photo(s) add kar diye hain.`,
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
    setImages((prev) => prev.filter((_, i) => i !== index));
    setPreviews((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus({ type: '', message: '' });

    if (images.length < 4) {
      setStatus({
        type: 'error',
        message: `Minimum 4 photos required (${images.length}/4 uploaded).`,
      });
      return;
    }

    if (!/^\d{6}$/.test(formData.pincode)) {
      setStatus({
        type: 'error',
        message: 'Please enter a valid 6-digit pincode.',
      });
      return;
    }

    setLoading(true);
    const data = new FormData();
    Object.keys(formData).forEach((key) => data.append(key, formData[key]));

    data.append('image', images[0]);
    images.forEach((img) => data.append('uploaded_images', img));

    try {
      await createVehicle(data);
      setStatus({
        type: 'success',
        message: 'Vehicle submit ho gaya hai! Admin approval ke baad live ho jayega.',
      });
      setFormData({
        title: '',
        brand: '',
        condition: 'USED',
        vehicle_type: '2W',
        fuel_type: 'PETROL',
        price: '',
        address: '',
        city: '',
        state: '',
        pincode: '',
        description: '',
      });
      setImages([]);
      setPreviews([]);
    } catch (err) {
      console.error(err);
      setStatus({
        type: 'error',
        message: 'Submit nahi ho paya. Check karo ki saare fields sahi hain aur backend chal raha hai.',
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
          Vehicle details bharo aur minimum 4 se maximum 10 clear photos upload karo.
        </p>

        {status.message && (
          <div
            className={`flex items-start gap-2.5 p-4 mb-6 rounded-xl text-sm font-medium ${
              status.type === 'success'
                ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                : 'bg-red-50 text-red-800 border border-red-200'
            }`}
          >
            {status.type === 'success' ? (
              <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-600"/>
            ) : (
              <AlertCircle className="w-5 h-5 shrink-0 text-red-600"/>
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
            <h2 className="text-sm font-bold text-slate-800 mb-3">
              Vehicle Location
            </h2>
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
                <Upload className="w-6 h-6 mb-1.5 text-slate-400"/>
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
                      <X className="w-3.5 h-3.5"/>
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