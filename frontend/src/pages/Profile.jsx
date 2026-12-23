import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  User,
  Mail,
  Phone,
  MapPin,
  LogOut,
  ShoppingBag,
  PlusCircle,
  Wrench,
  Car,
  Bike,
  MoreVertical,
  Pencil,
  Trash2,
  X,
  ChevronDown,
  ChevronUp,
  Loader2,
  AlertCircle,
  CheckCircle2,
  Upload,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getSavedLocation } from '../utils/locationService';
import {
  getMyListings,
  updateVehicle,
  deleteVehicle,
  resolveMediaUrl,
} from '../api';

const getListingImage = (vehicle) => {
  const galleryFirst =
    vehicle.gallery && vehicle.gallery.length > 0
      ? vehicle.gallery[0].image_url || vehicle.gallery[0].image
      : '';
  return resolveMediaUrl(vehicle.image_url || galleryFirst || '');
};

export default function Profile() {
  const { user, openAuthModal, logout } = useAuth();
  const [savedLocation, setSavedLocation] = useState(() => getSavedLocation());

  const [showLogoutModal, setShowLogoutModal] = useState(false);

  const [showMySell, setShowMySell] = useState(false);
  const [myListings, setMyListings] = useState([]);
  const [listingsLoading, setListingsLoading] = useState(false);
  const [listingsError, setListingsError] = useState('');
  const [openMenuId, setOpenMenuId] = useState(null);

  const [feedback, setFeedback] = useState({ type: '', message: '' });

  const [editingVehicle, setEditingVehicle] = useState(null);
  const [editForm, setEditForm] = useState({
    brand: '',
    title: '',
    vehicle_type: '2W',
    fuel_type: 'PETROL',
    price: '',
    address: '',
    city: '',
    state: '',
    pincode: '',
    description: '',
  });
  const [editImages, setEditImages] = useState([]);
  const [editSaving, setEditSaving] = useState(false);
  const [editError, setEditError] = useState('');

  const [deletingVehicle, setDeletingVehicle] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  useEffect(() => {
    const syncLocation = () => setSavedLocation(getSavedLocation());
    window.addEventListener('squirrel:locationChanged', syncLocation);
    return () => window.removeEventListener('squirrel:locationChanged', syncLocation);
  }, []);

  useEffect(() => {
    const closeMenu = (e) => {
      if (!e.target.closest('[data-listing-menu]')) {
        setOpenMenuId(null);
      }
    };
    document.addEventListener('click', closeMenu);
    return () => document.removeEventListener('click', closeMenu);
  }, []);

  useEffect(() => {
    if (!user) {
      setShowMySell(false);
      setMyListings([]);
      setOpenMenuId(null);
      setEditingVehicle(null);
      setDeletingVehicle(null);
      setFeedback({ type: '', message: '' });
    }
  }, [user]);

  const fetchMyListings = async () => {
    setListingsLoading(true);
    setListingsError('');
    try {
      const res = await getMyListings();
      const data = Array.isArray(res.data) ? res.data : res.data?.results || [];
      setMyListings(data);
    } catch (err) {
      if (err?.response?.status === 401) {
        openAuthModal?.('login');
      }
      setListingsError(
        err?.response?.data?.error ||
          err?.response?.data?.detail ||
          `Could not load your listings${err?.response?.status ? ` (HTTP ${err.response.status})` : ''}.`
      );
    } finally {
      setListingsLoading(false);
    }
  };

  const handleToggleMySell = () => {
    const next = !showMySell;
    setShowMySell(next);
    setFeedback({ type: '', message: '' });
    if (next) {
      fetchMyListings();
    }
  };

  const openEditModal = (vehicle) => {
    setOpenMenuId(null);
    setEditError('');
    setEditImages([]);
    setEditingVehicle(vehicle);
    setEditForm({
      brand: vehicle.brand || '',
      title: vehicle.title || '',
      vehicle_type: vehicle.vehicle_type || '2W',
      fuel_type: vehicle.fuel_type || 'PETROL',
      price: vehicle.price != null ? String(vehicle.price) : '',
      address: vehicle.address || '',
      city: vehicle.city || '',
      state: vehicle.state || '',
      pincode: vehicle.pincode || '',
      description: vehicle.description || '',
    });
  };

  const editFuelOptions =
    editForm.vehicle_type === '2W'
      ? [
          { value: 'PETROL', label: 'Petrol' },
          { value: 'ELECTRIC', label: 'Electric (EV)' },
        ]
      : [
          { value: 'PETROL', label: 'Petrol' },
          { value: 'DIESEL', label: 'Diesel' },
          { value: 'CNG', label: 'CNG' },
          { value: 'ELECTRIC', label: 'Electric (EV)' },
          { value: 'HYBRID', label: 'Hybrid' },
        ];

  const handleEditSave = async (e) => {
    e.preventDefault();
    if (!editingVehicle) return;

    if (editForm.pincode && !/^\d{6}$/.test(editForm.pincode.trim())) {
      setEditError('Please enter a valid 6-digit pincode.');
      return;
    }

    setEditSaving(true);
    setEditError('');

    try {
      let payload;
      if (editImages.length > 0) {
        payload = new FormData();
        Object.keys(editForm).forEach((key) => payload.append(key, editForm[key].trim()));
        editImages.forEach((file) => payload.append('uploaded_images', file));
      } else {
        payload = {
          ...editForm,
          brand: editForm.brand.trim(),
          title: editForm.title.trim(),
          address: editForm.address.trim(),
          city: editForm.city.trim(),
          state: editForm.state.trim(),
          pincode: editForm.pincode.trim(),
          description: editForm.description.trim(),
        };
      }

      const res = await updateVehicle(editingVehicle.id, payload);
      setMyListings((prev) =>
        prev.map((item) => (item.id === editingVehicle.id ? res.data : item))
      );
      setEditingVehicle(null);
      setEditImages([]);
      setFeedback({ type: 'success', message: 'Listing updated successfully.' });
    } catch (err) {
      setEditError(
        err?.response?.data?.error ||
          err?.response?.data?.detail ||
          'Failed to update listing. Please check your details.'
      );
    } finally {
      setEditSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingVehicle) return;
    setDeleteLoading(true);
    try {
      await deleteVehicle(deletingVehicle.id);
      setMyListings((prev) => prev.filter((item) => item.id !== deletingVehicle.id));
      setDeletingVehicle(null);
      setFeedback({ type: 'success', message: 'Listing deleted.' });
    } catch (err) {
      setDeletingVehicle(null);
      setFeedback({
        type: 'error',
        message: err?.response?.data?.error || 'Could not delete listing. Please try again.',
      });
    } finally {
      setDeleteLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="max-w-md mx-auto px-4 py-14">
        <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center shadow-sm">
          <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-4">
            <User className="w-8 h-8" />
          </div>
          <h1 className="text-xl font-extrabold text-slate-900">Your Squirrel Account</h1>
          <p className="text-sm text-slate-500 mt-2">
            Login or sign up to list vehicles for sale, save favourites, and track service bookings.
          </p>
          <div className="mt-6 flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={() => openAuthModal('login')}
              className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-xl transition cursor-pointer"
            >
              Login
            </button>
            <button
              type="button"
              onClick={() => openAuthModal('signup')}
              className="flex-1 py-2.5 border border-slate-300 hover:bg-slate-50 text-slate-800 text-sm font-semibold rounded-xl transition cursor-pointer"
            >
              Sign Up
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8 space-y-6">
      {/* Account header */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex items-center justify-between gap-4">
        <div className="flex items-center gap-4 min-w-0">
          <div className="w-14 h-14 rounded-2xl bg-emerald-600 text-white font-extrabold text-xl flex items-center justify-center shrink-0">
            {(user.name || 'U').charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0">
            <h1 className="text-lg sm:text-xl font-extrabold text-slate-900 truncate">{user.name}</h1>
            <p className="text-xs sm:text-sm text-slate-500 flex items-center gap-1.5 mt-0.5 truncate">
              <Mail className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{user.email}</span>
            </p>
            {user.phone && (
              <p className="text-xs sm:text-sm text-slate-500 flex items-center gap-1.5 mt-0.5">
                <Phone className="w-3.5 h-3.5 shrink-0" />
                <span>{user.phone}</span>
              </p>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowLogoutModal(true)}
          className="px-3.5 py-2 text-xs sm:text-sm font-semibold text-red-600 border border-red-200 hover:bg-red-50 rounded-xl flex items-center gap-1.5 shrink-0 cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>Logout</span>
        </button>
      </div>

      {savedLocation?.fullLabel && (
        <div className="bg-white border border-slate-200 rounded-2xl p-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5 text-sm">
            <MapPin className="w-4 h-4 text-emerald-600 shrink-0" />
            <span className="text-slate-600">Saved Location:</span>
            <span className="font-semibold text-slate-900">{savedLocation.fullLabel}</span>
          </div>
        </div>
      )}

      {/* Quick actions */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <Link
          to="/buy"
          className="bg-white border border-slate-200 hover:border-emerald-500 rounded-2xl p-4 flex items-center gap-3 transition"
        >
          <ShoppingBag className="w-5 h-5 text-emerald-600" />
          <span className="text-sm font-semibold text-slate-800">Browse Vehicles</span>
        </Link>
        <Link
          to="/sell"
          className="bg-white border border-slate-200 hover:border-emerald-500 rounded-2xl p-4 flex items-center gap-3 transition"
        >
          <PlusCircle className="w-5 h-5 text-emerald-600" />
          <span className="text-sm font-semibold text-slate-800">Sell a Vehicle</span>
        </Link>
        <Link
          to="/service"
          className="bg-white border border-slate-200 hover:border-emerald-500 rounded-2xl p-4 flex items-center gap-3 transition"
        >
          <Wrench className="w-5 h-5 text-emerald-600" />
          <span className="text-sm font-semibold text-slate-800">Book Service</span>
        </Link>
      </div>

      {/* My Sell toggle card */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-visible">
        <button
          type="button"
          onClick={handleToggleMySell}
          className="w-full p-5 flex items-center justify-between text-left hover:bg-slate-50 rounded-2xl transition cursor-pointer"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Car className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-slate-900">My Sell</h2>
              <p className="text-xs text-slate-500">
                View, edit, or delete vehicles you have listed for sale
              </p>
            </div>
          </div>
          {showMySell ? (
            <ChevronUp className="w-5 h-5 text-slate-400 shrink-0" />
          ) : (
            <ChevronDown className="w-5 h-5 text-slate-400 shrink-0" />
          )}
        </button>

        {showMySell && (
          <div className="border-t border-slate-100 p-4 sm:p-5 space-y-4">
            {feedback.message && (
              <div
                className={`flex items-center gap-2 p-3 rounded-xl text-xs font-medium ${
                  feedback.type === 'success'
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                    : 'bg-red-50 text-red-800 border border-red-200'
                }`}
              >
                {feedback.type === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
                ) : (
                  <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
                )}
                <span>{feedback.message}</span>
              </div>
            )}

            {listingsLoading ? (
              <div className="py-8 flex items-center justify-center gap-2 text-sm text-slate-500">
                <Loader2 className="w-4 h-4 animate-spin text-emerald-600" />
                <span>Loading your listings...</span>
              </div>
            ) : listingsError ? (
              <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700">
                {listingsError}
              </div>
            ) : myListings.length === 0 ? (
              <div className="py-8 text-center space-y-3">
                <p className="text-sm text-slate-500">
                  No vehicle listed yet.
                </p>
                <Link
                  to="/sell"
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition"
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>Sell Your First Vehicle</span>
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {myListings.map((vehicle) => {
                  const thumb = getListingImage(vehicle);
                  return (
                    <div
                      key={vehicle.id}
                      className="relative flex items-start gap-3.5 p-3 border border-slate-200 rounded-xl hover:border-slate-300 transition"
                    >
                      <div className="w-24 h-20 rounded-lg bg-slate-100 overflow-hidden shrink-0 flex items-center justify-center">
                        {thumb ? (
                          <img
                            src={thumb}
                            alt={vehicle.title}
                            className="w-full h-full object-cover"
                          />
                        ) : vehicle.vehicle_type === '2W' ? (
                          <Bike className="w-7 h-7 text-slate-300" />
                        ) : (
                          <Car className="w-7 h-7 text-slate-300" />
                        )}
                      </div>

                      <div className="flex-1 min-w-0 pr-8">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="text-sm font-bold text-slate-900 truncate">
                            {vehicle.brand} {vehicle.title}
                          </h3>
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                              vehicle.is_approved
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : 'bg-amber-50 text-amber-700 border border-amber-200'
                            }`}
                          >
                            {vehicle.is_approved ? 'Live' : 'Pending Approval'}
                          </span>
                        </div>
                        <p className="text-sm font-extrabold text-slate-900 mt-0.5">
                          ₹{Number(vehicle.price || 0).toLocaleString('en-IN')}
                        </p>
                        <p className="text-xs text-slate-500 mt-0.5 truncate">
                          {vehicle.vehicle_type} • {vehicle.fuel_type} • {vehicle.city || 'India'}
                        </p>
                      </div>

                      {/* 3-dot menu */}
                      <div className="relative" data-listing-menu>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setOpenMenuId((prev) => (prev === vehicle.id ? null : vehicle.id));
                          }}
                          aria-label="Listing options"
                          className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-800 cursor-pointer"
                        >
                          <MoreVertical className="w-4 h-4" />
                        </button>

                        {openMenuId === vehicle.id && (
                          <div className="absolute right-0 top-9 z-30 w-36 bg-white border border-slate-200 rounded-xl shadow-lg py-1 overflow-hidden">
                            <button
                              type="button"
                              onClick={() => openEditModal(vehicle)}
                              className="w-full px-3.5 py-2 text-left text-xs font-semibold text-slate-700 hover:bg-slate-50 flex items-center gap-2 cursor-pointer"
                            >
                              <Pencil className="w-3.5 h-3.5 text-emerald-600" />
                              <span>Edit</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setOpenMenuId(null);
                                setDeletingVehicle(vehicle);
                              }}
                              className="w-full px-3.5 py-2 text-left text-xs font-semibold text-red-600 hover:bg-red-50 flex items-center gap-2 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Delete</span>
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Logout confirmation modal */}
      {showLogoutModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-xl border border-slate-100">
            <h3 className="text-lg font-extrabold text-slate-900">Log out of Squirrel?</h3>
            <p className="text-sm text-slate-500 mt-1.5">
              You&apos;ll need to log in again to sell or manage your vehicle listings.
            </p>
            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowLogoutModal(false)}
                className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-700 border border-slate-300 hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowLogoutModal(false);
                  logout();
                }}
                className="px-4 py-2 rounded-xl text-sm font-semibold text-white bg-red-600 hover:bg-red-700 cursor-pointer"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete listing confirmation modal */}
      {deletingVehicle && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-xl border border-slate-100">
            <h3 className="text-lg font-extrabold text-slate-900">Delete listing?</h3>
            <p className="text-sm text-slate-500 mt-1.5">
              Remove <strong>{deletingVehicle.brand} {deletingVehicle.title}</strong>? This action cannot be undone.
            </p>
            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                disabled={deleteLoading}
                onClick={() => setDeletingVehicle(null)}
                className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-700 border border-slate-300 hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleteLoading}
                onClick={handleConfirmDelete}
                className="px-4 py-2 rounded-xl text-sm font-semibold text-white bg-red-600 hover:bg-red-700 disabled:bg-red-400 cursor-pointer"
              >
                {deleteLoading ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit listing modal */}
      {editingVehicle && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 shadow-xl border border-slate-100">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-extrabold text-slate-900">Edit Vehicle Listing</h3>
              <button
                type="button"
                onClick={() => setEditingVehicle(null)}
                className="p-1.5 rounded-full hover:bg-slate-100 text-slate-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {editError && (
              <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-medium text-red-700">
                {editError}
              </div>
            )}

            <form onSubmit={handleEditSave} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Brand *</label>
                  <input
                    value={editForm.brand}
                    onChange={(e) => setEditForm((p) => ({ ...p, brand: e.target.value }))}
                    required
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-emerald-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Model / Title *</label>
                  <input
                    value={editForm.title}
                    onChange={(e) => setEditForm((p) => ({ ...p, title: e.target.value }))}
                    required
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-emerald-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Type *</label>
                  <select
                    value={editForm.vehicle_type}
                    onChange={(e) => {
                      const nextType = e.target.value;
                      setEditForm((p) => ({
                        ...p,
                        vehicle_type: nextType,
                        fuel_type:
                          nextType === '2W' && !['PETROL', 'ELECTRIC'].includes(p.fuel_type)
                            ? 'PETROL'
                            : p.fuel_type,
                      }));
                    }}
                    className="w-full px-2.5 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                  >
                    <option value="2W">2-Wheeler</option>
                    <option value="4W">4-Wheeler</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Fuel *</label>
                  <select
                    value={editForm.fuel_type}
                    onChange={(e) => setEditForm((p) => ({ ...p, fuel_type: e.target.value }))}
                    className="w-full px-2.5 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                  >
                    {editFuelOptions.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Price (₹) *</label>
                  <input
                    type="number"
                    min="1"
                    value={editForm.price}
                    onChange={(e) => setEditForm((p) => ({ ...p, price: e.target.value }))}
                    required
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Address / Area</label>
                <input
                  value={editForm.address}
                  onChange={(e) => setEditForm((p) => ({ ...p, address: e.target.value }))}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">City *</label>
                  <input
                    value={editForm.city}
                    onChange={(e) => setEditForm((p) => ({ ...p, city: e.target.value }))}
                    required
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">State</label>
                  <input
                    value={editForm.state}
                    onChange={(e) => setEditForm((p) => ({ ...p, state: e.target.value }))}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Pincode</label>
                  <input
                    maxLength={6}
                    value={editForm.pincode}
                    onChange={(e) => setEditForm((p) => ({ ...p, pincode: e.target.value }))}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Description</label>
                <textarea
                  rows="3"
                  value={editForm.description}
                  onChange={(e) => setEditForm((p) => ({ ...p, description: e.target.value }))}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Add More Photos (Optional, max 10)
                </label>
                <label className="flex items-center justify-center gap-2 w-full py-2.5 border border-dashed border-slate-300 rounded-lg text-xs font-medium text-slate-600 hover:bg-slate-50 cursor-pointer">
                  <Upload className="w-4 h-4 text-slate-400" />
                  <span>
                    {editImages.length > 0
                      ? `${editImages.length} new photo(s) selected`
                      : 'Choose images'}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={(e) => setEditImages(Array.from(e.target.files).slice(0, 10))}
                    className="hidden"
                  />
                </label>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingVehicle(null)}
                  className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-700 border border-slate-300 hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={editSaving}
                  className="px-5 py-2 rounded-xl text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-400 cursor-pointer"
                >
                  {editSaving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}