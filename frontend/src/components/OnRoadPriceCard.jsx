import React, { useState } from 'react';
import { MapPin, ShieldCheck, FileText, CheckCircle2, Phone, Calendar } from 'lucide-react';

export default function OnRoadPriceCard({ vehicle }) {
  const [activeTab, setActiveTab] = useState('price'); // 'price' | 'testdrive'
  const [booked, setBooked] = useState(false);
  const [phone, setPhone] = useState('');

  const exShowroom = Number(vehicle?.price) || 499000;
  
  // MP (Bhopal) RTO & Insurance Estimates
  const rto = Math.round(exShowroom * 0.08); // ~8% MP RTO
  const insurance = Math.round(exShowroom * 0.045); // ~4.5% Comprehensive
  const otherCharges = 2500; // FASTag + Hypothecation + MCD
  const onRoadTotal = exShowroom + rto + insurance + otherCharges;

  const handleBooking = (e) => {
    e.preventDefault();
    if (phone.length >= 10) {
      setBooked(true);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 mt-6">
      {/* Top Header & Tabs */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-4 border-b border-gray-100 gap-3">
        <div>
          <div className="flex items-center gap-1.5 text-xs font-semibold text-orange-600 bg-orange-50 px-2.5 py-1 rounded-full w-fit">
            <MapPin className="w-3.5 h-3.5" /> Bhopal, MP
          </div>
          <h3 className="text-lg font-bold text-gray-900 mt-1">
            {activeTab === 'price' ? 'Estimated On-Road Price' : 'Book a Free Test Drive'}
          </h3>
        </div>

        <div className="flex bg-gray-100 p-1 rounded-xl text-xs font-semibold">
          <button
            onClick={() => setActiveTab('price')}
            className={`px-3 py-1.5 rounded-lg transition ${
              activeTab === 'price' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-900'
            }`}
          >
            Price Breakup
          </button>
          <button
            onClick={() => setActiveTab('testdrive')}
            className={`px-3 py-1.5 rounded-lg transition ${
              activeTab === 'testdrive' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-900'
            }`}
          >
            Test Drive
          </button>
        </div>
      </div>

      {/* TAB 1: ON-ROAD PRICE BREAKUP */}
      {activeTab === 'price' && (
        <div className="pt-4 space-y-3">
          <div className="flex justify-between text-sm text-gray-600">
            <span>Ex-Showroom Price</span>
            <span className="font-semibold text-gray-900">₹{exShowroom.toLocaleString('en-IN')}</span>
          </div>

          <div className="flex justify-between text-sm text-gray-600">
            <span className="flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5 text-gray-400" /> RTO & Registration (MP)
            </span>
            <span className="font-medium text-gray-900">₹{rto.toLocaleString('en-IN')}</span>
          </div>

          <div className="flex justify-between text-sm text-gray-600">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-gray-400" /> Comprehensive Insurance (1+3 Yr)
            </span>
            <span className="font-medium text-gray-900">₹{insurance.toLocaleString('en-IN')}</span>
          </div>

          <div className="flex justify-between text-sm text-gray-600">
            <span>FASTag & Municipal Cess</span>
            <span className="font-medium text-gray-900">₹{otherCharges.toLocaleString('en-IN')}</span>
          </div>

          <div className="mt-4 pt-3 border-t border-dashed border-gray-200 flex items-center justify-between">
            <div>
              <span className="text-xs text-gray-400 block">Total On-Road (Bhopal)</span>
              <span className="text-xl font-extrabold text-orange-600">
                ₹{onRoadTotal.toLocaleString('en-IN')}*
              </span>
            </div>
            <button
              onClick={() => setActiveTab('testdrive')}
              className="bg-orange-500 hover:bg-orange-600 text-white text-xs font-semibold px-4 py-2.5 rounded-xl transition shadow-md shadow-orange-500/10"
            >
              Get Dealer Offers
            </button>
          </div>
        </div>
      )}

      {/* TAB 2: TEST DRIVE FORM */}
      {activeTab === 'testdrive' && (
        <div className="pt-4">
          {booked ? (
            <div className="text-center py-6 bg-green-50 rounded-xl p-4 border border-green-200">
              <CheckCircle2 className="w-10 h-10 text-green-600 mx-auto mb-2" />
              <h4 className="font-bold text-gray-900 text-sm">Test Drive Request Submitted!</h4>
              <p className="text-xs text-gray-600 mt-1">
                Authorized showroom in MP Nagar will contact you on +91 {phone} within 2 hours.
              </p>
            </div>
          ) : (
            <form onSubmit={handleBooking} className="space-y-3">
              <p className="text-xs text-gray-500">
                Experience {vehicle?.title || 'the vehicle'} at home or nearest authorized showroom in Bhopal.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="relative">
                  <Phone className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
                  <input
                    type="tel"
                    required
                    placeholder="Mobile Number"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 text-xs border border-gray-200 rounded-xl focus:outline-none focus:border-orange-500"
                  />
                </div>

                <div className="relative">
                  <Calendar className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
                  <input
                    type="date"
                    className="w-full pl-9 pr-3 py-2 text-xs border border-gray-200 rounded-xl focus:outline-none focus:border-orange-500 text-gray-700"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-gray-900 hover:bg-black text-white text-xs font-semibold py-2.5 rounded-xl transition"
              >
                Confirm Free Test Drive
              </button>
            </form>
          )}
        </div>
      )}
    </div>
  );
}