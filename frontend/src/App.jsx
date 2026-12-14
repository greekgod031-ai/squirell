import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ScrollToTop from './ScrollToTop';
import LocationPromptModal from './components/LocationPromptModal';
import AuthModal from './components/AuthModal';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import Buy from './pages/Buy';
import Sell from './pages/Sell';
import Service from './pages/Service';
import Profile from './pages/Profile';
import VehicleDetail from './pages/VehicleDetail';

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <ScrollToTop />
        <LocationPromptModal />
        <AuthModal />
        <div className="min-h-screen flex flex-col bg-gray-50 text-gray-800 pb-24 md:pb-0">
          <Navbar />
          <div className="flex-1">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/buy" element={<Buy />} />
              <Route path="/sell" element={<Sell />} />
              <Route path="/service" element={<Service />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/vehicle/:id" element={<VehicleDetail />} />
            </Routes>
          </div>
          <Footer />
        </div>
      </Router>
    </AuthProvider>
  );
}