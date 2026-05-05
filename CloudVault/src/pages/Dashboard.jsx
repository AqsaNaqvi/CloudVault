import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Cloud, LayoutDashboard, Image as ImageIcon, 
  Upload, LogOut, Trash2, Link as LinkIcon, 
  Plus, Search, User as UserIcon, ShieldCheck, Loader2, X, CheckCircle2
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';

const Dashboard = () => {
  const navigate = useNavigate();
  
  // --- STATES ---
  const [files, setFiles] = useState([]);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  // --- 1. INITIAL LOAD (AUTH CHECK) ---
  useEffect(() => {
    const storedUser = JSON.parse(localStorage.getItem('user'));
    const token = localStorage.getItem('token');

    if (!token) {
      toast.error("Please login first");
      navigate('/login');
      return;
    }

    setUser(storedUser);
    fetchFiles(token);
  }, []);

  // --- 2. FETCH FILES ---
  const fetchFiles = async (token) => {
    try {
      const res = await axios.get('http://localhost:5000/api/files/my-files', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setFiles(res.data);
    } catch (err) {
      toast.error("Failed to load gallery");
    } finally {
      setLoading(false);
    }
  };

  // --- 3. UPLOAD LOGIC ---
  const handleUpload = async () => {
    if (!selectedFile) return toast.error("Select a file first");

    setUploading(true);
    const token = localStorage.getItem('token');
    const formData = new FormData();
    formData.append('file', selectedFile);

    try {
      await axios.post('http://localhost:5000/api/files/upload', formData, {
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'multipart/form-data'
        }
      });

      toast.success("Media Hosted Successfully!");
      setIsUploadOpen(false);
      setSelectedFile(null);
      fetchFiles(token); // Refresh List
    } catch (err) {
      toast.error(err.response?.data?.message || "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  // --- 4. DELETE LOGIC ---
  const handleDelete = async (id) => {
    if(!window.confirm("Are you sure you want to delete this?")) return;
    
    const token = localStorage.getItem('token');
    try {
      await axios.delete(`http://localhost:5000/api/files/delete/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success("Deleted successfully");
      setFiles(files.filter(f => f.id !== id)); // State update
    } catch (err) {
      toast.error("Delete failed");
    }
  };

  // --- 5. UTILITIES ---
  const copyToClipboard = (url) => {
    navigator.clipboard.writeText(url);
    toast.success("Link Copied!", { icon: '🔗' });
  };

  const handleLogout = () => {
    localStorage.clear();
    navigate('/login');
    toast.success("Signed out");
  };

  // Filter files based on search
  const filteredFiles = files.filter(f => f.fileName.toLowerCase().includes(searchQuery.toLowerCase()));

  return (
    <div className="min-h-screen bg-[#0a0c10] text-slate-200 flex font-sans overflow-hidden">
      
      {/* --- SIDEBAR --- */}
      <aside className="w-72 bg-[#11141d] border-r border-white/5 flex flex-col hidden lg:flex">
        <div className="p-10 flex items-center gap-4">
          <div className="bg-indigo-600 p-2.5 rounded-2xl shadow-lg shadow-indigo-600/20">
            <Cloud className="w-7 h-7 text-white" />
          </div>
          <span className="text-2xl font-black tracking-tighter text-white">CloudVault</span>
        </div>

        <nav className="flex-1 px-6 space-y-3 mt-4">
          <div className="bg-indigo-600/10 text-indigo-400 flex items-center gap-4 px-5 py-4 rounded-2xl cursor-pointer">
            <LayoutDashboard size={22} />
            <span className="font-bold text-lg">My Assets</span>
          </div>
          <div 
  onClick={() => navigate('/shared-gallery')} // <--- Ye navigate add karein
  className="text-slate-500 hover:bg-white/5 hover:text-slate-300 flex items-center gap-3 px-4 py-3 rounded-xl cursor-pointer transition-all"
>
  <ImageIcon size={20} />
  <span className="font-semibold">Shared Gallery</span>
</div>
          {user?.role === 'ADMIN' && (
  <div 
    onClick={() => navigate('/admin')} // <--- Ye line add karein
    className="text-white hover:bg-amber-500/5 flex items-center gap-4 px-5 py-4 rounded-2xl cursor-pointer transition-all border border-amber-500/10"
  >
    <ShieldCheck size={22} />
    <span className="font-bold text-lg">Super Admin</span>
  </div>
)}
        </nav>

        <div className="p-6 mt-auto">
          <button onClick={handleLogout} className="w-full flex items-center gap-4 px-5 py-4 text-rose-500 hover:bg-rose-500/10 rounded-2xl transition-all font-bold">
            <LogOut size={22} /> Logout
          </button>
        </div>
      </aside>

      {/* --- MAIN SECTION --- */}
      <main className="flex-1 flex flex-col h-screen relative">
        
        {/* TOP HEADER */}
        <header className="h-24 border-b border-white/5 flex items-center justify-between px-10 bg-[#0a0c10]/80 backdrop-blur-2xl z-20">
          <div className="relative w-[400px]">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 w-5 h-5" />
            <input 
              type="text" 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search your media..." 
              className="w-full bg-white/5 border border-white/10 rounded-2xl py-3 pl-12 pr-4 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 text-white transition-all"
            />
          </div>

          <div className="flex items-center gap-6">
            <div className="text-right hidden sm:block">
              <p className="text-base font-black text-white leading-none mb-1">{user?.name}</p>
              <p className="text-[10px] text-indigo-400 uppercase tracking-[0.2em] font-bold">Premium Node</p>
            </div>
            <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl flex items-center justify-center font-black text-white text-xl shadow-lg">
              {user?.name?.charAt(0)}
            </div>
          </div>
        </header>

        {/* CONTENT AREA */}
        <div className="flex-1 overflow-y-auto p-10 custom-scrollbar">
          
          {/* Welcome Title */}
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
            <div>
              <h1 className="text-5xl font-black text-white tracking-tighter">Your Assets</h1>
              <p className="text-slate-500 mt-2 text-lg">You have {files.length} files hosted on your private server.</p>
            </div>
            <motion.button 
              whileHover={{ scale: 1.05, y: -2 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setIsUploadOpen(true)}
              className="bg-indigo-600 hover:bg-indigo-500 text-white px-8 py-4 rounded-[1.5rem] font-black flex items-center gap-3 shadow-2xl shadow-indigo-600/30 transition-all"
            >
              <Plus size={24} strokeWidth={3} />
              Host New File
            </motion.button>
          </div>

          {/* GRID: Media Cards */}
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-8">
              {[1,2,3,4].map(n => <div key={n} className="h-72 bg-white/5 animate-pulse rounded-[2.5rem]"></div>)}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-8">
              {filteredFiles.map((file) => (
                <motion.div 
                  layout
                  key={file.id}
                  className="group relative bg-[#11141d] border border-white/5 rounded-[2.5rem] overflow-hidden hover:border-indigo-500/50 transition-all duration-500 shadow-xl"
                >
                  {/* Media Preview */}
                  <div className="h-52 relative overflow-hidden bg-slate-900">
                    <img 
                      src={file.fileUrl} 
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" 
                      alt={file.fileName}
                    />
                    {/* Hover Overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0a0c10] via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-all duration-300 flex items-end p-6 justify-between">
                       <button 
                        onClick={() => copyToClipboard(file.fileUrl)}
                        className="bg-white text-slate-900 p-3 rounded-2xl hover:bg-indigo-500 hover:text-white transition-all shadow-lg"
                       >
                         <LinkIcon size={20} strokeWidth={2.5} />
                       </button>
                       <button 
                        onClick={() => handleDelete(file.id)}
                        className="bg-rose-500/20 backdrop-blur-md text-rose-500 p-3 rounded-2xl hover:bg-rose-500 hover:text-white transition-all shadow-lg"
                       >
                         <Trash2 size={20} strokeWidth={2.5} />
                       </button>
                    </div>
                  </div>

                  {/* Info Section */}
                  <div className="p-6">
                    <h3 className="text-white font-bold truncate text-sm mb-2">{file.fileName}</h3>
                    <div className="flex items-center justify-between">
                       <span className="text-[10px] text-slate-500 uppercase font-black tracking-widest">
                         {(file.fileSize / 1024).toFixed(0)} KB
                       </span>
                       <span className="text-[10px] bg-indigo-500/10 text-indigo-400 px-3 py-1 rounded-full font-black border border-indigo-500/20">
                         {file.fileType.split('/')[1].toUpperCase()}
                       </span>
                    </div>
                  </div>
                </motion.div>
              ))}

              {filteredFiles.length === 0 && (
                <div className="col-span-full py-32 text-center border-2 border-dashed border-white/5 rounded-[4rem] bg-white/[0.01]">
                   <div className="bg-white/5 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
                      <ImageIcon className="w-10 h-10 text-slate-600" />
                   </div>
                   <p className="text-slate-400 text-xl font-bold">No assets found in your vault.</p>
                   <button onClick={() => setIsUploadOpen(true)} className="mt-4 text-indigo-500 font-bold hover:underline">Upload your first file</button>
                </div>
              )}
            </div>
          )}
        </div>
      </main>

      {/* --- UPLOAD MODAL (GLASSMORPISM) --- */}
      <AnimatePresence>
        {isUploadOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setIsUploadOpen(false)} className="absolute inset-0 bg-black/80 backdrop-blur-md" />
            
            <motion.div initial={{ scale: 0.9, opacity: 0, y: 40 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.9, opacity: 0, y: 40 }} className="relative bg-[#11141d] border border-white/10 w-full max-w-xl rounded-[3rem] p-10 shadow-2xl shadow-indigo-500/10">
              <button onClick={() => setIsUploadOpen(false)} className="absolute right-8 top-8 text-slate-500 hover:text-white transition-colors">
                <X size={28} />
              </button>

              <div className="mb-8">
                <h2 className="text-4xl font-black text-white tracking-tighter mb-2">Host New Media</h2>
                <p className="text-slate-500 font-medium">Your file will be instantly available via a public URL.</p>
              </div>

              {/* Upload Dropzone */}
              <div className="relative group mb-8">
                <input type="file" onChange={(e) => setSelectedFile(e.target.files[0])} className="absolute inset-0 opacity-0 cursor-pointer z-10" />
                <div className={`border-2 border-dashed ${selectedFile ? 'border-indigo-500 bg-indigo-500/5' : 'border-white/10 bg-white/[0.02]'} rounded-[2.5rem] py-16 flex flex-col items-center justify-center transition-all group-hover:border-indigo-500/40`}>
                  {selectedFile ? (
                    <div className="text-center">
                      <div className="bg-indigo-500 p-4 rounded-3xl inline-block mb-4 shadow-xl shadow-indigo-500/20">
                         <CheckCircle2 className="text-white w-10 h-10" />
                      </div>
                      <p className="text-white text-xl font-black truncate max-w-[300px] mb-1">{selectedFile.name}</p>
                      <p className="text-indigo-400 font-bold">READY FOR DEPLOYMENT</p>
                    </div>
                  ) : (
                    <>
                      <div className="bg-white/5 p-6 rounded-[2rem] mb-6 group-hover:scale-110 group-hover:bg-indigo-500/10 transition-all duration-500">
                        <Upload className="text-slate-400 group-hover:text-indigo-500 w-10 h-10 transition-colors" />
                      </div>
                      <p className="text-white text-lg font-bold">Select or Drag Media</p>
                      <p className="text-slate-500 text-sm mt-1">High-speed server hosting up to 10MB</p>
                    </>
                  )}
                </div>
              </div>

              <div className="flex gap-4">
                <button onClick={() => setIsUploadOpen(false)} className="flex-1 py-5 text-slate-400 font-black hover:bg-white/5 rounded-2xl transition-all">
                  CANCEL
                </button>
                <motion.button 
                  whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                  onClick={handleUpload} disabled={uploading || !selectedFile}
                  className="flex-[2] py-5 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 disabled:text-slate-500 text-white font-black rounded-2xl shadow-2xl flex items-center justify-center gap-3"
                >
                  {uploading ? <Loader2 className="w-6 h-6 animate-spin" /> : "START HOSTING"}
                </motion.button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Dashboard;