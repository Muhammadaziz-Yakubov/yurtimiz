import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Search, MapPin, SlidersHorizontal, ArrowLeft, Send, Phone, ShieldCheck, Star, AlertCircle, Clock, MessageSquare } from 'lucide-react';
import Modal from '../components/Modal';

const API_BASE = import.meta.env.VITE_API_BASE_URL || '';

const CategoryPage = () => {
  const { categorySlug } = useParams();
  const navigate = useNavigate();
  
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRegion, setSelectedRegion] = useState('Hammasi');
  const [availableRegions, setAvailableRegions] = useState([]);
  const [categoryName, setCategoryName] = useState('');

  // Details Modal State
  const [selectedService, setSelectedService] = useState(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);

  useEffect(() => {
    fetchServices();
  }, [categorySlug]);

  const fetchServices = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${API_BASE}/api/services/${categorySlug}`);
      const json = await res.json();

      if (json.success) {
        setServices(json.data);
        
        // Extract available regions
        const regions = [...new Set(json.data.map(item => item.region.replace('Toshkent, ', '').replace('Toshkent sh., ', '')))].filter(Boolean);
        setAvailableRegions(regions);
      } else {
        throw new Error();
      }
    } catch (err) {
      console.error(err);
      const fallbackDatabase = {
        'elektrik': [
          { _id: 'e1', name: 'Rustam Jalilov', phone: '+998901234567', telegram: '@rustam_elektrik', region: 'Chilonzor', experience: 8, category: 'elektrik', photo: 'https://images.unsplash.com/photo-1540569014015-19a7be504e3a?w=150', rating: 4.9, description: 'Rozetka, lyustra, montaj va barcha turdagi elektr tarmoqlarini professional ta\'mirlash xizmatlari. Kafolatlangan sifat.' },
          { _id: 'e2', name: 'Alisher Umarov', phone: '+998931112233', telegram: '@alisher_u', region: 'Yunusobod', experience: 5, category: 'elektrik', photo: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=150', rating: 4.7, description: 'Bino va xonadonlar uchun elektr montaj xizmatlari. Qisqa tutashuvlarni aniqlash va bartaraf etish.' }
        ],
        'santexnik': [
          { _id: 's1', name: 'Anvar Ergashev', phone: '+998946789012', telegram: '@anvar_santexnik', region: 'Chilonzor', experience: 15, category: 'santexnik', photo: 'https://images.unsplash.com/photo-1540569014015-19a7be504e3a?w=150', rating: 4.9, description: 'Santexnika va isitish tizimlari ustasi. 15 yillik tajriba. Barcha turdagi quvurlarni o\'rnatish va ta\'mirlash.' },
          { _id: 's2', name: 'Jaloliddin Rustamov', phone: '+998993334455', telegram: '@jaloliddin_r', region: 'Yunusobod', experience: 7, category: 'santexnik', photo: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=150', rating: 4.7, description: 'Suv nasoslari va filtrlarini o\'rnatish. Sifatli va tezkor xizmat ko\'rsatish. Kafolat beriladi.' }
        ],
        'telefon-ustasi': [
          { _id: 't1', name: 'Bobur Sobirov', phone: '+998904567890', telegram: '@bobur_fix', region: 'Yunusobod', experience: 7, category: 'telefon-ustasi', photo: 'https://images.unsplash.com/photo-1540569014015-19a7be504e3a?w=150', rating: 5.0, description: 'iPhone va Android telefonlarini professional ta\'mirlash. Ekran, batareya almashtirish, dasturiy ta\'minot.' },
          { _id: 't2', name: 'Farhod Rahimov', phone: '+998952223344', telegram: '@farhod_phone', region: 'Chilonzor', experience: 3, category: 'telefon-ustasi', photo: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=150', rating: 4.5, description: 'Zaryadlash muammolari, dinamik, kamera ta\'miri. Tezkor va sifatli xizmat.' }
        ],
        'kompyuter-ustasi': [
          { _id: 'c1', name: 'Sanjar G\'ofurov', phone: '+998912345678', telegram: '@sanjar_it', region: 'Yunusobod', experience: 9, category: 'kompyuter-ustasi', photo: 'https://images.unsplash.com/photo-1540569014015-19a7be504e3a?w=150', rating: 4.9, description: 'Kompyuter va noutbuklarni ta\'mirlash, Windows o\'rnatish, antivirus o\'rnatish va tozalash xizmati.' },
          { _id: 'c2', name: 'Elyor Tojiyev', phone: '+998977778899', telegram: '@elyor_comp', region: 'Chilonzor', experience: 5, category: 'kompyuter-ustasi', photo: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=150', rating: 4.8, description: 'Plata ta\'mirlash, ekran almashtirish, SSD o\'rnatish va tizimni tezlashtirish xizmatlari.' }
        ],
        'konditsioner-ustasi': [
          { _id: 'k1', name: 'Sherzod Xasanov', phone: '+998908889900', telegram: '@sherzod_ac', region: 'Chilonzor', experience: 6, category: 'konditsioner-ustasi', photo: 'https://images.unsplash.com/photo-1540569014015-19a7be504e3a?w=150', rating: 4.7, description: 'Konditsionerlarni tozalash, freon quyish, o\'rnatish va ko\'chirish xizmati kafolat bilan.' },
          { _id: 'k2', name: 'Temur Qosimov', phone: '+998901110022', telegram: '@temur_ref', region: 'Yunusobod', experience: 10, category: 'konditsioner-ustasi', photo: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=150', rating: 4.9, description: 'Barcha rusumdagi konditsionerlarni ta\'mirlash. Qisqa muddatda yuqori sifatli xizmat.' }
        ]
      };
      
      const categoryData = fallbackDatabase[categorySlug.toLowerCase()] || [];
      setServices(categoryData);
      const regions = [...new Set(categoryData.map(item => item.region.replace('Toshkent, ', '').replace('Toshkent sh., ', '')))].filter(Boolean);
      setAvailableRegions(regions);
    } finally {
      setLoading(false);
      const slugTitleMap = {
        'elektrik': 'Elektriklar',
        'santexnik': 'Santexniklar',
        'telefon-ustasi': 'Telefon ustalari',
        'kompyuter-ustasi': 'Kompyuter ustalari',
        'konditsioner-ustasi': 'Konditsioner ustalari'
      };
      setCategoryName(slugTitleMap[categorySlug.toLowerCase()] || 'Ustalar');
    }
  };

  const filteredServices = services.filter(service => {
    const cleanRegion = service.region.replace('Toshkent, ', '').replace('Toshkent sh., ', '');
    const matchesSearch = service.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      service.region.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (service.description || '').toLowerCase().includes(searchQuery.toLowerCase());
    const matchesRegion = selectedRegion === 'Hammasi' || cleanRegion === selectedRegion;
    return matchesSearch && matchesRegion;
  });

  const categoryDisplayNames = {
    'elektrik': 'Elektrik xizmati',
    'santexnik': 'Santexnika xizmati',
    'telefon-ustasi': 'Telefon ta\'mirlash',
    'kompyuter-ustasi': 'Kompyuter ta\'mirlash',
    'konditsioner-ustasi': 'Konditsioner xizmati'
  };

  const openServiceDetails = (service) => {
    setSelectedService(service);
    setIsDetailOpen(true);
  };

  return (
    <div className="max-w-md mx-auto px-4 py-6 flex flex-col gap-5 select-none animate-fade-in-up">
      
      {/* Page Title & Filter Bar Icon */}
      <div className="flex items-center justify-between px-1">
        <h2 className="text-xl font-extrabold text-gray-900 tracking-tight">
          {categoryName}
        </h2>
        <button 
          onClick={() => alert("Filtrlar tez kunda faollashadi.")}
          className="p-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 active:scale-95 transition-all duration-200"
        >
          <SlidersHorizontal className="w-4.5 h-4.5 stroke-[2.2]" />
        </button>
      </div>

      {/* iOS search input bar */}
      <div className="relative">
        <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
          <Search className="w-4 h-4 text-gray-400" />
        </span>
        <input
          type="text"
          placeholder="Usta yoki xizmat qidirish..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-10 pr-4 py-3 rounded-2xl bg-white border border-gray-200 focus:border-brand-orange/40 focus:ring-4 focus:ring-brand-orange/5 focus:outline-none text-gray-800 text-xs font-semibold transition-all shadow-sm"
        />
      </div>

      {/* Horizontal region filter pills scroll bar */}
      <div className="flex items-center gap-2 overflow-x-auto py-2.5 my-1.5 select-none no-scrollbar">
        <button
          onClick={() => setSelectedRegion('Hammasi')}
          className={`px-5 py-2 rounded-full text-xs font-semibold shrink-0 transition-all border ${
            selectedRegion === 'Hammasi'
              ? 'bg-brand-orange border-brand-orange text-white shadow-[0_4px_12px_rgba(255,149,0,0.2)]'
              : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50/80'
          }`}
        >
          Hammasi
        </button>
        {availableRegions.map(reg => (
          <button
            key={reg}
            onClick={() => setSelectedRegion(reg)}
            className={`px-5 py-2 rounded-full text-xs font-semibold shrink-0 transition-all border ${
              selectedRegion === reg
                ? 'bg-brand-orange border-brand-orange text-white shadow-[0_4px_12px_rgba(255,149,0,0.2)]'
                : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50/80'
            }`}
          >
            {reg}
          </button>
        ))}
      </div>

      {/* Statistics Label */}
      <div className="px-1 text-[9px] font-black text-gray-400 uppercase tracking-widest">
        Topildi: {filteredServices.length} ta mutaxassis
      </div>

      {/* Service Providers Cards */}
      <div className="flex flex-col gap-4">
        {loading ? (
          [...Array(2)].map((_, i) => (
            <div key={i} className="h-44 rounded-3xl bg-white border border-gray-100 animate-pulse" />
          ))
        ) : filteredServices.length > 0 ? (
          filteredServices.map(service => {
            const tgUsername = service.telegram.replace('@', '');
            return (
              <div 
                key={service._id}
                onClick={() => openServiceDetails(service)}
                className="p-5 bg-white border border-gray-100 hover:border-brand-orange/15 rounded-3xl flex flex-col justify-between shadow-sm hover:shadow-md transition-all duration-300 relative group cursor-pointer"
              >
                <div>
                  {/* Profile details */}
                  <div className="flex gap-3.5 items-center">
                    <div className="relative">
                      <img
                        src={service.photo || 'https://images.unsplash.com/photo-1540569014015-19a7be504e3a?w=150'}
                        alt={service.name}
                        className="w-14 h-14 rounded-2xl object-cover border border-gray-100 shadow-sm"
                      />
                      <span className="absolute bottom-0 right-0 bg-white rounded-full p-0.5 shadow-sm border border-gray-100">
                        <ShieldCheck className="w-3.5 h-3.5 text-brand-orange fill-brand-orangeLight" />
                      </span>
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <h4 className="text-sm font-extrabold text-gray-900 leading-snug truncate max-w-[180px]">
                          {service.name}
                        </h4>
                        
                        {/* Rating Display on the right */}
                        <div className="flex items-center gap-1 select-none">
                          <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                          <span className="text-[11px] font-black text-gray-800">
                            {service.rating ? service.rating.toFixed(1) : '5.0'}
                          </span>
                        </div>
                      </div>

                      {/* Location MapPin text */}
                      <div className="flex items-center gap-1 text-[10px] font-bold text-gray-400 mt-1 uppercase tracking-wider">
                        <MapPin className="w-3.5 h-3.5 text-rose-500" />
                        <span>Toshkent, {service.region.replace('Toshkent, ', '').replace('Toshkent sh., ', '')}</span>
                      </div>
                    </div>
                  </div>

                  {/* Short Description */}
                  <p className="text-xs text-gray-500 mt-3 leading-relaxed font-semibold line-clamp-2">
                    {service.description || `${service.name} - professional ${categoryName.toLowerCase()} xizmatlarini kafolat bilan bajaradi. Barcha turdagi ta'mirlash xizmatlari.`}
                  </p>
                </div>

                {/* Bottom details & CTA Action Buttons */}
                <div className="mt-5 pt-4 border-t border-gray-100 flex items-center justify-between">
                  <div className="flex flex-col">
                    <span className="text-[9px] text-gray-400 font-extrabold uppercase tracking-wider">Boshlang'ich narx</span>
                    <span className="text-xs font-extrabold text-brand-orange mt-0.5">
                      {service.price || "80 000 so'm"}
                    </span>
                  </div>

                  <div className="flex gap-2">
                    <a
                      href={`https://t.me/${tgUsername}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="p-2.5 bg-sky-50 hover:bg-sky-100 border border-sky-100/50 rounded-xl text-sky-600 transition-all active:scale-95 flex items-center justify-center"
                      title="Telegram"
                    >
                      <Send className="w-4 h-4 fill-sky-500/10" />
                    </a>

                    <a
                      href={`tel:${service.phone}`}
                      onClick={(e) => e.stopPropagation()}
                      className="px-4 py-2.5 bg-brand-orange hover:bg-brand-orangeHover text-white text-[11px] font-extrabold uppercase tracking-wider rounded-xl transition-all active:scale-95 flex items-center gap-1.5 shadow-sm shadow-orange-500/10"
                    >
                      <Phone className="w-3.5 h-3.5" />
                      Qo'ng'iroq
                    </a>
                  </div>
                </div>

              </div>
            );
          })
        ) : (
          <div className="bg-white border border-gray-100 rounded-3xl p-10 text-center select-none shadow-sm">
            <AlertCircle className="w-8 h-8 text-gray-300 mx-auto mb-2" />
            <p className="text-xs font-bold text-gray-500">Ushbu hududda mutaxassis topilmadi.</p>
          </div>
        )}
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

export default CategoryPage;
