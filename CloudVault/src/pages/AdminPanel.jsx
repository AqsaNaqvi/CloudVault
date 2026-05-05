import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ShieldCheck, User, HardDrive, Trash2, ArrowLeft, ExternalLink } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';

const AdminPanel = () => {
  const navigate = useNavigate();
  const [allData, setAllData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('user'));
    if (user?.role !== 'ADMIN') {
      toast.error("Access Denied!");
      navigate('/dashboard');
      return;
    }
    fetchAdminData();
  }, []);

  const fetchAdminData = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get('http://localhost:5000/api/files/admin/all-files', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setAllData(res.data);
    } catch (err) {
      toast.error("Failed to fetch admin data");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (fileId) => {
    if(!window.confirm("Admin Action: Are you sure you want to delete this user's file?")) return;

    try {
        const token = localStorage.getItem('token');
        await axios.delete(`http://localhost:5000/api/files/delete/${fileId}`, {
            headers: { Authorization: `Bearer ${token}` }
        });

        toast.success("File deleted by Admin");
        // Table se wo file foran hata dena
        setAllData(allData.filter(item => item.id !== fileId));
    } catch (err) {
        toast.error("Admin delete failed");
    }
};

  return (
    <div className="min-h-screen bg-[#050505] text-slate-300 p-10 font-sans">
      {/* Header */}
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-12">
          <div className="flex items-center gap-4">
            <button onClick={() => navigate('/dashboard')} className="p-3 bg-white/5 rounded-2xl hover:bg-white/10 transition-all">
              <ArrowLeft size={20} />
            </button>
            <div>
              <h1 className="text-4xl font-black text-white flex items-center gap-3">
                <ShieldCheck className="text-amber-500 w-10 h-10" /> Super Admin Control
              </h1>
              <p className="text-slate-500 font-medium">Monitoring {allData.length} total files across all users.</p>
            </div>
          </div>
        </div>

        {/* Stats Table */}
        <div className="bg-[#11141d] border border-white/5 rounded-[2.5rem] overflow-hidden shadow-2xl">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-white/5 text-xs uppercase tracking-[0.2em] font-black text-slate-500">
                <th className="px-8 py-6">Uploader</th>
                <th className="px-8 py-6">File Name</th>
                <th className="px-8 py-6">Type</th>
                <th className="px-8 py-6">Storage URL</th>
                <th className="px-8 py-6">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {allData.map((item) => (
                <tr key={item.id} className="hover:bg-white/[0.02] transition-colors">
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-indigo-500/20 rounded-lg flex items-center justify-center text-indigo-400 font-bold">
                        {item.user.name.charAt(0)}
                      </div>
                      <div>
                        <p className="text-white font-bold text-sm">{item.user.name}</p>
                        <p className="text-[10px] text-slate-500">{item.user.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-8 py-6 font-medium text-sm text-slate-300 max-w-[200px] truncate">
                    {item.fileName}
                  </td>
                  <td className="px-8 py-6">
                    <span className="text-[10px] bg-white/5 px-2 py-1 rounded-md font-bold text-slate-400 uppercase">
                      {item.fileType.split('/')[1]}
                    </span>
                  </td>
                  <td className="px-8 py-6">
                    <a href={item.fileUrl} target="_blank" className="text-indigo-400 hover:text-indigo-300 flex items-center gap-2 text-sm font-bold">
                      View Asset <ExternalLink size={14} />
                    </a>
                  </td>
                  <td className="px-8 py-6">
                    <button 
  onClick={() => handleDelete(item.id)} // <--- Ye click event add karein
  className="text-rose-500 hover:bg-rose-500/10 p-2 rounded-xl transition-all cursor-pointer"
>
  <Trash2 size={18} />
</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {allData.length === 0 && !loading && (
             <div className="p-20 text-center text-slate-600 font-bold italic">No data available for admin.</div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminPanel;