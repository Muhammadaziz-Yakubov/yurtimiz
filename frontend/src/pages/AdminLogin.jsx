import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldAlert, Loader2, Lock, User, ArrowRight } from 'lucide-react';

const API_BASE = import.meta.env.VITE_API_BASE_URL || 
  (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1' 
    ? 'http://localhost:5000' 
    : 'https://yurtimiz.onrender.com');

const AdminLogin = () => {
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const token = localStorage.getItem('yurtimiz_admin_token');
    if (token) {
      navigate('/admin');
    }
  }, [navigate]);

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) {
      setError('Iltimos, username va parolni kiriting!');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const res = await fetch(`${API_BASE}/api/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username, password }),
      });

      const json = await res.json();
      if (res.ok && json.success) {
        localStorage.setItem('yurtimiz_admin_token', json.token);
        localStorage.setItem('yurtimiz_admin_user', JSON.stringify(json.admin));
        navigate('/admin');
      } else {
        throw new Error(json.message || 'Username yoki parol noto\'g\'ri!');
      }
    } catch (err) {
      console.error(err);
      setError(err.message || 'Tizimga kirishda xatolik yuz berdi.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-center items-center bg-[#f0f2f5] px-6 select-none relative overflow-hidden">
      {/* Decorative gradient blur background */}
      <div className="absolute top-1/3 left-1/4 w-96 h-96 rounded-full bg-brand-orange/10 blur-[100px] pointer-events-none" />
      <div className="absolute bottom-1/3 right-1/4 w-96 h-96 rounded-full bg-indigo-500/10 blur-[100px] pointer-events-none" />

      <div className="w-full max-w-md bg-white border border-gray-100/80 rounded-[32px] p-8 shadow-2xl shadow-gray-200/50 flex flex-col gap-6 relative z-10 animate-scale-in">
        
        {/* Header */}
        <div className="text-center flex flex-col items-center gap-2">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-brand-orange to-amber-500 text-white flex items-center justify-center text-2xl font-black shadow-md shadow-orange-500/20">
            Y
          </div>
          <h2 className="text-xl font-extrabold text-gray-900 tracking-tight mt-2">Boshqaruv Paneli</h2>
          <p className="text-xs text-gray-400 font-semibold max-w-[250px]">
            Platforma administratorlari uchun kirish eshigi
          </p>
        </div>

        {/* Error State */}
        {error && (
          <div className="p-4 bg-red-50 border border-red-100 rounded-2xl text-red-600 text-xs font-bold flex items-start gap-2.5 leading-relaxed">
            <ShieldAlert className="w-4.5 h-4.5 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleLogin} className="flex flex-col gap-4">
          {/* Username */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-gray-700 pl-1">Login</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <User className="w-4 h-4 text-gray-400" />
              </span>
              <input
                type="text"
                required
                placeholder="Username kiriting"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                disabled={loading}
                className="w-full pl-11 pr-4 py-3.5 rounded-2xl bg-gray-50 border border-gray-200/80 focus:bg-white focus:border-brand-orange focus:ring-4 focus:ring-brand-orange/5 focus:outline-none text-gray-800 text-xs font-semibold transition-all"
              />
            </div>
          </div>

          {/* Password */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-gray-700 pl-1">Parol</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Lock className="w-4 h-4 text-gray-400" />
              </span>
              <input
                type="password"
                required
                placeholder="Parolni kiriting"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={loading}
                className="w-full pl-11 pr-4 py-3.5 rounded-2xl bg-gray-50 border border-gray-200/80 focus:bg-white focus:border-brand-orange focus:ring-4 focus:ring-brand-orange/5 focus:outline-none text-gray-800 text-xs font-semibold transition-all"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 bg-brand-orange hover:bg-brand-orangeHover disabled:bg-gray-300 text-white text-xs font-bold uppercase tracking-wider rounded-2xl shadow-lg shadow-orange-500/10 transition-all flex items-center justify-center gap-2 active:scale-95 cursor-pointer mt-2"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Tekshirilmoqda...</span>
              </>
            ) : (
              <>
                <span>Tizimga kirish</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        <div className="text-center pt-2">
          <button 
            type="button"
            onClick={() => navigate('/')}
            className="text-[10px] font-bold text-gray-400 hover:text-brand-orange transition-colors"
          >
            Bosh sahifaga qaytish
          </button>
        </div>

      </div>
    </div>
  );
};

export default AdminLogin;
