import { Link } from 'react-router-dom';
import { User, Mail, Phone, MapPin, LogOut, ShoppingBag, PlusCircle, Wrench } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getSavedLocation } from '../utils/locationService';

export default function Profile() {
  const { user, openAuthModal, logout } = useAuth();
  const savedLocation = getSavedLocation();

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
          onClick={logout}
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
    </div>
  );
}