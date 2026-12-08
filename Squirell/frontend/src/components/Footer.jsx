import React from 'react';
import { useNavigate } from 'react-router-dom';

export default function Footer() {
  const navigate = useNavigate();

  return (
    <footer className="w-full bg-white border-t border-gray-100 pt-10 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        
        {/* DOORSTEP SERVICING BANNER */}
        <section className="space-y-3">
          <div className="text-center space-y-1">
            <h3 className="text-2xl font-black text-gray-900 tracking-tight">Easy Doorstep Servicing</h3>
            <p className="text-xs sm:text-sm text-gray-500">
              Book regular maintenance and repairs from trusted local mechanics
            </p>
          </div>

          <div className="bg-[#00875a] text-white rounded-2xl px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm">
            <span className="text-xs sm:text-sm font-semibold tracking-wide text-center sm:text-left">
              Need Servicing for Your Vehicle? Book with our trusted local partner
            </span>
            <button
              onClick={() => navigate('/service')}
              className="border border-white hover:bg-white hover:text-[#00875a] text-white text-xs font-bold px-6 py-2 rounded-xl transition whitespace-nowrap"
            >
              Book Now
            </button>
          </div>
        </section>

        {/* BOTTOM STRIP */}
        <div className="pt-4 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-gray-400">
          <span className="font-bold text-gray-800">
            Squirrel <span className="font-normal text-gray-400">• Indian Vehicle Marketplace</span>
          </span>
          <p>© {new Date().getFullYear()} Squirrel Technologies. All rights reserved.</p>
        </div>

      </div>
    </footer>
  );
}