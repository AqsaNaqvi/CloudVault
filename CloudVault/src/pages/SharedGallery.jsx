import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Cloud, LayoutDashboard, Image as ImageIcon, Link as LinkIcon, Search, ArrowLeft, Globe, User } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';

const SharedGallery = () => {
  const navigate = useNavigate();
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    fetchSharedFiles();
  }, []);

  const fetchSharedFiles = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get('http://localhost:5000/api/files/shared-gallery', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setFiles(res.data);
    } catch (err) {
      toast.error("Failed to load community gallery");
    } finally {
      setLoading(false);
    }
  };

  const copyLink = (url) => {
    navigator.clipboard.writeText(url);
    toast.success("Public Link Copied!", { icon: '🔗' });
  };

  const filteredFiles = files.filter(f => f.fileName.toLowerCase().includes(searchQuery.toLowerCase()));

  return (
    <div className="min-h-screen bg-[#050505] text-slate-300 font-sans">
      
      {/* Top Navigation Bar */}
      <header className="h-20 border-b border-white/5 flex items-center justify-between px-10 bg-[#0a0c10]/80 backdrop-blur-2xl sticky top-0 z-50">
        <div className="flex items-center gap-6">
          <button onClick={() => navigate('/dashboard')} className="p-2 hover:bg-white/5 rounded-xl transition-all">
            <ArrowLeft size={20} />
          </button>
          <div className="flex items-center gap-3">
            <Globe className="text-indigo-500 w-6 h-6" />
            <h1 className="text-xl font-black text-white tracking-tight">Community Gallery</h1>
          </div>
        </div>

        <div className="relative w-96 hidden md:block">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 w-4 h-4" />
          <input 
            type="text" 
            placeholder="Search community media..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-white/5 border border-white/10 rounded-xl py-2 pl-12 pr-4 text-sm focus:ring-2 focus:ring-indigo-500/20 outline-none"
          />
        </div>

        <div className="flex items-center gap-4">
           <span className="text-xs font-bold text-slate-500 uppercase tracking-widest bg-white/5 px-3 py-1 rounded-full">Public Hub</span>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-10">
        <div className="mb-12">
          <h2 className="text-4xl font-black text-white mb-2">Explore Assets</h2>
          <p className="text-slate-500">Discover media hosted by our community members.</p>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {[1,2,3,4,5,6].map(n => <div key={n} className="h-64 bg-white/5 animate-pulse rounded-[2.5rem]"></div>)}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {filteredFiles.map((file) => (
              <motion.div 
                key={file.id}
                whileHover={{ y: -5 }}
                className="group bg-[#11141d] border border-white/5 rounded-[2.5rem] overflow-hidden shadow-2xl transition-all duration-300 hover:border-indigo-500/30"
              >
                {/* Media Preview */}
                <div className="h-48 relative overflow-hidden bg-slate-900">
                  <img src={file.fileUrl} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" alt="" />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-4">
                    <button onClick={() => copyLink(file.fileUrl)} className="bg-white text-black p-3 rounded-2xl hover:bg-indigo-500 hover:text-white transition-all">
                      <LinkIcon size={20} />
                    </button>
                    <a href={file.fileUrl} target="_blank" className="bg-white/20 backdrop-blur-md text-white p-3 rounded-2xl hover:bg-white/40 transition-all">
                      <ImageIcon size={20} />
                    </a>
                  </div>
                </div>

                {/* Info Card */}
                <div className="p-6">
                  <h3 className="text-white font-bold text-sm truncate mb-3">{file.fileName}</h3>
                  <div className="flex items-center justify-between border-t border-white/5 pt-4">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 bg-indigo-600/20 rounded-full flex items-center justify-center text-[10px] text-indigo-400 font-bold">
                        {file.user.name.charAt(0)}
                      </div>
                      <span className="text-xs text-slate-400 font-medium">{file.user.name}</span>
                    </div>
                    <span className="text-[10px] bg-white/5 px-2 py-1 rounded text-slate-500 font-black uppercase tracking-tighter">
                      {file.fileType.split('/')[1]}
                    </span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default SharedGallery;