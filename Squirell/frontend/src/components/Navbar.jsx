import { useState, useEffect } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { MapPin, User, Menu, X } from 'lucide-react';

const LOCATION_STORAGE_KEY = 'squirrel_user_location';

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [userCity, setUserCity] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(LOCATION_STORAGE_KEY) || 'null');
      return saved?.city || saved?.title || '';
    } catch {
      return '';
    }
  });

  useEffect(() => {
    const syncLocation = (e) => {
      try {
        const loc =
          e?.detail || JSON.parse(localStorage.getItem(LOCATION_STORAGE_KEY) || 'null');
        setUserCity(loc?.city || loc?.title || '');
      } catch {
        setUserCity('');
      }
    };

    window.addEventListener('squirrel:locationChanged', syncLocation);
    window.addEventListener('storage', syncLocation);
    return () => {
      window.removeEventListener('squirrel:locationChanged', syncLocation);
      window.removeEventListener('storage', syncLocation);
    };
  }, []);

  const navLinkClass = ({ isActive }) =>
    isActive
      ? 'text-red-600 border-b-2 border-red-600 pb-1 font-semibold'
      : 'text-slate-600 hover:text-slate-900 pb-1 font-semibold transition';

  const mobileLinkClass = ({ isActive }) =>
    isActive
      ? 'block py-2.5 px-3 rounded-lg bg-red-50 text-red-600 font-semibold'
      : 'block py-2.5 px-3 rounded-lg text-slate-700 hover:bg-slate-100 font-medium';

  return (
    <nav className="sticky top-0 z-50 w-full bg-white border-b border-slate-200">
      <div className="w-full px-4 sm:px-6 py-3.5 flex items-center justify-between">
        <div className="flex items-center gap-3 sm:gap-5">
          <Link to="/" className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900">
            Squirrel
          </Link>
          <button
            type="button"
            onClick={() => window.dispatchEvent(new Event('squirrel:openLocationModal'))}
            className="flex items-center gap-1.5 text-xs sm:text-sm font-medium text-slate-600 hover:text-slate-900 border-l border-slate-200 pl-3 sm:pl-5 cursor-pointer"
          >
            <MapPin className="w-4 h-4 text-emerald-600 shrink-0" />
            <span className={userCity ? 'font-semibold text-slate-900' : ''}>
              {userCity || 'Select Location'}
            </span>
          </button>
        </div>

        <div className="hidden md:flex items-center gap-6 lg:gap-8 text-sm">
          <NavLink to="/" end className={navLinkClass}>Home</NavLink>
          <NavLink to="/buy" className={navLinkClass}>Buy</NavLink>
          <NavLink to="/sell" className={navLinkClass}>Sell</NavLink>
          <NavLink to="/service" className={navLinkClass}>Service</NavLink>
        </div>

        <div className="flex items-center gap-2 sm:gap-4">
          <button className="hidden sm:block p-2 text-slate-600 hover:text-slate-900">
            <User className="w-5 h-5" />
          </button>
          <button className="px-3.5 sm:px-4 py-1.5 text-xs sm:text-sm font-semibold text-emerald-700 border border-emerald-600 rounded-lg hover:bg-emerald-50 transition">
            Login
          </button>

          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="md:hidden p-2 text-slate-700 hover:bg-slate-100 rounded-lg"
            aria-label="Toggle Menu"
          >
            {menuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="md:hidden bg-white border-t border-slate-200 px-4 py-3 space-y-1 shadow-lg">
          <NavLink to="/" end className={mobileLinkClass} onClick={() => setMenuOpen(false)}>Home</NavLink>
          <NavLink to="/buy" className={mobileLinkClass} onClick={() => setMenuOpen(false)}>Buy</NavLink>
          <NavLink to="/sell" className={mobileLinkClass} onClick={() => setMenuOpen(false)}>Sell</NavLink>
          <NavLink to="/service" className={mobileLinkClass} onClick={() => setMenuOpen(false)}>Service</NavLink>
        </div>
      )}
    </nav>
  );
}