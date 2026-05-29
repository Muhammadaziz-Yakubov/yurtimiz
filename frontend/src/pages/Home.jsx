import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Zap, Droplet, Smartphone, Monitor, Wind, ShieldCheck, Star, Clock, MapPin, MessageSquare, Phone, ArrowRight } from 'lucide-react';
import Modal from '../components/Modal';

const API_BASE = import.meta.env.VITE_API_BASE_URL || '';

const Home = () => {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [featuredServices, setFeaturedServices] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Details Modal State
  const [selectedService, setSelectedService] = useState(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);

  useEffect(() => {
    fetchCategories();
    fetchFeaturedServices();
  }, []);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${API_BASE}/api/categories`);
      const json = await res.json();
      if (json.success) {
        setCategories(json.data);
      } else {
        throw new Error();
      }
    } catch (err) {
      setCategories([
        { _id: '1', name: 'Santexnik', slug: 'santexnik', icon: '🚰' },
        { _id: '2', name: 'Telefon ustasi', slug: 'telefon-ustasi', icon: '📱' },
        { _id: '3', name: 'Kompyuter', slug: 'kompyuter-ustasi', icon: '💻' },
        { _id: '4', name: 'Konditsioner', slug: 'konditsioner-ustasi', icon: '❄️' }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const categoryDisplayNames = {
    'elektrik': 'Elektrik xizmati',
    'santexnik': 'Santexnika xizmati',
    'telefon-ustasi': 'Telefon ta\'mirlash',
    'kompyuter-ustasi': 'Kompyuter ta\'mirlash',
    'konditsioner-ustasi': 'Konditsioner xizmati'
  };

  const fetchFeaturedServices = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/services/featured`);
      const json = await res.json();
      if (json.success) {
        setFeaturedServices(json.data);
      } else {
        throw new Error();
      }
    } catch (err) {
      console.error('Fetch featured services error:', err);
      setFeaturedServices([
        {
          _id: 'rec1',
          name: 'Professional Santexnika Xizmatlari',
          category: 'santexnik',
          price: '50k - 200k so\'m',
          rating: 4.9,
          experience: 8,
          region: 'Yunusobod',
          telegram: '@anvar_santexnik',
          phone: '+998946789012',
          description: 'Barcha turdagi santexnika ishlarini sifatli va kafolatli bajarish. Kranlar, dush kabinalari o\'rnatish, quvurlarni almashtirish va isitish tizimlarini sozlash.',
          photo: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=200',
          verified: true
        },
        {
          _id: 'rec2',
          name: 'Smart Clima Konditsioner Servisi',
          category: 'konditsioner-ustasi',
          price: '40k - 150k so\'m',
          rating: 4.8,
          experience: 6,
          region: 'Chilonzor',
          telegram: '@sherzod_ac',
          phone: '+998908889900',
          description: 'Konditsionerlarni tozalash, freon quyish, o\'rnatish va ko\'chirish xizmatlari. Tezkor va arzon narxlarda.',
          photo: 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=200',
          verified: true
        }
      ]);
    }
  };

  const getCategoryTheme = (slug) => {
    switch (slug?.toLowerCase()) {
      case 'santexnik':
        return {
          bg: 'bg-cyan-50 border-cyan-100 text-cyan-600',
          icon: <Droplet className="w-5 h-5 fill-cyan-500/10" />
        };
      case 'telefon-ustasi':
        return {
          bg: 'bg-amber-50 border-amber-100 text-brand-orange',
          icon: <Smartphone className="w-5 h-5" />
        };
      case 'kompyuter-ustasi':
      case 'kompyuter':
        return {
          bg: 'bg-indigo-50 border-indigo-100 text-indigo-600',
          icon: <Monitor className="w-5 h-5" />
        };
      case 'konditsioner-ustasi':
      case 'konditsioner':
        return {
          bg: 'bg-blue-50 border-blue-100 text-blue-600',
          icon: <Wind className="w-5 h-5" />
        };
      default:
        return {
          bg: 'bg-orange-50 border-orange-100 text-brand-orange',
          icon: <Zap className="w-5 h-5" />
        };
    }
  };

  const openServiceDetails = (service) => {
    setSelectedService(service);
    setIsDetailOpen(true);
  };

  // Filter featured services based on search query
  const filteredFeatured = featuredServices.filter(service => 
    service.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (categoryDisplayNames[service.category?.toLowerCase()] || service.category).toLowerCase().includes(searchQuery.toLowerCase()) ||
    (service.description || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="max-w-md mx-auto px-4 py-6 flex flex-col gap-6 select-none animate-fade-in-up">
      
      {/* Welcome Heading */}
      <div className="px-1 flex flex-col gap-1">
        <h2 className="text-xl font-extrabold text-gray-900 tracking-tight">Assalomu alaykum!</h2>
        <p className="text-xs text-gray-500 font-medium">Mahallangizdagi eng ishonchli xizmatlarni toping</p>
      </div>

      {/* Search Input Bar */}
      <div className="relative">
        <span className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
          <Search className="w-4 h-4 text-gray-400" />
        </span>
        <input
          type="text"
          placeholder="Usta yoki xizmatlarni qidirish..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-11 pr-4 py-3 rounded-2xl bg-white border border-gray-200/80 focus:border-brand-orange/40 focus:ring-4 focus:ring-brand-orange/5 focus:outline-none text-gray-800 text-xs font-semibold transition-all shadow-sm"
        />
      </div>

      {/* Featured TOP XIZMAT banner */}
      <div 
        onClick={() => navigate('/services/elektrik')}
        className="relative h-32 rounded-3xl overflow-hidden bg-gradient-to-r from-brand-orange to-[#ff7b00] text-white p-5 flex flex-col justify-end shadow-md hover:shadow-orange-500/10 hover:shadow-lg transition-all duration-300 cursor-pointer group active:scale-[0.99]"
      >
        {/* Subtle geometric design overlay */}
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-white via-transparent to-transparent" />
        <div className="absolute top-4 right-4 w-12 h-12 rounded-full bg-white/10 flex items-center justify-center border border-white/10 backdrop-blur-sm group-hover:scale-110 transition-all duration-300">
          <Zap className="w-5 h-5 fill-white text-white" />
        </div>
        
        <div className="relative z-10 flex flex-col gap-1">
          <div className="flex items-center gap-1.5 text-[9px] font-black uppercase tracking-widest text-amber-200">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-200 animate-pulse" />
            <span>Eng o'p ommabop</span>
          </div>
          <h3 className="text-lg font-extrabold tracking-tight leading-none">Professional Elektrik Xizmatlari</h3>
          <p className="text-[10px] text-white/80 font-medium mt-0.5">Xavfsiz va kafolatlangan elektr montaji</p>
        </div>
      </div>

      {/* Categories Grid Header */}
      <div>
        <div className="flex items-center justify-between mb-3 px-1">
          <h3 className="text-xs font-bold text-gray-900 uppercase tracking-wider">Kategoriyalar</h3>
          <button 
            onClick={() => navigate('/categories')}
            className="text-xs font-bold text-brand-orange hover:text-brand-orangeHover transition-colors flex items-center gap-0.5"
          >
            Barchasi
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 gap-3">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-24 rounded-2xl bg-white border border-gray-100 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {categories.slice(0, 4).map((cat) => {
              const theme = getCategoryTheme(cat.slug || cat.name);
              return (
                <div
                  key={cat._id}
                  onClick={() => navigate(`/services/${cat.slug}`)}
                  className="p-4 bg-white border border-gray-100 hover:border-brand-orange/20 rounded-2xl cursor-pointer active:scale-95 transition-all duration-200 flex flex-col items-center justify-center gap-2.5 shadow-sm hover:shadow-md"
                >
                  <div className={`w-11 h-11 rounded-full ${theme.bg} flex items-center justify-center transition-all duration-300`}>
                    {theme.icon}
                  </div>
                  <span className="text-[11px] font-bold text-gray-800 tracking-tight text-center truncate w-full">
                    {cat.name}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Recommended Providers List */}
      <div className="flex flex-col gap-3">
        <h3 className="text-xs font-bold text-gray-900 uppercase tracking-wider px-1">Tavsiya etilganlar</h3>
        
        <div className="flex flex-col gap-3">
          {filteredFeatured.length > 0 ? (
            filteredFeatured.map((service) => (
              <div
                key={service._id}
                onClick={() => openServiceDetails(service)}
                className="p-4 bg-white border border-gray-100 hover:border-brand-orange/10 rounded-2xl flex items-center justify-between shadow-sm hover:shadow-md transition-all duration-300 cursor-pointer active:scale-[0.99] relative"
              >
                <div className="flex gap-3 items-center">
                  {/* Avatar */}
                  <div className="relative">
                    <img
                      src={service.photo || 'https://images.unsplash.com/photo-1540569014015-19a7be504e3a?w=150'}
                      alt={service.name}
                      className="w-14 h-14 rounded-2xl object-cover border border-gray-100 shadow-sm"
                    />
                    <span className="absolute bottom-0 right-0 bg-white rounded-full p-0.5 shadow-sm border border-gray-100">
                      <ShieldCheck className="w-3.5 h-3.5 text-brand-orange fill-brand-orangeLight" />
                    </span>
                    {/* Rating Badge */}
                    <span className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 px-1 py-0.5 rounded-md bg-amber-500 text-white text-[8px] font-bold tracking-wider shadow-sm flex items-center gap-0.5">
                      <Star className="w-2 h-2 fill-white stroke-none" />
                      {service.rating ? service.rating.toFixed(1) : '5.0'}
                    </span>
                  </div>

                  <div className="flex flex-col gap-0.5 pl-1.5">
                    <h4 className="text-xs font-bold text-gray-900 leading-snug truncate max-w-[180px]">{service.name}</h4>
                    <p className="text-[9px] text-gray-400 font-extrabold uppercase tracking-wider">
                      {categoryDisplayNames[service.category?.toLowerCase()] || service.category}
                    </p>
                    <span className="text-[11px] font-bold text-brand-orange mt-1">{service.price || "80 000 so'm"}</span>
                  </div>
                </div>

                {/* Tanlash Action Button */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    openServiceDetails(service);
                  }}
                  className="px-3.5 py-2 bg-brand-orangeLight hover:bg-brand-orange hover:text-white text-brand-orange text-[10px] font-extrabold rounded-xl transition-all duration-200 active:scale-95 cursor-pointer"
                >
                  Batafsil
                </button>
              </div>
            ))
          ) : (
            <div className="p-8 text-center text-xs text-gray-400 bg-white border border-gray-100 rounded-2xl">
              Hech qanday tavsiya etilgan usta topilmadi.
            </div>
          )}
        </div>
      </div>

      {/* Service Details Modal */}
      <Modal
        isOpen={isDetailOpen}
        onClose={() => setIsDetailOpen(false)}
        title="Xizmat tafsilotlari"
      >
        {selectedService && (
          <div className="flex flex-col gap-5 select-none">
            {/* Main Header inside modal */}
            <div className="flex items-start gap-4">
              <img 
                src={selectedService.photo || 'https://images.unsplash.com/photo-1540569014015-19a7be504e3a?w=200'} 
                alt={selectedService.name} 
                className="w-20 h-20 rounded-2xl object-cover border border-gray-100 shadow-sm"
              />
              <div className="flex-1 min-w-0">
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-brand-orangeLight text-brand-orange text-[9px] font-black uppercase tracking-wider">
                  {categoryDisplayNames[selectedService.category?.toLowerCase()] || selectedService.category}
                </span>
                <h3 className="text-sm font-extrabold text-gray-900 mt-1 leading-snug">
                  {selectedService.name}
                </h3>
                
                <div className="flex items-center gap-3.5 mt-2">
                  <div className="flex items-center gap-0.5 text-xs text-amber-500 font-extrabold">
                    <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                    <span>{selectedService.rating ? selectedService.rating.toFixed(1) : '5.0'}</span>
                  </div>
                  <div className="flex items-center gap-1 text-[10px] text-gray-400 font-bold uppercase tracking-wider">
                    <Clock className="w-3.5 h-3.5 text-gray-400" />
                    <span>{selectedService.experience} yil tajriba</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Details List */}
            <div className="grid grid-cols-2 gap-3 bg-gray-50/50 p-4 rounded-2xl border border-gray-100">
              <div className="flex flex-col gap-0.5">
                <span className="text-[9px] text-gray-400 font-extrabold uppercase tracking-widest">Hudud</span>
                <div className="flex items-center gap-1 text-xs text-gray-800 font-bold mt-0.5">
                  <MapPin className="w-3.5 h-3.5 text-rose-500" />
                  <span>{selectedService.region.replace('Toshkent, ', '').replace('Toshkent sh., ', '')}</span>
                </div>
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="text-[9px] text-gray-400 font-extrabold uppercase tracking-widest">Boshlang'ich narx</span>
                <span className="text-xs text-brand-orange font-extrabold mt-0.5">
                  {selectedService.price || "80 000 so'm"}
                </span>
              </div>
            </div>

            {/* Description */}
            <div className="flex flex-col gap-1.5">
              <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Xizmat tavsifi</h4>
              <p className="text-xs text-gray-600 leading-relaxed font-semibold bg-gray-50/30 p-3 rounded-xl border border-gray-100/50">
                {selectedService.description || "Ushbu xizmat ko'rsatuvchi usta o'z faoliyati haqida batafsil ma'lumot qoldirmagan. Bog'lanish orqali barcha savollaringizga javob olishingiz mumkin."}
              </p>
            </div>

            {/* CTA Contact Buttons */}
            <div className="flex gap-2.5 pt-2 border-t border-gray-100">
              <a
                href={`https://t.me/${selectedService.telegram?.replace('@', '')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 py-3 px-4 bg-sky-50 hover:bg-sky-100 border border-sky-100/50 text-sky-600 text-xs font-extrabold rounded-2xl transition-all duration-200 active:scale-95 flex items-center justify-center gap-1.5"
              >
                <MessageSquare className="w-4 h-4 fill-sky-500/10" />
                Telegram
              </a>
              <a
                href={`tel:${selectedService.phone}`}
                className="flex-1 py-3 px-4 bg-brand-orange hover:bg-brand-orangeHover text-white text-xs font-extrabold rounded-2xl shadow-md shadow-orange-500/10 transition-all duration-200 active:scale-95 flex items-center justify-center gap-1.5"
              >
                <Phone className="w-4 h-4" />
                Qo'ng'iroq qilish
              </a>
            </div>
          </div>
        )}
      </Modal>

    </div>
  );
};

export default Home;
