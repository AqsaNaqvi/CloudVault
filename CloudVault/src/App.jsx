import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

// Pages (Abhi hum inhein niche banayenge)
import Register from './pages/Register';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import AdminPanel from './pages/AdminPanel';
import SharedGallery from './pages/SharedGallery';


function App() {
  return (
    <Router>
      {/* Toast notifications pure app mein kahin bhi show ho saken gi */}
      <Toaster position="top-center" reverseOrder={false} />
      
      <Routes>
        {/* 1. Default rasta agar koi sirf website khole to Register par jaye */}
        <Route path="/" element={<Navigate to="/register" />} />

        {/* 2. Authentication Routes */}
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />

        {/* 3. Main Application Route (Dashboard) */}
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/admin" element={<AdminPanel />} />
        <Route path="/shared-gallery" element={<SharedGallery />} />

        {/* 4. 404 Page (Optional: Agar koi galat URL likhe) */}
        <Route path="*" element={<div className="text-white bg-slate-950 h-screen flex items-center justify-center">404 - Page Not Found</div>} />
      </Routes>
    </Router>
  );
}

export default App;