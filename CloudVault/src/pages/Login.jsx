import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Mail, Lock, Cloud, Eye, EyeOff, LogIn, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';

const Login = () => {
  const navigate = useNavigate();
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  // 1. Form State
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });

  // 2. Handler for inputs
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // 3. Login Submit Logic
  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await axios.post('http://localhost:5000/api/auth/login', {
        email: formData.email,
        password: formData.password
      });

      // SUCCESS: Token aur User Info save karna
      const { token, user } = response.data;
      localStorage.setItem('token', token); // Sab se zaroori line
      localStorage.setItem('user', JSON.stringify(user)); // User details dashboard ke liye

      toast.success(`Welcome back, ${user.name}!`);
      
      // Dashboard par navigate karna
      navigate('/dashboard');

    } catch (error) {
      // ERROR: Backend se aane wala message dikhana
      toast.error(error.response?.data?.message || "Invalid Email or Password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full flex items-center justify-center font-sans overflow-hidden bg-slate-950">
      {/* Background stays the same */}
      <div className="fixed inset-0 z-0">
        <img 
          src="https://images.unsplash.com/photo-1614850523296-d8c1af93d400?q=80&w=2070&auto=format&fit=crop" 
          className="w-full h-full object-cover opacity-50 scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-slate-950/90 via-transparent to-slate-950/90 backdrop-blur-[2px]"></div>
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative z-10 w-full max-w-[450px] mx-4"
      >
        <div className="bg-white/[0.05] backdrop-blur-2xl border border-white/10 rounded-[2.5rem] p-10 shadow-2xl">
          <div className="flex flex-col items-center mb-10">
            <div className="w-16 h-16 bg-indigo-600 rounded-2xl flex items-center justify-center mb-4 shadow-lg shadow-indigo-500/30">
              <Cloud className="w-8 h-8 text-white" />
            </div>
            <h2 className="text-3xl font-black text-white">Welcome Back</h2>
            <p className="text-slate-400 text-sm mt-2 font-medium">LOGIN TO YOUR VAULT</p>
          </div>

          {/* Form starts here */}
          <form onSubmit={handleLogin} className="space-y-5">
            <div className="relative group">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-indigo-400" />
              <input 
                name="email"
                type="email"
                required
                value={formData.email}
                onChange={handleChange}
                placeholder="Email Address" 
                className="w-full pl-12 pr-4 py-4 bg-slate-900/40 border border-white/5 rounded-2xl text-white outline-none focus:ring-2 focus:ring-indigo-500/20" 
              />
            </div>

            <div className="relative group">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-indigo-400" />
              <input 
                name="password"
                type={showPass ? "text" : "password"}
                required
                value={formData.password}
                onChange={handleChange}
                placeholder="Password" 
                className="w-full pl-12 pr-12 py-4 bg-slate-900/40 border border-white/5 rounded-2xl text-white outline-none focus:ring-2 focus:ring-indigo-500/20" 
              />
              <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white">
                {showPass ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>

            <motion.button 
              disabled={loading}
              whileHover={{ y: -2 }} 
              whileTap={{ scale: 0.98 }} 
              className="w-full py-4 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-2xl shadow-xl flex items-center justify-center gap-2 mt-6"
            >
              {loading ? (
                <Loader2 className="w-6 h-6 animate-spin" />
              ) : (
                <>Sign In <LogIn size={20} /></>
              )}
            </motion.button>
          </form>

          <div className="mt-8 text-center">
            <p className="text-slate-400 text-sm">
              Don't have an account? 
              <button onClick={() => navigate('/register')} className="ml-2 text-indigo-400 font-bold hover:text-indigo-300">Register Now</button>
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default Login;