import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Grid, Bell, ArrowLeft } from 'lucide-react';

const Header = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const isHome = location.pathname === '/';

  return (
    <header className="sticky top-0 z-40 w-full apple-glass border-b border-white/40 px-4 py-3 flex items-center justify-between transition-all select-none shadow-sm">
      
      {/* Left Action: Grid Icon on Home, Back Button on Inner Pages */}
      <div className="w-10 flex items-center justify-start">
        {isHome ? (
          <button 
            onClick={() => navigate('/categories')}
            className="p-2 rounded-xl bg-gray-100/50 hover:bg-brand-orangeLight hover:text-brand-orange text-gray-700 active:scale-90 transition-all duration-200"
            title="Kategoriyalar"
          >
            <Grid className="w-5 h-5 stroke-[2.2]" />
          </button>
        ) : (
          <button 
            onClick={() => navigate(-1)}
            className="p-2 rounded-xl bg-gray-100/50 hover:bg-brand-orangeLight hover:text-brand-orange text-gray-700 active:scale-90 transition-all duration-200"
            title="Orqaga"
          >
            <ArrowLeft className="w-5 h-5 stroke-[2.2]" />
          </button>
        )}
      </div>

      {/* Center Title: Yurtimiz (Elegant Brand Orange Font) */}
      <div className="flex-1 text-center">
        <h1 
          onClick={() => navigate('/')} 
          className="text-xl font-extrabold tracking-tight text-brand-orange hover:opacity-90 cursor-pointer select-none leading-none active:scale-95 transition-all duration-200"
        >
          Yurtimiz
        </h1>
      </div>

      {/* Right Action: Notification Bell Icon */}
      <div className="w-10 flex items-center justify-end">
        <button 
          className="p-2 rounded-xl bg-gray-100/50 hover:bg-brand-orangeLight hover:text-brand-orange text-gray-700 active:scale-90 transition-all duration-200 relative"
          onClick={() => alert("Hozircha yangi bildirishnomalar mavjud emas.")}
          title="Bildirishnomalar"
        >
          <Bell className="w-5 h-5 stroke-[2.2]" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-red-500 border border-white animate-pulse" />
        </button>
      </div>

    </header>
  );
};

export default Header;
