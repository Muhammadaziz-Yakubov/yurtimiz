import React, { useEffect, useState } from 'react';
import { Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import Header from './components/Header';
import Home from './pages/Home';
import CategoryPage from './pages/CategoryPage';
import AddService from './pages/AddService';
import AdminDashboard from './pages/AdminDashboard';
import AdminLogin from './pages/AdminLogin';
import { Home as HomeIcon, LayoutGrid, PlusCircle, User, Phone, Hash, ChevronRight, MessageSquare, ShieldAlert, LogOut, Loader2, ArrowRight } from 'lucide-react';

const API_BASE = import.meta.env.VITE_API_BASE_URL || 
  (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1' 
    ? 'http://localhost:5000' 
    : 'https://yurtimiz.onrender.com');

// Login View for Unauthenticated Users
const LoginView = ({ onLoginSuccess }) => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('+998 ');
  const [isTelegram, setIsTelegram] = useState(false);
  const [telegramUser, setTelegramUser] = useState(null);
  
  const [loading, setLoading] = useState(false);
  const [polling, setPolling] = useState(false);
  const [showManualForm, setShowManualForm] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (window.Telegram && window.Telegram.WebApp) {
      const tg = window.Telegram.WebApp;
      const user = tg.initDataUnsafe?.user;
      if (user) {
        setIsTelegram(true);
        setTelegramUser(user);
        setName(`${user.first_name || ''} ${user.last_name || ''}`.trim());
      }
    }
  }, []);

  const handleTelegramLogin = () => {
    if (!window.Telegram || !window.Telegram.WebApp) return;
    
    setError('');
    setLoading(true);
    
    try {
      window.Telegram.WebApp.requestContact((res) => {
        if (res && res.status === 'sent') {
          // Shared successfully. Now poll the backend for the BotUser profile
          setPolling(true);
          let attempts = 0;
          const maxAttempts = 12;
          
          const interval = setInterval(async () => {
            attempts++;
            try {
              const checkRes = await fetch(`${API_BASE}/api/bot-users/${telegramUser.id}`);
              const checkJson = await checkRes.json();
              
              if (checkJson.success && checkJson.data) {
                clearInterval(interval);
                setPolling(false);
                setLoading(false);
                onLoginSuccess(checkJson.data);
              }
            } catch (err) {
              console.error('Polling error:', err);
            }
            
            if (attempts >= maxAttempts) {
              clearInterval(interval);
              setPolling(false);
              setLoading(false);
              setError("Raqamingizni bot qabul qila olmadi. Iltimos, quyidagi formaga telefon raqamingizni kiriting.");
              setShowManualForm(true);
            }
          }, 2000);
        } else {
          setLoading(false);
          setError("Telefon raqam ulashish rad etildi yoki xatolik yuz berdi. Iltimos, ma'lumotlaringizni qo'lda kiriting.");
          setShowManualForm(true);
        }
      });
    } catch (err) {
      setLoading(false);
      setError("Telegram API xatosi. Iltimos, ma'lumotlaringizni kiriting.");
      setShowManualForm(true);
    }
  };

  const handleManualLogin = async (e) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || phone.trim() === '+998') {
      setError("Iltimos, ism va telefon raqamingizni kiriting!");
      return;
    }

    setLoading(true);
    setError('');

    const chatId = telegramUser?.id || Math.floor(100000000 + Math.random() * 900000000);

    try {
      const res = await fetch(`${API_BASE}/api/bot-users`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          chatId,
          name,
          phone
        })
      });

      const json = await res.json();
      if (res.ok && json.success) {
        onLoginSuccess(json.data);
      } else {
        throw new Error(json.message || "Tizimga kirishda xatolik");
      }
    } catch (err) {
      console.error(err);
      setError(err.message || "Tizimga kirishda xatolik yuz berdi.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-center items-center bg-[#f8f9fa] px-6 select-none">
      
      {/* Decorative background blurs */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-72 h-72 rounded-full bg-brand-orange/5 blur-3xl pointer-events-none" />

      {/* Main Login Card */}
      <div className="w-full max-w-sm bg-white border border-gray-100 rounded-3xl p-6 shadow-xl flex flex-col gap-6 relative z-10 animate-scale-in">
        
        {/* Brand Header */}
        <div className="text-center flex flex-col items-center gap-2">
          <div className="w-12 h-12 rounded-2xl bg-brand-orangeLight text-brand-orange flex items-center justify-center text-xl font-black shadow-sm animate-pulse-glow">
            Y
          </div>
          <h2 className="text-lg font-extrabold text-gray-900 tracking-tight mt-1">Yurtimiz Xizmatlari</h2>
          <p className="text-xs text-gray-400 font-semibold max-w-[220px]">
            Platformadan to'liq foydalanish uchun tizimga kiring
          </p>
        </div>

        {/* Status Messages */}
        {error && (
          <div className="p-3.5 bg-red-50 border border-red-100 rounded-2xl text-red-600 text-[11px] font-bold flex items-start gap-2 leading-relaxed">
            <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {loading && (
          <div className="flex flex-col items-center justify-center py-6 gap-3">
            <Loader2 className="w-8 h-8 text-brand-orange animate-spin" />
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest text-center">
              {polling ? "Tasdiqlash kutilmoqda..." : "Kirilmoqda..."}
            </span>
          </div>
        )}

        {!loading && (
          <div className="flex flex-col gap-4">
            
            {isTelegram && !showManualForm ? (
              <div className="flex flex-col gap-4 text-center">
                <div className="p-4 bg-gray-50 border border-gray-100 rounded-2xl">
                  <span className="text-xs font-semibold text-gray-600">
                    Salom, <span className="font-bold text-gray-800">{name}</span>!
                  </span>
                  <p className="text-[10px] text-gray-400 font-semibold mt-1">
                    Profilni faollashtirish uchun telefon raqamingizni ulashing
                  </p>
                </div>
                
                <button
                  onClick={handleTelegramLogin}
                  className="w-full py-4 bg-brand-orange hover:bg-brand-orangeHover text-white text-xs font-bold uppercase tracking-wider rounded-2xl shadow-md shadow-orange-500/10 transition-all flex items-center justify-center gap-2 active:scale-95 cursor-pointer"
                >
                  <MessageSquare className="w-4.5 h-4.5" />
                  <span>Telegram orqali kirish</span>
                </button>

                <button
                  onClick={() => setShowManualForm(true)}
                  className="text-[10px] font-bold text-gray-400 hover:text-brand-orange transition-colors"
                >
                  Qo'lda kiritish orqali kirish
                </button>
              </div>
            ) : (
              <form onSubmit={handleManualLogin} className="flex flex-col gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-gray-700 pl-1">Ism va Familiyangiz</label>
                  <input
                    type="text"
                    required
                    placeholder="Ismingizni kiriting"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-4 py-3 rounded-2xl bg-gray-50 border border-gray-100 focus:bg-white focus:border-brand-orange focus:ring-4 focus:ring-brand-orange/5 focus:outline-none text-gray-800 text-xs font-semibold transition-all"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-gray-700 pl-1">Telefon raqamingiz</label>
                  <input
                    type="text"
                    required
                    placeholder="+998 90 123 45 67"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-4 py-3 rounded-2xl bg-gray-50 border border-gray-100 focus:bg-white focus:border-brand-orange focus:ring-4 focus:ring-brand-orange/5 focus:outline-none text-gray-800 text-xs font-semibold transition-all"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-4 bg-brand-orange hover:bg-brand-orangeHover text-white text-xs font-bold uppercase tracking-wider rounded-2xl shadow-md shadow-orange-500/10 transition-all flex items-center justify-center gap-1.5 active:scale-95 cursor-pointer mt-1"
                >
                  <span>Tizimga kirish</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                
                {isTelegram && (
                  <button
                    type="button"
                    onClick={() => setShowManualForm(false)}
                    className="text-[10px] font-bold text-gray-400 hover:text-brand-orange transition-colors text-center"
                  >
                    Telegram orqali kirishga qaytish
                  </button>
                )}
              </form>
            )}
            
          </div>
        )}

      </div>

    </div>
  );
};

// Simplified Category List View for Tab 2
const CategoriesList = () => {
  const navigate = useNavigate();
  const categories = [
    { name: 'Elektrik', slug: 'elektrik', desc: 'Rozetka, lyustra, montaj va nosozliklar', count: '12 ta usta', icon: '⚡' },
    { name: 'Santexnik', slug: 'santexnik', desc: 'Kran, quvur montaji va isitish tizimi', count: '8 ta usta', icon: '🚰' },
    { name: 'Telefon ustasi', slug: 'telefon-ustasi', desc: 'Ekran, plata almashtirish va dasturiy ta\'minot', count: '15 ta usta', icon: '📱' },
    { name: 'Kompyuter ustasi', slug: 'kompyuter-ustasi', desc: 'Windows o\'rnatish, tozalash va ta\'mirlash', count: '9 ta usta', icon: '💻' },
    { name: 'Konditsioner ustasi', slug: 'konditsioner-ustasi', desc: 'Freon quyish, tozalash va o\'rnatish', count: '10 ta usta', icon: '❄️' }
  ];

  return (
    <div className="max-w-md mx-auto px-4 py-6 flex flex-col gap-5 animate-fade-in-up">
      <div className="px-1">
        <h2 className="text-xl font-extrabold text-gray-900 tracking-tight">Barcha kategoriyalar</h2>
        <p className="text-xs text-gray-500 mt-1 font-medium">Sohani tanlang va professional ustalarni toping</p>
      </div>

      <div className="flex flex-col gap-3">
        {categories.map((cat, i) => (
          <div 
            key={i}
            onClick={() => navigate(`/services/${cat.slug}`)}
            className="p-4 bg-white border border-gray-100 hover:border-brand-orange/30 rounded-2xl cursor-pointer active:scale-[0.98] transition-all flex items-center justify-between shadow-sm hover:shadow-md"
          >
            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-brand-orangeLight/60 flex items-center justify-center text-lg select-none">
                {cat.icon}
              </div>
              <div>
                <h3 className="text-xs font-bold text-gray-900">{cat.name}</h3>
                <p className="text-[10px] text-gray-500 mt-0.5 leading-relaxed font-semibold">{cat.desc}</p>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-[9px] font-extrabold text-brand-orange bg-brand-orangeLight border border-orange-100/50 px-2.5 py-1 rounded-xl">
                {cat.count}
              </span>
              <ChevronRight className="w-4 h-4 text-gray-300" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// Profile tab view hosting profile options
const ProfileView = ({ user, setUser }) => {
  const navigate = useNavigate();

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('yurtimiz_user');
    navigate('/');
  };

  return (
    <div className="max-w-md mx-auto px-4 py-6 flex flex-col gap-6 animate-fade-in-up select-none">
      
      {/* Profile Header Card */}
      <div className="bg-white border border-gray-100 rounded-3xl p-6 shadow-sm flex flex-col items-center text-center gap-4 relative overflow-hidden">
        {/* Decorative subtle background gradient blur */}
        <div className="absolute -top-10 -right-10 w-24 h-24 rounded-full bg-brand-orange/10 blur-xl" />
        
        <div className="w-16 h-16 rounded-full bg-gradient-to-br from-brand-orange to-[#ffab40] text-white flex items-center justify-center text-xl font-bold shadow-md border border-white/20 select-none">
          {user ? user.name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2) : <User className="w-8 h-8" />}
        </div>

        <div className="flex flex-col gap-1 w-full">
          <h2 className="text-base font-extrabold text-gray-900 leading-tight">{user.name}</h2>
          <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest mt-1">Telegram Foydalanuvchisi</p>
          
          <div className="mt-4 pt-4 border-t border-gray-100 flex flex-col gap-2.5 text-left text-xs text-gray-600">
            <div className="flex justify-between items-center bg-gray-50/50 p-3 rounded-2xl border border-gray-100/50">
              <span className="font-bold text-gray-400 flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-gray-400" />
                Telefon:
              </span>
              <span className="font-extrabold text-gray-800">{user.phone}</span>
            </div>
            <div className="flex justify-between items-center bg-gray-50/50 p-3 rounded-2xl border border-gray-100/50">
              <span className="font-bold text-gray-400 flex items-center gap-1.5">
                <Hash className="w-3.5 h-3.5 text-gray-400" />
                ID raqam:
              </span>
              <span className="font-extrabold text-gray-800">{user.chatId}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Action options */}
      <div className="flex flex-col gap-3">
        <button
          onClick={() => navigate('/add')}
          className="w-full py-4 bg-brand-orange hover:bg-brand-orangeHover text-white text-xs font-bold uppercase tracking-wider rounded-2xl transition-all shadow-md shadow-orange-500/10 active:scale-95 cursor-pointer flex items-center justify-center gap-2"
        >
          <PlusCircle className="w-4 h-4" />
          Yangi xizmat qo'shish
        </button>

        <button
          onClick={handleLogout}
          className="w-full py-3.5 bg-gray-100 hover:bg-gray-200 text-gray-600 text-xs font-bold uppercase tracking-wider rounded-2xl transition-all active:scale-95 cursor-pointer flex items-center justify-center gap-2 border border-gray-200"
        >
          <LogOut className="w-4 h-4" />
          Tizimdan chiqish
        </button>

        <div className="p-4 bg-brand-orangeLight border border-orange-100 rounded-3xl text-left select-none">
          <h4 className="text-[10px] font-black text-brand-orange uppercase tracking-widest mb-1.5 flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-brand-orange" />
            E'lon joylashtirish
          </h4>
          <p className="text-[10px] text-gray-500 leading-relaxed font-bold">
            Siz qo'shgan barcha yangi xizmat e'lonlari platformamizda real vaqtda faollashadi hamda mijozlar siz bilan bevosita bog'lana olishadi.
          </p>
        </div>
      </div>
    </div>
  );
};

function App() {
  const navigate = useNavigate();
  const location = useLocation();

  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      if (window.Telegram && window.Telegram.WebApp) {
        const webApp = window.Telegram.WebApp;
        webApp.ready();
        webApp.expand();
        
        const telegramUser = webApp.initDataUnsafe?.user;
        if (telegramUser && telegramUser.id) {
          try {
            const res = await fetch(`${API_BASE}/api/bot-users/${telegramUser.id}`);
            const json = await res.json();
            if (json.success && json.data) {
              setUser(json.data);
            }
          } catch (err) {
            console.error('Check auth error:', err);
          }
        }
      } else {
        const savedUser = localStorage.getItem('yurtimiz_user');
        if (savedUser) {
          try {
            const parsed = JSON.parse(savedUser);
            const res = await fetch(`${API_BASE}/api/bot-users/${parsed.chatId}`);
            const json = await res.json();
            if (json.success && json.data) {
              setUser(json.data);
            } else {
              localStorage.removeItem('yurtimiz_user');
            }
          } catch (err) {
            console.error('Browser localstorage auth check error:', err);
          }
        }
      }
      setAuthLoading(false);
    };

    checkAuth();
  }, []);

  const handleLoginSuccess = (userData) => {
    setUser(userData);
    localStorage.setItem('yurtimiz_user', JSON.stringify(userData));
    navigate('/');
  };

  const activeTab = () => {
    const path = location.pathname;
    if (path === '/') return 'home';
    if (path === '/categories') return 'categories';
    if (path === '/add') return 'add';
    if (path === '/profile') return 'profile';
    return 'home';
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex flex-col justify-center items-center bg-[#f8f9fa] select-none">
        <Loader2 className="w-8 h-8 text-brand-orange animate-spin" />
        <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest mt-4">Tizim yuklanmoqda...</span>
      </div>
    );
  }

  // Protect App pages. If user is not authenticated, force LoginView
  const isAdminRoute = location.pathname.startsWith('/admin');

  if (!isAdminRoute && !user) {
    return <LoginView onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#f8f9fa] text-gray-900 select-none animate-fade-in-up font-sans">
      
      {/* Premium glass header */}
      {!isAdminRoute && <Header />}

      {/* Main viewport */}
      <main className="flex-grow w-full">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/categories" element={<CategoriesList />} />
          <Route path="/services/:categorySlug" element={<CategoryPage />} />
          <Route path="/add" element={<AddService user={user} />} />
          <Route path="/profile" element={<ProfileView user={user} setUser={setUser} />} />
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="*" element={<Home />} />
        </Routes>
      </main>

      {/* STICKY LIGHT GLASS BOTTOM NAVIGATION BAR */}
      {!isAdminRoute && (
        <div
          className="sticky bottom-0 left-0 right-0 z-50 mt-auto w-full bg-white/95 backdrop-blur-md border-t border-gray-100/80 shadow-[0_-4px_20px_rgba(0,0,0,0.02)]"
          style={{ paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 2px)' }}
        >
          <div className="max-w-md mx-auto">
            <nav className="px-6 py-2 flex items-center justify-around">
              
              {/* Tab 1: Asosiy */}
              <button
                onClick={() => navigate('/')}
                className={`flex flex-col items-center gap-1.5 transition-all duration-200 active:scale-90 ${
                  activeTab() === 'home' ? 'text-brand-orange scale-105' : 'text-gray-400 hover:text-gray-600'
                }`}
              >
                <HomeIcon className="w-5 h-5 stroke-[2.2]" />
                <span className="text-[9px] font-bold uppercase tracking-wider">Asosiy</span>
              </button>

              {/* Tab 2: Kategoriyalar */}
              <button
                onClick={() => navigate('/categories')}
                className={`flex flex-col items-center gap-1.5 transition-all duration-200 active:scale-90 ${
                  activeTab() === 'categories' ? 'text-brand-orange scale-105' : 'text-gray-400 hover:text-gray-600'
                }`}
              >
                <LayoutGrid className="w-5 h-5 stroke-[2.2]" />
                <span className="text-[9px] font-bold uppercase tracking-wider">Kategoriyalar</span>
              </button>

              {/* Tab 3: Qo'shish */}
              <button
                onClick={() => navigate('/add')}
                className={`flex flex-col items-center gap-1.5 transition-all duration-200 active:scale-90 ${
                  activeTab() === 'add' ? 'text-brand-orange scale-105' : 'text-gray-400 hover:text-gray-600'
                }`}
              >
                <PlusCircle className={`w-5.5 h-5.5 stroke-[2.2] ${activeTab() === 'add' ? 'text-brand-orange fill-brand-orangeLight/40' : 'text-gray-400'}`} />
                <span className="text-[9px] font-bold uppercase tracking-wider">Qo'shish</span>
              </button>

              {/* Tab 4: Profil */}
              <button
                onClick={() => navigate('/profile')}
                className={`flex flex-col items-center gap-1.5 transition-all duration-200 active:scale-90 ${
                  activeTab() === 'profile' ? 'text-brand-orange scale-105' : 'text-gray-400 hover:text-gray-600'
                }`}
              >
                <User className="w-5 h-5 stroke-[2.2]" />
                <span className="text-[9px] font-bold uppercase tracking-wider">Profil</span>
              </button>

            </nav>
          </div>
        </div>
      )}

    </div>
  );
}

export default App;
