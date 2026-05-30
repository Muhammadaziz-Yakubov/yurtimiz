import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, Users, FolderOpen, Hammer, LogOut, Plus, 
  Edit2, Trash2, Search, X, Check, CheckCircle2, UserCheck, 
  AlertTriangle, AlertCircle, RefreshCw, Star, MapPin, Phone, 
  Send, DollarSign, Award, ChevronRight, CheckCircle, ShieldAlert,
  Loader2
} from 'lucide-react';

const API_BASE = import.meta.env.VITE_API_BASE_URL || 
  (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1' 
    ? 'http://localhost:5000' 
    : 'https://yurtimiz.onrender.com');

const AdminDashboard = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const [admin, setAdmin] = useState(null);
  const [activeTab, setActiveTab] = useState('stats'); // stats, services, categories, users
  
  // Data States
  const [stats, setStats] = useState(null);
  const [services, setServices] = useState([]);
  const [categories, setCategories] = useState([]);
  const [users, setUsers] = useState([]);

  // Loaders & Errors
  const [loadingStats, setLoadingStats] = useState(true);
  const [loadingServices, setLoadingServices] = useState(true);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  // Search & Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');

  // Modal States
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null); // If null -> Add, if object -> Edit
  const [categoryForm, setCategoryForm] = useState({ name: '', slug: '', icon: '' });

  const [showServiceModal, setShowServiceModal] = useState(false);
  const [editingService, setEditingService] = useState(null); // If null -> Add, if object -> Edit
  const [serviceForm, setServiceForm] = useState({
    name: '', phone: '', telegram: '', region: 'Toshkent sh., Yunusobod',
    experience: '3', category: '', photo: '', rating: '5.0',
    description: '', status: 'approved', price: '80 000 so\'m'
  });
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('yurtimiz_admin_token');
    const adminUser = localStorage.getItem('yurtimiz_admin_user');
    if (!token) {
      navigate('/admin/login');
    } else {
      if (adminUser) setAdmin(JSON.parse(adminUser));
      fetchAllData();
    }
  }, [navigate]);

  const getHeaders = () => {
    const token = localStorage.getItem('yurtimiz_admin_token');
    return {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    };
  };

  const fetchAllData = async () => {
    fetchStats();
    fetchServices();
    fetchCategories();
    fetchUsers();
  };

  const showToast = (message, type = 'success') => {
    if (type === 'success') {
      setSuccessMessage(message);
      setTimeout(() => setSuccessMessage(''), 4000);
    } else {
      setErrorMessage(message);
      setTimeout(() => setErrorMessage(''), 4000);
    }
  };

  // ---------------- FETCH OPERATIONS ----------------

  const fetchStats = async () => {
    try {
      setLoadingStats(true);
      const res = await fetch(`${API_BASE}/api/stats`, { headers: getHeaders() });
      const json = await res.json();
      if (json.success) {
        setStats(json.data);
      } else {
        throw new Error(json.message);
      }
    } catch (err) {
      console.error(err);
      showToast('Statistikani yuklashda xatolik yuz berdi', 'error');
    } finally {
      setLoadingStats(false);
    }
  };

  const fetchServices = async () => {
    try {
      setLoadingServices(true);
      const res = await fetch(`${API_BASE}/api/services`, { headers: getHeaders() });
      const json = await res.json();
      if (json.success) {
        setServices(json.data);
      } else {
        throw new Error(json.message);
      }
    } catch (err) {
      console.error(err);
      showToast('Ustalarni yuklashda xatolik yuz berdi', 'error');
    } finally {
      setLoadingServices(false);
    }
  };

  const fetchCategories = async () => {
    try {
      setLoadingCategories(true);
      const res = await fetch(`${API_BASE}/api/categories`);
      const json = await res.json();
      if (json.success) {
        setCategories(json.data);
      } else {
        throw new Error(json.message);
      }
    } catch (err) {
      console.error(err);
      showToast('Kategoriyalarni yuklashda xatolik yuz berdi', 'error');
    } finally {
      setLoadingCategories(false);
    }
  };

  const fetchUsers = async () => {
    try {
      setLoadingUsers(true);
      const res = await fetch(`${API_BASE}/api/bot-users`, { headers: getHeaders() });
      const json = await res.json();
      if (json.success) {
        setUsers(json.data);
      } else {
        throw new Error(json.message);
      }
    } catch (err) {
      console.error(err);
      showToast('Foydalanuvchilarni yuklashda xatolik yuz berdi', 'error');
    } finally {
      setLoadingUsers(false);
    }
  };

  // ---------------- CATEGORY CRUD ----------------

  const handleOpenCategoryModal = (cat = null) => {
    if (cat) {
      setEditingCategory(cat);
      setCategoryForm({ name: cat.name, slug: cat.slug, icon: cat.icon });
    } else {
      setEditingCategory(null);
      setCategoryForm({ name: '', slug: '', icon: '' });
    }
    setShowCategoryModal(true);
  };

  const handleCategorySubmit = async (e) => {
    e.preventDefault();
    if (!categoryForm.name || !categoryForm.slug || !categoryForm.icon) {
      showToast('Barcha maydonlarni to\'ldiring', 'error');
      return;
    }

    try {
      const url = editingCategory 
        ? `${API_BASE}/api/categories/${editingCategory._id}` 
        : `${API_BASE}/api/categories`;
      const method = editingCategory ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: getHeaders(),
        body: JSON.stringify(categoryForm)
      });

      const json = await res.json();
      if (json.success) {
        showToast(editingCategory ? 'Kategoriya muvaffaqiyatli yangilandi' : 'Kategoriya qo\'shildi');
        setShowCategoryModal(false);
        fetchCategories();
        fetchStats();
      } else {
        throw new Error(json.message);
      }
    } catch (err) {
      showToast(err.message || 'Xatolik yuz berdi', 'error');
    }
  };

  const handleDeleteCategory = async (id) => {
    if (!window.confirm('Haqiqatdan ham ushbu kategoriyani o\'chirmoqchimisiz?')) return;
    try {
      const res = await fetch(`${API_BASE}/api/categories/${id}`, {
        method: 'DELETE',
        headers: getHeaders()
      });
      const json = await res.json();
      if (json.success) {
        showToast('Kategoriya o\'chirildi');
        fetchCategories();
        fetchStats();
      } else {
        throw new Error(json.message);
      }
    } catch (err) {
      showToast(err.message || 'Xatolik yuz berdi', 'error');
    }
  };

  // ---------------- SERVICE CRUD ----------------

  const handleOpenServiceModal = (service = null) => {
    if (service) {
      setEditingService(service);
      setServiceForm({
        name: service.name,
        phone: service.phone,
        telegram: service.telegram,
        region: service.region,
        experience: String(service.experience),
        category: service.category,
        photo: service.photo,
        rating: String(service.rating),
        description: service.description || '',
        status: service.status,
        price: service.price || '80 000 so\'m'
      });
    } else {
      setEditingService(null);
      setServiceForm({
        name: '', phone: '+998 ', telegram: '@', region: 'Toshkent sh., Yunusobod',
        experience: '3', category: categories[0]?.slug || '', photo: '', rating: '5.0',
        description: '', status: 'approved', price: '80 000 so\'m'
      });
    }
    setShowServiceModal(true);
  };

  const handleServiceSubmit = async (e) => {
    e.preventDefault();
    if (!serviceForm.name || !serviceForm.phone || !serviceForm.telegram || !serviceForm.category) {
      showToast('Barcha majburiy maydonlarni to\'ldiring', 'error');
      return;
    }

    try {
      const url = editingService 
        ? `${API_BASE}/api/services/${editingService._id}` 
        : `${API_BASE}/api/services`;
      const method = editingService ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: getHeaders(),
        body: JSON.stringify({
          ...serviceForm,
          experience: Number(serviceForm.experience),
          rating: Number(serviceForm.rating)
        })
      });

      const json = await res.json();
      if (json.success) {
        showToast(editingService ? 'Usta ma\'lumotlari yangilandi' : 'Yangi usta qo\'shildi');
        setShowServiceModal(false);
        fetchServices();
        fetchStats();
      } else {
        throw new Error(json.message);
      }
    } catch (err) {
      showToast(err.message || 'Xatolik yuz berdi', 'error');
    }
  };

  const handleDeleteService = async (id) => {
    if (!window.confirm('Ushbu usta profilini butunlay o\'chirmoqchimisiz?')) return;
    try {
      const res = await fetch(`${API_BASE}/api/services/${id}`, {
        method: 'DELETE',
        headers: getHeaders()
      });
      const json = await res.json();
      if (json.success) {
        showToast('Usta profili tizimdan o\'chirildi');
        fetchServices();
        fetchStats();
      } else {
        throw new Error(json.message);
      }
    } catch (err) {
      showToast(err.message || 'Xatolik yuz berdi', 'error');
    }
  };

  const handleToggleServiceStatus = async (service, newStatus) => {
    try {
      const res = await fetch(`${API_BASE}/api/services/${service._id}`, {
        method: 'PUT',
        headers: getHeaders(),
        body: JSON.stringify({ status: newStatus })
      });
      const json = await res.json();
      if (json.success) {
        showToast(`Usta statusi ${newStatus === 'approved' ? 'tasdiqlandi' : newStatus === 'rejected' ? 'rad etildi' : 'kutilmoqda holatiga o\'tkazildi'}`);
        fetchServices();
        fetchStats();
      } else {
        throw new Error(json.message);
      }
    } catch (err) {
      showToast(err.message || 'Xatolik yuz berdi', 'error');
    }
  };

  const handlePhotoUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onloadend = async () => {
      try {
        setUploadingPhoto(true);
        const res = await fetch(`${API_BASE}/api/upload`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ image: reader.result })
        });
        const json = await res.json();
        if (json.success) {
          setServiceForm(prev => ({ ...prev, photo: json.url }));
        } else {
          throw new Error(json.message);
        }
      } catch (err) {
        showToast('Rasm yuklashda xatolik: ' + err.message, 'error');
      } finally {
        setUploadingPhoto(false);
      }
    };
  };

  // ---------------- USER OPERATIONS ----------------

  const handleDeleteUser = async (id) => {
    if (!window.confirm('Foydalanuvchini butunlay o\'chirmoqchimisiz? Undan kelgan xizmatlar ham bekor qilinishi mumkin.')) return;
    try {
      const res = await fetch(`${API_BASE}/api/bot-users/${id}`, {
        method: 'DELETE',
        headers: getHeaders()
      });
      const json = await res.json();
      if (json.success) {
        showToast('Foydalanuvchi tizimdan o\'chirildi');
        fetchUsers();
        fetchStats();
      } else {
        throw new Error(json.message);
      }
    } catch (err) {
      showToast(err.message || 'Xatolik yuz berdi', 'error');
    }
  };

  // ---------------- LOGOUT ----------------

  const handleLogout = () => {
    localStorage.removeItem('yurtimiz_admin_token');
    localStorage.removeItem('yurtimiz_admin_user');
    navigate('/admin/login');
  };

  // ---------------- FILTERS & SEARCH ----------------

  const filteredServicesList = services.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
      item.phone.includes(searchQuery) ||
      (item.telegram || '').toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || item.status === statusFilter;
    const matchesCategory = categoryFilter === 'all' || item.category === categoryFilter;

    return matchesSearch && matchesStatus && matchesCategory;
  });

  const filteredUsersList = users.filter(item => {
    return item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.phone.includes(searchQuery) ||
      String(item.chatId).includes(searchQuery);
  });

  return (
    <div className="min-h-screen bg-[#f8f9fc] flex text-gray-800">
      
      {/* Toast Alert Messages */}
      {successMessage && (
        <div className="fixed top-6 right-6 z-[999] px-6 py-4 bg-emerald-500 text-white rounded-2xl shadow-xl shadow-emerald-500/20 flex items-center gap-3 animate-scale-in text-xs font-bold font-sans">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <span>{successMessage}</span>
        </div>
      )}
      {errorMessage && (
        <div className="fixed top-6 right-6 z-[999] px-6 py-4 bg-red-500 text-white rounded-2xl shadow-xl shadow-red-500/20 flex items-center gap-3 animate-scale-in text-xs font-bold font-sans">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Sidebar Navigation */}
      <aside className="w-64 bg-white border-r border-gray-100 flex flex-col justify-between select-none shrink-0 sticky top-0 h-screen hidden md:flex">
        <div className="flex flex-col">
          {/* Brand Header */}
          <div className="p-6 border-b border-gray-100 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-orange to-amber-500 text-white flex items-center justify-center text-lg font-black shadow-md">
              Y
            </div>
            <div>
              <h2 className="text-sm font-extrabold text-gray-900 leading-none">Yurtimiz</h2>
              <span className="text-[10px] font-bold text-gray-400 tracking-wider uppercase mt-1 inline-block">Boshqaruv</span>
            </div>
          </div>

          {/* Navigation links */}
          <nav className="p-4 flex flex-col gap-1.5">
            <button
              onClick={() => { setActiveTab('stats'); setSearchQuery(''); }}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'stats' 
                  ? 'bg-brand-orange/10 text-brand-orange shadow-sm' 
                  : 'text-gray-500 hover:bg-gray-50 hover:text-gray-950'
              }`}
            >
              <LayoutDashboard className="w-4.5 h-4.5" />
              <span>Statistika</span>
            </button>

            <button
              onClick={() => { setActiveTab('services'); setSearchQuery(''); }}
              className={`flex items-center justify-between px-4 py-3 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'services' 
                  ? 'bg-brand-orange/10 text-brand-orange shadow-sm' 
                  : 'text-gray-500 hover:bg-gray-50 hover:text-gray-950'
              }`}
            >
              <div className="flex items-center gap-3">
                <Hammer className="w-4.5 h-4.5" />
                <span>Ustalar</span>
              </div>
              {services.filter(s => s.status === 'pending').length > 0 && (
                <span className="bg-amber-500 text-white text-[9px] px-2 py-0.5 rounded-full font-black animate-pulse">
                  {services.filter(s => s.status === 'pending').length}
                </span>
              )}
            </button>

            <button
              onClick={() => { setActiveTab('categories'); setSearchQuery(''); }}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'categories' 
                  ? 'bg-brand-orange/10 text-brand-orange shadow-sm' 
                  : 'text-gray-500 hover:bg-gray-50 hover:text-gray-950'
              }`}
            >
              <FolderOpen className="w-4.5 h-4.5" />
              <span>Kategoriyalar</span>
            </button>

            <button
              onClick={() => { setActiveTab('users'); setSearchQuery(''); }}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'users' 
                  ? 'bg-brand-orange/10 text-brand-orange shadow-sm' 
                  : 'text-gray-500 hover:bg-gray-50 hover:text-gray-950'
              }`}
            >
              <Users className="w-4.5 h-4.5" />
              <span>Foydalanuvchilar</span>
            </button>
          </nav>
        </div>

        {/* Footer Admin Card */}
        <div className="p-4 border-t border-gray-50 bg-gray-50/50 m-4 rounded-2xl flex flex-col gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-brand-orange text-white flex items-center justify-center text-xs font-bold">
              {admin?.username ? admin.username.substring(0,2).toUpperCase() : 'AD'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[11px] font-bold text-gray-800 truncate">{admin?.username || 'Administrator'}</p>
              <span className="text-[9px] font-extrabold text-gray-400 tracking-wider uppercase">Tizim egasi</span>
            </div>
          </div>
          <button 
            onClick={handleLogout}
            className="w-full py-2 bg-white hover:bg-red-50 hover:text-red-600 border border-gray-200 hover:border-red-100 rounded-xl text-[10px] font-black uppercase tracking-wider text-gray-600 transition-colors flex items-center justify-center gap-1.5 active:scale-95"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Tizimdan chiqish</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0 h-screen overflow-y-auto">
        
        {/* Top Header bar */}
        <header className="sticky top-0 bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between z-40 select-none">
          <div className="flex items-center gap-4">
            {/* Mobile Menu Icon / Header */}
            <div className="md:hidden flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-brand-orange text-white flex items-center justify-center text-sm font-black">Y</div>
              <h1 className="text-xs font-black uppercase tracking-wider text-gray-900">Panel</h1>
            </div>
            <div className="hidden md:flex items-center gap-1.5 text-xs font-semibold text-gray-400">
              <span>Boshqaruv</span>
              <ChevronRight className="w-3 h-3 text-gray-300" />
              <span className="text-gray-800 capitalize font-bold">
                {activeTab === 'stats' ? 'Statistika' : activeTab === 'services' ? 'Ustalar' : activeTab === 'categories' ? 'Kategoriyalar' : 'Bot Foydalanuvchilari'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button 
              onClick={fetchAllData}
              className="p-2.5 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-gray-500 hover:text-gray-900 transition-all active:scale-95 flex items-center gap-1.5 text-xs font-bold cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Yangilash</span>
            </button>
            
            {/* Mobile Logout option */}
            <button 
              onClick={handleLogout}
              className="md:hidden p-2.5 rounded-xl border border-red-100 bg-red-50 text-red-500 hover:text-red-700 transition-all active:scale-95 flex items-center justify-center"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Dynamic Navigation for Mobile screen */}
        <div className="md:hidden bg-white border-b border-gray-100 p-2 flex items-center justify-around select-none">
          <button 
            onClick={() => setActiveTab('stats')}
            className={`px-3 py-2 rounded-xl text-[10px] font-black uppercase tracking-wider ${activeTab === 'stats' ? 'bg-brand-orange text-white' : 'text-gray-500'}`}
          >
            Statistika
          </button>
          <button 
            onClick={() => setActiveTab('services')}
            className={`px-3 py-2 rounded-xl text-[10px] font-black uppercase tracking-wider relative ${activeTab === 'services' ? 'bg-brand-orange text-white' : 'text-gray-500'}`}
          >
            Ustalar
            {services.filter(s => s.status === 'pending').length > 0 && (
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[8px] w-4 h-4 rounded-full flex items-center justify-center font-bold">
                {services.filter(s => s.status === 'pending').length}
              </span>
            )}
          </button>
          <button 
            onClick={() => setActiveTab('categories')}
            className={`px-3 py-2 rounded-xl text-[10px] font-black uppercase tracking-wider ${activeTab === 'categories' ? 'bg-brand-orange text-white' : 'text-gray-500'}`}
          >
            Kategoriyalar
          </button>
          <button 
            onClick={() => setActiveTab('users')}
            className={`px-3 py-2 rounded-xl text-[10px] font-black uppercase tracking-wider ${activeTab === 'users' ? 'bg-brand-orange text-white' : 'text-gray-500'}`}
          >
            Foydalanuvchilar
          </button>
        </div>

        {/* Viewport Content */}
        <div className="p-6 max-w-7xl w-full mx-auto flex-grow flex flex-col gap-6">
          
          {/* ============================================== */}
          {/* 1. STATISTIKA TAB                              */}
          {/* ============================================== */}
          {activeTab === 'stats' && (
            <div className="flex flex-col gap-6 animate-fade-in-up">
              {loadingStats ? (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {[...Array(3)].map((_, i) => (
                    <div key={i} className="bg-white border border-gray-100 rounded-3xl p-6 h-32 animate-pulse" />
                  ))}
                </div>
              ) : (
                <>
                  {/* Grid of Stats Cards */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {/* Bot Users */}
                    <div className="bg-white border border-gray-100 rounded-[24px] p-6 shadow-sm flex items-center justify-between relative overflow-hidden hover:shadow-md transition-shadow">
                      <div className="absolute top-0 right-0 w-24 h-24 rounded-full bg-blue-500/5 translate-x-4 -translate-y-4" />
                      <div className="flex flex-col gap-1">
                        <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Bot Foydalanuvchilari</span>
                        <h3 className="text-3xl font-black text-gray-900 mt-1">{stats?.totalUsers || 0}</h3>
                        <p className="text-[10px] text-gray-400 font-semibold mt-1">Telegram bot orqali kirganlar</p>
                      </div>
                      <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center shadow-sm">
                        <Users className="w-6 h-6" />
                      </div>
                    </div>

                    {/* Categories */}
                    <div className="bg-white border border-gray-100 rounded-[24px] p-6 shadow-sm flex items-center justify-between relative overflow-hidden hover:shadow-md transition-shadow">
                      <div className="absolute top-0 right-0 w-24 h-24 rounded-full bg-indigo-500/5 translate-x-4 -translate-y-4" />
                      <div className="flex flex-col gap-1">
                        <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Kategoriyalar</span>
                        <h3 className="text-3xl font-black text-gray-900 mt-1">{stats?.totalCategories || 0}</h3>
                        <p className="text-[10px] text-gray-400 font-semibold mt-1">Faol sohalar soni</p>
                      </div>
                      <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center shadow-sm">
                        <FolderOpen className="w-6 h-6" />
                      </div>
                    </div>

                    {/* Services/Ustalar */}
                    <div className="bg-white border border-gray-100 rounded-[24px] p-6 shadow-sm flex items-center justify-between relative overflow-hidden hover:shadow-md transition-shadow sm:col-span-2 lg:col-span-1">
                      <div className="absolute top-0 right-0 w-24 h-24 rounded-full bg-orange-500/5 translate-x-4 -translate-y-4" />
                      <div className="flex flex-col gap-1">
                        <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Jami Ustalar</span>
                        <div className="flex items-baseline gap-3 mt-1">
                          <h3 className="text-3xl font-black text-gray-900">{stats?.totalServices || 0}</h3>
                          <span className="text-[10px] text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full font-extrabold border border-emerald-100">
                            {stats?.approvedServices || 0} tasdiqlangan
                          </span>
                        </div>
                        <p className="text-[10px] text-gray-400 font-semibold mt-1">
                          {stats?.pendingServices || 0} tasi kutilmoqda tasdiqlovda
                        </p>
                      </div>
                      <div className="w-12 h-12 rounded-2xl bg-brand-orangeLight text-brand-orange flex items-center justify-center shadow-sm">
                        <Hammer className="w-6 h-6" />
                      </div>
                    </div>
                  </div>

                  {/* Visual Category Distribution & Welcome banners */}
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Welcome Admin Card */}
                    <div className="lg:col-span-2 bg-gradient-to-r from-gray-900 to-gray-800 text-white rounded-[28px] p-6 shadow-md flex flex-col justify-between relative overflow-hidden min-h-60 select-none">
                      <div className="absolute -top-12 -right-12 w-48 h-48 rounded-full bg-white/5 blur-2xl" />
                      <div className="absolute bottom-4 right-4 text-brand-orange text-9xl font-black select-none opacity-5">Y</div>
                      
                      <div>
                        <span className="px-3 py-1 rounded-full bg-brand-orange text-white text-[9px] font-black uppercase tracking-wider">Tizim Faol</span>
                        <h2 className="text-xl font-extrabold text-white mt-4 tracking-tight leading-snug">
                          Salom, {admin?.username || 'Administrator'}!
                        </h2>
                        <p className="text-xs text-gray-300 font-semibold leading-relaxed max-w-md mt-2">
                          Bugun platformangizda {stats?.pendingServices || 0} ta yangi usta arizalari mavjud. Iltimos, usta profillarini va ma'lumotlarini tekshirib, tegishli qarorni qabul qiling.
                        </p>
                      </div>

                      <div className="flex gap-4 pt-6">
                        <button 
                          onClick={() => setActiveTab('services')}
                          className="px-5 py-3 bg-brand-orange hover:bg-brand-orangeHover text-white text-xs font-black uppercase tracking-wider rounded-2xl shadow-lg shadow-orange-500/10 active:scale-95 transition-all cursor-pointer"
                        >
                          Arizalarni ko'rish ({stats?.pendingServices || 0})
                        </button>
                        <button 
                          onClick={() => handleOpenServiceModal()}
                          className="px-5 py-3 bg-white/10 hover:bg-white/15 text-white text-xs font-black uppercase tracking-wider rounded-2xl border border-white/10 active:scale-95 transition-all cursor-pointer"
                        >
                          Usta qo'shish
                        </button>
                      </div>
                    </div>

                    {/* Category distribution */}
                    <div className="bg-white border border-gray-100 rounded-[28px] p-6 shadow-sm flex flex-col gap-4">
                      <div>
                        <h3 className="text-xs font-black text-gray-900 uppercase tracking-widest">Kategoriyalar bo'yicha</h3>
                        <p className="text-[10px] text-gray-400 font-bold mt-0.5">Ustalarning sohalararo taqsimoti</p>
                      </div>

                      <div className="flex flex-col gap-3 max-h-[170px] overflow-y-auto pr-1">
                        {categories.map(cat => {
                          const count = stats?.categoryCounts?.[cat.slug] || 0;
                          const percent = stats?.totalServices > 0 ? (count / stats.totalServices) * 100 : 0;
                          return (
                            <div key={cat.slug} className="flex flex-col gap-1.5">
                              <div className="flex justify-between items-center text-xs font-bold text-gray-700">
                                <span className="flex items-center gap-1.5">
                                  <span>{cat.icon}</span>
                                  <span>{cat.name}</span>
                                </span>
                                <span className="font-extrabold text-brand-orange bg-brand-orangeLight px-2 py-0.5 rounded-lg">{count} ta</span>
                              </div>
                              <div className="w-full bg-gray-100 rounded-full h-1.5">
                                <div 
                                  className="bg-brand-orange h-1.5 rounded-full transition-all duration-500" 
                                  style={{ width: `${percent}%` }}
                                />
                              </div>
                            </div>
                          );
                        })}
                        {categories.length === 0 && (
                          <div className="text-center text-xs text-gray-400 py-6">Kategoriyalar topilmadi.</div>
                        )}
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          {/* ============================================== */}
          {/* 2. USTALAR TAB                                 */}
          {/* ============================================== */}
          {activeTab === 'services' && (
            <div className="flex flex-col gap-5 animate-fade-in-up">
              
              {/* Actions & Filters Panel */}
              <div className="bg-white border border-gray-100 rounded-[24px] p-5 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4 select-none">
                {/* Search */}
                <div className="relative md:w-80">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                    <Search className="w-4 h-4 text-gray-400" />
                  </span>
                  <input
                    type="text"
                    placeholder="Ustalarni qidirish (ism, tel)..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-gray-50 border border-gray-200 focus:bg-white focus:border-brand-orange focus:ring-4 focus:ring-brand-orange/5 focus:outline-none text-gray-800 text-xs font-semibold transition-all"
                  />
                </div>

                {/* Filters & Actions */}
                <div className="flex flex-wrap items-center gap-3">
                  {/* Status filter */}
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="px-3.5 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-xs font-bold text-gray-700 focus:outline-none focus:bg-white"
                  >
                    <option value="all">Barcha Statuslar</option>
                    <option value="approved">Tasdiqlangan</option>
                    <option value="pending">Kutilmoqda</option>
                    <option value="rejected">Rad etilgan</option>
                  </select>

                  {/* Category filter */}
                  <select
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                    className="px-3.5 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-xs font-bold text-gray-700 focus:outline-none focus:bg-white"
                  >
                    <option value="all">Barcha Kategoriyalar</option>
                    {categories.map(cat => (
                      <option key={cat.slug} value={cat.slug}>{cat.name}</option>
                    ))}
                  </select>

                  {/* Add Service button */}
                  <button
                    onClick={() => handleOpenServiceModal()}
                    className="px-4 py-2.5 bg-brand-orange hover:bg-brand-orangeHover text-white text-xs font-bold rounded-xl flex items-center gap-1.5 shadow-md shadow-orange-500/10 active:scale-95 transition-all cursor-pointer"
                  >
                    <Plus className="w-4.5 h-4.5" />
                    <span>Usta qo'shish</span>
                  </button>
                </div>
              </div>

              {/* Ustalar grid/table */}
              {loadingServices ? (
                <div className="bg-white border border-gray-100 rounded-[28px] p-12 flex justify-center items-center">
                  <div className="flex flex-col items-center gap-2">
                    <Loader2 className="w-8 h-8 text-brand-orange animate-spin" />
                    <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Ma'lumotlar yuklanmoqda...</span>
                  </div>
                </div>
              ) : filteredServicesList.length > 0 ? (
                <div className="bg-white border border-gray-100 rounded-[28px] overflow-hidden shadow-sm">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs select-none">
                      <thead>
                        <tr className="border-b border-gray-100 bg-gray-50/50 text-[10px] font-black text-gray-400 uppercase tracking-wider">
                          <th className="py-4.5 px-6">Usta ma'lumoti</th>
                          <th className="py-4.5 px-6">Kategoriya</th>
                          <th className="py-4.5 px-6">Aloqa / Manzil</th>
                          <th className="py-4.5 px-6 text-center">Narx / Reyting</th>
                          <th className="py-4.5 px-6 text-center">Status</th>
                          <th className="py-4.5 px-6 text-center">Amallar</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredServicesList.map(item => (
                          <tr key={item._id} className="border-b border-gray-100/50 hover:bg-gray-50/40 transition-colors">
                            {/* Info */}
                            <td className="py-4.5 px-6">
                              <div className="flex items-center gap-3">
                                <img 
                                  src={item.photo || 'https://images.unsplash.com/photo-1540569014015-19a7be504e3a?w=150'} 
                                  alt={item.name} 
                                  className="w-11 h-11 rounded-xl object-cover border border-gray-100"
                                />
                                <div>
                                  <h4 className="font-extrabold text-gray-900 text-sm leading-snug">{item.name}</h4>
                                  <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest mt-1 block">
                                    {item.experience} yil tajriba
                                  </span>
                                </div>
                              </div>
                            </td>
                            {/* Category */}
                            <td className="py-4.5 px-6 capitalize">
                              <span className="px-2.5 py-1 rounded-lg bg-indigo-50 border border-indigo-100/50 text-indigo-600 font-extrabold text-[10px]">
                                {categories.find(c => c.slug === item.category)?.name || item.category}
                              </span>
                            </td>
                            {/* Location / Phone */}
                            <td className="py-4.5 px-6">
                              <div className="flex flex-col gap-1 text-[11px] font-bold text-gray-600">
                                <span className="flex items-center gap-1">
                                  <Phone className="w-3 h-3 text-gray-400" />
                                  {item.phone}
                                </span>
                                <span className="flex items-center gap-1">
                                  <Send className="w-3 h-3 text-sky-400" />
                                  {item.telegram}
                                </span>
                                <span className="flex items-center gap-1 text-[10px] text-gray-400">
                                  <MapPin className="w-3 h-3 text-rose-400" />
                                  {item.region}
                                </span>
                              </div>
                            </td>
                            {/* Price / Rating */}
                            <td className="py-4.5 px-6 text-center">
                              <div className="flex flex-col gap-1 items-center">
                                <span className="font-extrabold text-brand-orange">{item.price}</span>
                                <div className="flex items-center gap-0.5 text-[10px] font-black text-amber-500 bg-amber-50 px-2 py-0.5 rounded-lg border border-amber-100">
                                  <Star className="w-3 h-3 fill-amber-500 stroke-none" />
                                  <span>{item.rating?.toFixed(1) || '5.0'}</span>
                                </div>
                              </div>
                            </td>
                            {/* Status */}
                            <td className="py-4.5 px-6 text-center">
                              <div className="flex flex-col items-center gap-2">
                                <span className={`px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-wider border ${
                                  item.status === 'approved' 
                                    ? 'bg-emerald-50 border-emerald-100 text-emerald-600' 
                                    : item.status === 'pending'
                                    ? 'bg-amber-50 border-amber-100 text-amber-600 animate-pulse'
                                    : 'bg-rose-50 border-rose-100 text-rose-600'
                                }`}>
                                  {item.status === 'approved' ? 'Tasdiqlangan' : item.status === 'pending' ? 'Kutilmoqda' : 'Rad etilgan'}
                                </span>

                                {/* Approve / Reject Toggles */}
                                <div className="flex items-center gap-1.5">
                                  {item.status !== 'approved' && (
                                    <button
                                      onClick={() => handleToggleServiceStatus(item, 'approved')}
                                      className="p-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-500 hover:text-white border border-emerald-100 text-emerald-600 transition-all active:scale-90"
                                      title="Tasdiqlash"
                                    >
                                      <Check className="w-3 h-3" />
                                    </button>
                                  )}
                                  {item.status !== 'rejected' && (
                                    <button
                                      onClick={() => handleToggleServiceStatus(item, 'rejected')}
                                      className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-500 hover:text-white border border-rose-100 text-rose-600 transition-all active:scale-90"
                                      title="Rad etish"
                                    >
                                      <X className="w-3 h-3" />
                                    </button>
                                  )}
                                </div>
                              </div>
                            </td>
                            {/* Actions */}
                            <td className="py-4.5 px-6 text-center">
                              <div className="flex items-center justify-center gap-2">
                                <button
                                  onClick={() => handleOpenServiceModal(item)}
                                  className="p-2 rounded-xl bg-gray-50 hover:bg-gray-100 border border-gray-200 text-gray-600 hover:text-gray-900 transition-colors active:scale-90"
                                  title="Taxrirlash"
                                >
                                  <Edit2 className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  onClick={() => handleDeleteService(item._id)}
                                  className="p-2 rounded-xl bg-red-50 hover:bg-red-500 hover:text-white border border-red-100 text-red-500 transition-all active:scale-90"
                                  title="O'chirish"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : (
                <div className="bg-white border border-gray-100 rounded-[28px] p-12 text-center text-xs text-gray-400 select-none">
                  Sizning qidiruvingizga mos ustalar topilmadi.
                </div>
              )}
            </div>
          )}

          {/* ============================================== */}
          {/* 3. KATEGORIYALAR TAB                           */}
          {/* ============================================== */}
          {activeTab === 'categories' && (
            <div className="flex flex-col gap-5 animate-fade-in-up">
              
              {/* Category Actions */}
              <div className="bg-white border border-gray-100 rounded-[24px] p-5 flex items-center justify-between gap-4 shadow-sm select-none">
                <div>
                  <h3 className="text-xs font-black uppercase tracking-wider text-gray-900">Kategoriyalar ro'yxati</h3>
                  <p className="text-[10px] text-gray-400 font-bold mt-0.5">Xizmat turlarini qo'shing yoki taxrirlang</p>
                </div>
                <button
                  onClick={() => handleOpenCategoryModal()}
                  className="px-4 py-2.5 bg-brand-orange hover:bg-brand-orangeHover text-white text-xs font-bold rounded-xl flex items-center gap-1.5 shadow-md shadow-orange-500/10 active:scale-95 transition-all cursor-pointer"
                >
                  <Plus className="w-4.5 h-4.5" />
                  <span>Kategoriya qo'shish</span>
                </button>
              </div>

              {loadingCategories ? (
                <div className="bg-white border border-gray-100 rounded-[28px] p-12 flex justify-center items-center">
                  <Loader2 className="w-8 h-8 text-brand-orange animate-spin" />
                </div>
              ) : categories.length > 0 ? (
                <div className="bg-white border border-gray-100 rounded-[28px] overflow-hidden shadow-sm select-none">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-gray-100 bg-gray-50/50 text-[10px] font-black text-gray-400 uppercase tracking-wider">
                        <th className="py-4.5 px-6">Belgi (Icon)</th>
                        <th className="py-4.5 px-6">Nomi</th>
                        <th className="py-4.5 px-6">Slug (Identifikator)</th>
                        <th className="py-4.5 px-6 text-center">Yaratilgan sana</th>
                        <th className="py-4.5 px-6 text-center">Amallar</th>
                      </tr>
                    </thead>
                    <tbody>
                      {categories.map(cat => (
                        <tr key={cat._id} className="border-b border-gray-100/50 hover:bg-gray-50/40 transition-colors font-semibold text-gray-700">
                          {/* Icon */}
                          <td className="py-4.5 px-6">
                            <div className="w-10 h-10 rounded-xl bg-brand-orangeLight text-brand-orange text-lg flex items-center justify-center border border-orange-100">
                              {cat.icon}
                            </div>
                          </td>
                          {/* Name */}
                          <td className="py-4.5 px-6 text-gray-900 font-extrabold text-sm">{cat.name}</td>
                          {/* Slug */}
                          <td className="py-4.5 px-6">
                            <code className="px-2 py-1 bg-gray-100 text-gray-600 rounded-lg text-[10px] font-mono">{cat.slug}</code>
                          </td>
                          {/* Created Date */}
                          <td className="py-4.5 px-6 text-center text-gray-400">
                            {new Date(cat.createdAt).toLocaleDateString('uz-UZ')}
                          </td>
                          {/* Actions */}
                          <td className="py-4.5 px-6 text-center">
                            <div className="flex items-center justify-center gap-2">
                              <button
                                onClick={() => handleOpenCategoryModal(cat)}
                                className="p-2 rounded-xl bg-gray-50 hover:bg-gray-100 border border-gray-200 text-gray-600 hover:text-gray-900 transition-all active:scale-90"
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => handleDeleteCategory(cat._id)}
                                className="p-2 rounded-xl bg-red-50 hover:bg-red-500 hover:text-white border border-red-100 text-red-500 transition-all active:scale-90"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="bg-white border border-gray-100 rounded-[28px] p-12 text-center text-xs text-gray-400">
                  Hech qanday kategoriya topilmadi.
                </div>
              )}
            </div>
          )}

          {/* ============================================== */}
          {/* 4. BOT USER TAB                                */}
          {/* ============================================== */}
          {activeTab === 'users' && (
            <div className="flex flex-col gap-5 animate-fade-in-up">
              
              {/* User search header */}
              <div className="bg-white border border-gray-100 rounded-[24px] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm select-none">
                <div>
                  <h3 className="text-xs font-black uppercase tracking-wider text-gray-900">Bot Foydalanuvchilari</h3>
                  <p className="text-[10px] text-gray-400 font-bold mt-0.5">Telegram botda ro'yxatdan o'tgan mahalla ahli</p>
                </div>
                <div className="relative sm:w-80">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                    <Search className="w-4 h-4 text-gray-400" />
                  </span>
                  <input
                    type="text"
                    placeholder="Foydalanuvchilarni qidirish..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-gray-50 border border-gray-200 focus:bg-white focus:border-brand-orange focus:ring-4 focus:ring-brand-orange/5 focus:outline-none text-gray-800 text-xs font-semibold transition-all"
                  />
                </div>
              </div>

              {loadingUsers ? (
                <div className="bg-white border border-gray-100 rounded-[28px] p-12 flex justify-center items-center">
                  <Loader2 className="w-8 h-8 text-brand-orange animate-spin" />
                </div>
              ) : filteredUsersList.length > 0 ? (
                <div className="bg-white border border-gray-100 rounded-[28px] overflow-hidden shadow-sm select-none">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-gray-100 bg-gray-50/50 text-[10px] font-black text-gray-400 uppercase tracking-wider">
                        <th className="py-4.5 px-6">Ism / Familiya</th>
                        <th className="py-4.5 px-6">Telefon raqam</th>
                        <th className="py-4.5 px-6">Telegram Chat ID</th>
                        <th className="py-4.5 px-6 text-center">Qo'shilgan sana</th>
                        <th className="py-4.5 px-6 text-center">Amallar</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredUsersList.map(item => (
                        <tr key={item._id} className="border-b border-gray-100/50 hover:bg-gray-50/40 transition-colors font-semibold text-gray-700">
                          {/* Name */}
                          <td className="py-4.5 px-6">
                            <div className="flex items-center gap-2.5">
                              <div className="w-8 h-8 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center text-xs font-extrabold border border-blue-100">
                                {item.name.substring(0, 2).toUpperCase()}
                              </div>
                              <span className="font-extrabold text-gray-900 text-sm">{item.name}</span>
                            </div>
                          </td>
                          {/* Phone */}
                          <td className="py-4.5 px-6 font-bold text-gray-850">{item.phone}</td>
                          {/* ChatId */}
                          <td className="py-4.5 px-6 font-mono text-gray-500">{item.chatId}</td>
                          {/* Date */}
                          <td className="py-4.5 px-6 text-center text-gray-400">
                            {new Date(item.createdAt).toLocaleDateString('uz-UZ')}
                          </td>
                          {/* Actions */}
                          <td className="py-4.5 px-6 text-center">
                            <button
                              onClick={() => handleDeleteUser(item._id)}
                              className="p-2 rounded-xl bg-red-50 hover:bg-red-500 hover:text-white border border-red-100 text-red-500 transition-all active:scale-90"
                              title="O'chirish"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="bg-white border border-gray-100 rounded-[28px] p-12 text-center text-xs text-gray-400">
                  Foydalanuvchilar topilmadi.
                </div>
              )}
            </div>
          )}

        </div>
      </main>

      {/* ========================================================= */}
      {/* 5. MODAL: ADD / EDIT CATEGORY                             */}
      {/* ========================================================= */}
      {showCategoryModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[999] flex items-center justify-center p-6 select-none animate-fade-in-up">
          <div className="bg-white border border-gray-100 rounded-[32px] w-full max-w-md p-6 shadow-2xl flex flex-col gap-5 relative animate-scale-in">
            <button 
              onClick={() => setShowCategoryModal(false)}
              className="absolute top-5 right-5 p-2 rounded-full hover:bg-gray-150 text-gray-400 hover:text-gray-900 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div>
              <h3 className="text-base font-extrabold text-gray-900 tracking-tight">
                {editingCategory ? "Kategoriyani tahrirlash" : "Yangi kategoriya qo'shish"}
              </h3>
              <p className="text-[10px] text-gray-400 font-semibold mt-0.5">Xizmat turi uchun ma'lumotlarni kiriting</p>
            </div>

            <form onSubmit={handleCategorySubmit} className="flex flex-col gap-4">
              {/* Category Name */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-gray-700 pl-1">Kategoriya nomi</label>
                <input
                  type="text"
                  required
                  placeholder="Masalan: Tikuvchi"
                  value={categoryForm.name}
                  onChange={(e) => {
                    const val = e.target.value;
                    const slugified = val.toLowerCase()
                      .replace(/[^a-z0-9\s-]/g, '')
                      .replace(/\s+/g, '-');
                    setCategoryForm(prev => ({ ...prev, name: val, slug: slugified }));
                  }}
                  className="w-full px-4 py-3 rounded-2xl bg-gray-50 border border-gray-200 focus:bg-white focus:border-brand-orange focus:ring-4 focus:ring-brand-orange/5 focus:outline-none text-gray-800 text-xs font-semibold transition-all"
                />
              </div>

              {/* Slug */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-gray-700 pl-1">Slug (URL uchun identifikat)</label>
                <input
                  type="text"
                  required
                  placeholder="Masalan: tikuvchi"
                  value={categoryForm.slug}
                  onChange={(e) => setCategoryForm(prev => ({ ...prev, slug: e.target.value }))}
                  className="w-full px-4 py-3 rounded-2xl bg-gray-50 border border-gray-200 focus:bg-white focus:border-brand-orange focus:ring-4 focus:ring-brand-orange/5 focus:outline-none text-gray-800 text-xs font-semibold transition-all"
                />
              </div>

              {/* Icon Emoji */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-gray-700 pl-1">Emoji Belgi (Icon)</label>
                <input
                  type="text"
                  required
                  placeholder="Masalan: 🧵"
                  value={categoryForm.icon}
                  onChange={(e) => setCategoryForm(prev => ({ ...prev, icon: e.target.value }))}
                  className="w-full px-4 py-3 rounded-2xl bg-gray-50 border border-gray-200 focus:bg-white focus:border-brand-orange focus:ring-4 focus:ring-brand-orange/5 focus:outline-none text-gray-800 text-xs font-semibold transition-all"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCategoryModal(false)}
                  className="flex-1 py-3 bg-gray-100 hover:bg-gray-200 text-gray-600 text-xs font-bold rounded-2xl transition-all active:scale-95 cursor-pointer text-center"
                >
                  Bekor qilish
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 bg-brand-orange hover:bg-brand-orangeHover text-white text-xs font-bold rounded-2xl transition-all active:scale-95 cursor-pointer text-center"
                >
                  {editingCategory ? "Saqlash" : "Yaratish"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ============================================== */}
      {/* 6. MODAL: ADD / EDIT SERVICE                              */}
      {/* ============================================== */}
      {showServiceModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[999] flex items-center justify-center p-6 select-none overflow-y-auto animate-fade-in-up">
          <div className="bg-white border border-gray-100 rounded-[32px] w-full max-w-xl p-6 shadow-2xl flex flex-col gap-5 relative my-8 animate-scale-in">
            <button 
              onClick={() => setShowServiceModal(false)}
              className="absolute top-5 right-5 p-2 rounded-full hover:bg-gray-150 text-gray-400 hover:text-gray-900 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div>
              <h3 className="text-base font-extrabold text-gray-900 tracking-tight">
                {editingService ? "Usta ma'lumotlarini tahrirlash" : "Yangi usta profilini qo'shish"}
              </h3>
              <p className="text-[10px] text-gray-400 font-semibold mt-0.5">Usta yoki xizmat tafsilotlarini kiriting</p>
            </div>

            <form onSubmit={handleServiceSubmit} className="flex flex-col gap-4 max-h-[70vh] overflow-y-auto pr-1">
              
              {/* Photo Area */}
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handlePhotoUpload} 
                accept="image/*" 
                className="hidden" 
              />
              <div 
                onClick={() => fileInputRef.current?.click()}
                className="w-full h-32 rounded-2xl border-2 border-dashed border-gray-250 hover:border-brand-orange/50 bg-gray-50/50 flex flex-col items-center justify-center gap-2 cursor-pointer transition-colors relative overflow-hidden group"
              >
                {uploadingPhoto ? (
                  <div className="flex flex-col items-center gap-1.5">
                    <Loader2 className="w-6 h-6 animate-spin text-brand-orange" />
                    <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Yuklanmoqda...</span>
                  </div>
                ) : serviceForm.photo ? (
                  <>
                    <img src={serviceForm.photo} alt="Service Logo" className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1.5 text-white text-xs font-bold uppercase tracking-wider">
                      <span>Almashtirish</span>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="w-9 h-9 rounded-full bg-white flex items-center justify-center shadow-sm text-gray-400 group-hover:text-brand-orange transition-colors">
                      <Plus className="w-4 h-4" />
                    </div>
                    <span className="text-[11px] font-bold text-gray-500">Usta rasmini yuklash</span>
                  </>
                )}
              </div>

              {/* Name */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-gray-700 pl-1">Ism va familiya (yoki xizmat nomi)</label>
                <input
                  type="text"
                  required
                  placeholder="Masalan: Sardor Alimov"
                  value={serviceForm.name}
                  onChange={(e) => setServiceForm(prev => ({ ...prev, name: e.target.value }))}
                  className="w-full px-4 py-3 rounded-2xl bg-gray-50 border border-gray-200 focus:bg-white focus:border-brand-orange focus:ring-4 focus:ring-brand-orange/5 focus:outline-none text-gray-800 text-xs font-semibold transition-all"
                />
              </div>

              {/* Phone & Telegram */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-gray-700 pl-1">Telefon raqam</label>
                  <input
                    type="text"
                    required
                    placeholder="+998 90 123 45 67"
                    value={serviceForm.phone}
                    onChange={(e) => setServiceForm(prev => ({ ...prev, phone: e.target.value }))}
                    className="w-full px-4 py-3 rounded-2xl bg-gray-50 border border-gray-200 focus:bg-white focus:border-brand-orange focus:ring-4 focus:ring-brand-orange/5 focus:outline-none text-gray-800 text-xs font-semibold transition-all"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-gray-700 pl-1">Telegram @username</label>
                  <input
                    type="text"
                    required
                    placeholder="@username"
                    value={serviceForm.telegram}
                    onChange={(e) => setServiceForm(prev => ({ ...prev, telegram: e.target.value }))}
                    className="w-full px-4 py-3 rounded-2xl bg-gray-50 border border-gray-200 focus:bg-white focus:border-brand-orange focus:ring-4 focus:ring-brand-orange/5 focus:outline-none text-gray-800 text-xs font-semibold transition-all"
                  />
                </div>
              </div>

              {/* Category & Status */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-gray-700 pl-1">Kategoriya</label>
                  <select
                    value={serviceForm.category}
                    onChange={(e) => setServiceForm(prev => ({ ...prev, category: e.target.value }))}
                    className="w-full px-3.5 py-3 rounded-2xl bg-gray-50 border border-gray-200 focus:outline-none focus:bg-white text-xs font-bold text-gray-700"
                  >
                    {categories.map(cat => (
                      <option key={cat.slug} value={cat.slug}>{cat.name}</option>
                    ))}
                  </select>
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-gray-700 pl-1">Arizani Tasdiqlash Statusi</label>
                  <select
                    value={serviceForm.status}
                    onChange={(e) => setServiceForm(prev => ({ ...prev, status: e.target.value }))}
                    className="w-full px-3.5 py-3 rounded-2xl bg-gray-50 border border-gray-200 focus:outline-none focus:bg-white text-xs font-bold text-gray-700"
                  >
                    <option value="approved">Tasdiqlangan (Approved)</option>
                    <option value="pending">Kutilmoqda (Pending)</option>
                    <option value="rejected">Rad etilgan (Rejected)</option>
                  </select>
                </div>
              </div>

              {/* Price & Region */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-gray-700 pl-1">Xizmat boshlang'ich narxi</label>
                  <input
                    type="text"
                    required
                    placeholder="80 050 so'm"
                    value={serviceForm.price}
                    onChange={(e) => setServiceForm(prev => ({ ...prev, price: e.target.value }))}
                    className="w-full px-4 py-3 rounded-2xl bg-gray-50 border border-gray-200 focus:bg-white focus:border-brand-orange focus:ring-4 focus:ring-brand-orange/5 focus:outline-none text-gray-800 text-xs font-semibold transition-all"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-gray-700 pl-1">Ish hududi (Manzil)</label>
                  <input
                    type="text"
                    required
                    placeholder="Toshkent sh., Yunusobod"
                    value={serviceForm.region}
                    onChange={(e) => setServiceForm(prev => ({ ...prev, region: e.target.value }))}
                    className="w-full px-4 py-3 rounded-2xl bg-gray-50 border border-gray-200 focus:bg-white focus:border-brand-orange focus:ring-4 focus:ring-brand-orange/5 focus:outline-none text-gray-800 text-xs font-semibold transition-all"
                  />
                </div>
              </div>

              {/* Experience & Rating */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-gray-700 pl-1">Ish tajribasi (Yil)</label>
                  <input
                    type="number"
                    required
                    min="0"
                    placeholder="5"
                    value={serviceForm.experience}
                    onChange={(e) => setServiceForm(prev => ({ ...prev, experience: e.target.value }))}
                    className="w-full px-4 py-3 rounded-2xl bg-gray-50 border border-gray-200 focus:bg-white focus:border-brand-orange focus:ring-4 focus:ring-brand-orange/5 focus:outline-none text-gray-800 text-xs font-semibold transition-all"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-gray-700 pl-1">Reyting (1.0 - 5.0)</label>
                  <input
                    type="number"
                    required
                    min="1.0"
                    max="5.0"
                    step="0.1"
                    placeholder="5.0"
                    value={serviceForm.rating}
                    onChange={(e) => setServiceForm(prev => ({ ...prev, rating: e.target.value }))}
                    className="w-full px-4 py-3 rounded-2xl bg-gray-50 border border-gray-200 focus:bg-white focus:border-brand-orange focus:ring-4 focus:ring-brand-orange/5 focus:outline-none text-gray-800 text-xs font-semibold transition-all"
                  />
                </div>
              </div>

              {/* Description */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-gray-700 pl-1">Xizmat tavsifi</label>
                <textarea
                  placeholder="Usta haqida batafsil ma'lumot..."
                  value={serviceForm.description}
                  onChange={(e) => setServiceForm(prev => ({ ...prev, description: e.target.value }))}
                  rows={3}
                  className="w-full px-4 py-3 rounded-2xl bg-gray-50 border border-gray-200 focus:bg-white focus:border-brand-orange focus:ring-4 focus:ring-brand-orange/5 focus:outline-none text-gray-800 text-xs font-semibold transition-all resize-none"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowServiceModal(false)}
                  className="flex-1 py-3.5 bg-gray-100 hover:bg-gray-200 text-gray-600 text-xs font-bold rounded-2xl transition-all active:scale-95 cursor-pointer text-center"
                >
                  Bekor qilish
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3.5 bg-brand-orange hover:bg-brand-orangeHover text-white text-xs font-bold rounded-2xl transition-all active:scale-95 cursor-pointer text-center shadow-md shadow-orange-500/10"
                >
                  {editingService ? "Saqlash" : "Yaratish"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default AdminDashboard;
