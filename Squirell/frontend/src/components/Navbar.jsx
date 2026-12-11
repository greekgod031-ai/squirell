import { useState, useEffect } from 'react';
import { Link, NavLink } from 'react-router-dom';
import {
  MapPin,
  User,
  Home,
  ShoppingBag,
  PlusCircle,
  Wrench
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const LOCATION_STORAGE_KEY = 'squirrel_user_location';

function formatNavbarLocation(loc) {
  if (!loc) return '';
  if (loc.fullLabel && loc.fullLabel.includes(',')) {
    return loc.fullLabel.trim();
  }
  const city = (loc.city || loc.title || '').trim();
  const state = (loc.state || '').trim();
  if (city && state && city.toLowerCase() !== state.toLowerCase()) {
    return `${city}, ${state}`;
  }
  return city || state;
}

export default function Navbar() {
  const { user, openAuthModal } = useAuth();
  const [userLocationLabel, setUserLocationLabel] = useState(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem(LOCATION_STORAGE_KEY) || 'null');
      return formatNavbarLocation(saved);
    } catch {
      return '';
    }
  });

  useEffect(() => {
    const syncLocation = (e) => {
      const loc = e && 'detail' in e ? e.detail : null;
      setUserLocationLabel(formatNavbarLocation(loc));
    };

    window.addEventListener('squirrel:locationChanged', syncLocation);
    return () => {
      window.removeEventListener('squirrel:locationChanged', syncLocation);
    };
  }, []);

  const navLinkClass = ({ isActive }) =>
    isActive
      ? 'text-red-600 border-b-2 border-red-600 pb-1 font-semibold'
      : 'text-slate-600 hover:text-slate-900 pb-1 font-semibold transition';

  const bottomIconClass = ({ isActive }) =>
    `p-2.5 rounded-xl transition active:scale-95 flex items-center justify-center ${
      isActive
        ? 'text-slate-900 bg-slate-100/80'
        : 'text-slate-400 hover:text-slate-700'
    }`;

  const firstName = user?.name ? user.name.split(' ')[0] : '';

  return (
    <>
      <nav className="sticky top-0 z-50 w-full bg-white border-b border-slate-200">
        <div className="w-full px-4 sm:px-6 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-3 sm:gap-5 min-w-0">
            <Link
              to="/"
              className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 shrink-0"
            >
              Squirrel
            </Link>
            <button
              type="button"
              onClick={() => window.dispatchEvent(new Event('squirrel:openLocationModal'))}
              title={userLocationLabel || 'Select Location'}
              className="flex items-center gap-1.5 text-xs sm:text-sm font-medium text-slate-600 hover:text-slate-900 border-l border-slate-200 pl-3 sm:pl-5 cursor-pointer min-w-0"
            >
              <MapPin className="w-4 h-4 text-emerald-600 shrink-0" />
              <span
                className={`truncate max-w-[145px] sm:max-w-[260px] ${
                  userLocationLabel ? 'font-semibold text-slate-900' : ''
                }`}
              >
                {userLocationLabel || 'Select Location'}
              </span>
            </button>
          </div>

          <div className="hidden md:flex items-center gap-6 lg:gap-8 text-sm">
            <NavLink to="/" end className={navLinkClass}>Home</NavLink>
            <NavLink to="/buy" className={navLinkClass}>Buy</NavLink>
            <NavLink to="/sell" className={navLinkClass}>Sell</NavLink>
            <NavLink to="/service" className={navLinkClass}>Service</NavLink>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {user ? (
              <Link
                to="/profile"
                className="px-3 py-1.5 text-xs sm:text-sm font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200/80 rounded-lg flex items-center gap-2 transition"
              >
                <span className="w-5 h-5 rounded-full bg-emerald-600 text-white text-xs flex items-center justify-center font-bold">
                  {firstName.charAt(0).toUpperCase()}
                </span>
                <span className="max-w-[85px] truncate">{firstName}</span>
              </Link>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => openAuthModal('login')}
                  aria-label="Profile"
                  className="hidden md:block p-2 text-slate-600 hover:text-slate-900 cursor-pointer"
                >
                  <User className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={() => openAuthModal('login')}
                  className="px-3.5 sm:px-4 py-1.5 text-xs sm:text-sm font-semibold text-emerald-700 border border-emerald-600 rounded-lg hover:bg-emerald-50 transition cursor-pointer"
                >
                  Login
                </button>
              </>
            )}
          </div>
        </div>
      </nav>

      <nav
        aria-label="Mobile Bottom Navigation"
        className="md:hidden fixed bottom-3 left-3 right-3 z-50 bg-white/95 backdrop-blur-md border border-slate-200/80 rounded-2xl shadow-lg shadow-slate-900/10 px-3 py-2 flex items-center justify-around"
      >
        <NavLink to="/" end aria-label="Home" className={bottomIconClass}>
          {({ isActive }) => (
            <Home className="w-6 h-6" strokeWidth={isActive ? 2.5 : 1.8} />
          )}
        </NavLink>

        <NavLink to="/buy" aria-label="Buy" className={bottomIconClass}>
          {({ isActive }) => (
            <ShoppingBag className="w-6 h-6" strokeWidth={isActive ? 2.5 : 1.8} />
          )}
        </NavLink>

        <NavLink to="/sell" aria-label="Sell" className={bottomIconClass}>
          {({ isActive }) => (
            <PlusCircle className="w-6 h-6" strokeWidth={isActive ? 2.5 : 1.8} />
          )}
        </NavLink>

        <NavLink to="/service" aria-label="Service" className={bottomIconClass}>
          {({ isActive }) => (
            <Wrench className="w-6 h-6" strokeWidth={isActive ? 2.5 : 1.8} />
          )}
        </NavLink>

        <NavLink to="/profile" aria-label="Profile" className={bottomIconClass}>
          {({ isActive }) => (
            <User className="w-6 h-6" strokeWidth={isActive ? 2.5 : 1.8} />
          )}
        </NavLink>
      </nav>
    </>
  );
}