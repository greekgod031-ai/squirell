import { Wrench, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Service() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-16">
      <div className="max-w-md w-full text-center bg-white border border-slate-200 rounded-2xl p-8 shadow-sm">
        <div className="w-14 h-14 mx-auto mb-5 rounded-full bg-emerald-50 flex items-center justify-center">
          <Wrench className="w-7 h-7 text-emerald-600" />
        </div>

        <h1 className="text-2xl font-bold text-slate-900 mb-2">
          Coming Soon to Your Location
        </h1>

        <p className="text-slate-600 text-sm leading-relaxed mb-6">
          Sorry for the inconvenience. Currently we are expanding our network of verified service centres and will be available in your location very soon.
        </p>

        <div className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-full mb-6">
          <MapPin className="w-3.5 h-3.5" />
          <span>Expanding across cities</span>
        </div>

        <div>
          <Link
            to="/buy"
            className="inline-block w-full py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-lg transition"
          >
            Explore Vehicles to Buy
          </Link>
        </div>
      </div>
    </div>
  );
}