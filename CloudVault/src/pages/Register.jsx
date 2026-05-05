import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { User, Mail, Lock, Cloud, Eye, EyeOff, ShieldCheck, ArrowRight, Loader2 } from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

const Register = () => {
  const navigate = useNavigate();
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false); // Button par loading dikhane ke liye

  // 1. State for Form Data
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'USER' // Default role
  });

  // 2. Input Change Handler
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // 3. Form Submit Handler
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validation: Check if passwords match
    if (formData.password !== formData.confirmPassword) {
      return toast.error("Passwords do not match!");
    }

    setLoading(true);
    try {
      const response = await axios.post('http://localhost:5000/api/auth/register', {
        name: formData.name,
        email: formData.email,
        password: formData.password,
        role: formData.role
      });

      toast.success("Account created successfully! Please login.");
      navigate('/login'); // Signup ke baad login page par bhej dena
    } catch (error) {
      toast.error(error.response?.data?.message || "Registration failed!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full flex items-center justify-center font-sans overflow-hidden bg-slate-950">
      {/* Background and overlays (wahi pehle wala elegant design) */}
      <div className="fixed inset-0 z-0">
        <img 
          src="https:a//images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=2564&auto=format&fit=crops" 
          className="w-full h-full object-cover opacity-60 scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-slate-950/80 via-transparent to-slate-950/80 backdrop-blur-[3px]"></div>
      </div>

      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="relative z-10 w-full max-w-[480px] mx-4"
      >
        <div className="bg-white/[0.07] backdrop-blur-2xl border border-white/10 rounded-[2.5rem] shadow-2xl p-10">
          
          <div className="flex flex-col items-center mb-8">
            <Cloud className="w-12 h-12 text-indigo-500 mb-4" />
            <h2 className="text-3xl font-black text-white tracking-tight">CloudVault</h2>
            <p className="text-slate-400 text-sm mt-2">SECURE MEDIA STORAGE</p>
          </div>

          {/* 4. Form Submission */}
          <form onSubmit={handleSubmit} className="space-y-4">
            
            {/* Name Input */}
            <div className="relative group">
              <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-indigo-400" />
              <input 
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                placeholder="Full Name"
                className="w-full pl-12 pr-4 py-4 bg-slate-900/40 border border-white/5 rounded-2xl text-white outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>

            {/* Email Input */}
            <div className="relative group">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-indigo-400" />
              <input 
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                required
                placeholder="Email Address"
                className="w-full pl-12 pr-4 py-4 bg-slate-900/40 border border-white/5 rounded-2xl text-white outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>

            {/* Password Input */}
            <div className="relative group">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-indigo-400" />
              <input 
                name="password"
                type={showPass ? "text" : "password"}
                value={formData.password}
                onChange={handleChange}
                required
                placeholder="Password"
                className="w-full pl-12 pr-12 py-4 bg-slate-900/40 border border-white/5 rounded-2xl text-white outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
              <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400">
                {showPass ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>

            {/* Confirm Password Input */}
            <div className="relative group">
              <ShieldCheck className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-indigo-400" />
              <input 
                name="confirmPassword"
                type="password"
                value={formData.confirmPassword}
                onChange={handleChange}
                required
                placeholder="Confirm Password"
                className="w-full pl-12 pr-4 py-4 bg-slate-900/40 border border-white/5 rounded-2xl text-white outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>

            {/* Submit Button with Loading State */}
            <motion.button 
              disabled={loading}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="w-full py-4 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-2xl shadow-xl flex items-center justify-center gap-2 transition-all mt-6"
            >
              {loading ? (
                <Loader2 className="w-6 h-6 animate-spin" />
              ) : (
                <>Get Started <ArrowRight className="w-5 h-5" /></>
              )}
            </motion.button>
          </form>

          <div className="mt-8 text-center text-slate-400 text-sm">
            Already have an account? 
            <button onClick={() => navigate('/login')} className="ml-2 text-indigo-400 font-bold hover:text-indigo-300">Sign In</button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default Register;