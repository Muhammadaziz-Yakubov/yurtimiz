import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Camera, User, Phone, Send, MapPin, AlignLeft, Rocket, Lightbulb, CheckCircle2, AlertTriangle, Loader2, DollarSign, Award } from 'lucide-react';
import confetti from 'canvas-confetti';

const API_BASE = import.meta.env.VITE_API_BASE_URL || '';

const AddService = ({ user }) => {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  
  const [categories, setCategories] = useState([]);
  
  // Form State
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('+998 ');
  const [telegram, setTelegram] = useState('@');
  const [category, setCategory] = useState('');
  const [region, setRegion] = useState('Toshkent sh., Yunusobod');
  const [experience, setExperience] = useState('3');
  const [description, setDescription] = useState('');
  const [photo, setPhoto] = useState('');
  const [price, setPrice] = useState('80 000 so\'m');
  const [telegramChatId, setTelegramChatId] = useState('');
  
  // States for uploading image
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchCategories();

    if (user) {
      setName(user.name);
      setPhone(user.phone);
      setTelegramChatId(String(user.chatId));
      
      // Attempt to get Telegram username if inside Telegram
      if (window.Telegram && window.Telegram.WebApp) {
        const tgUser = window.Telegram.WebApp.initDataUnsafe?.user;
        if (tgUser && tgUser.username) {
          setTelegram(`@${tgUser.username}`);
        }
      }
    }
  }, [user]);

  const fetchCategories = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/categories`);
      const json = await res.json();
      if (json.success) {
        setCategories(json.data);
        if (json.data.length > 0) {
          setCategory(json.data[0].slug);
        }
      }
    } catch (err) {
      console.error(err);
      const fallbacks = [
        { name: 'Elektrik', slug: 'elektrik' },
        { name: 'Santexnik', slug: 'santexnik' },
        { name: 'Telefon ustasi', slug: 'telefon-ustasi' },
        { name: 'Kompyuter', slug: 'kompyuter-ustasi' },
        { name: 'Konditsioner', slug: 'konditsioner-ustasi' }
      ];
      setCategories(fallbacks);
      setCategory(fallbacks[0].slug);
    }
  };

  const handlePhotoAreaClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      alert("Rasm hajmi juda katta! 5MB dan kam hajmdagi rasm yuklang.");
      return;
    }

    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onloadend = async () => {
      const base64Image = reader.result;
      
      try {
        setUploadingPhoto(true);
        setError('');
        
        const res = await fetch(`${API_BASE}/api/upload`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ image: base64Image })
        });

        const json = await res.json();

        if (res.ok && json.success) {
          setPhoto(json.url);
        } else {
          throw new Error(json.message || "Rasm yuklashda xatolik yuz berdi");
        }
      } catch (err) {
        console.error(err);
        setError("Rasm yuklashda xatolik: " + err.message);
      } finally {
        setUploadingPhoto(false);
      }
    };
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !phone || !telegram || !category || !region) {
      setError('Iltimos, barcha majburiy maydonlarni to\'ldiring!');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const payload = {
        name,
        phone,
        telegram,
        region,
        experience: Number(experience),
        category,
        photo,
        description,
        rating: 5.0,
        telegramChatId,
        price
      };

      const res = await fetch(`${API_BASE}/api/services`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      const json = await res.json();

      if (res.ok && json.success) {
        setSuccess(true);
        confetti({
          particleCount: 150,
          spread: 80,
          origin: { y: 0.6 }
        });
        
        setName('');
        setPhone('+998 ');
        setTelegram('@');
        setDescription('');
        setPhoto('');
      } else {
        throw new Error(json.message || 'Xatolik yuz berdi');
      }
    } catch (err) {
      console.error(err);
      setError(err.message || 'Serverga yuborishda muammo bo\'ldi.');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="max-w-md mx-auto px-5 py-16 flex flex-col items-center text-center gap-6 animate-fade-in-up">
        <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center border-2 border-white shadow-md">
          <CheckCircle2 className="w-10 h-10" />
        </div>
        <div className="flex flex-col gap-2">
          <h2 className="text-lg font-extrabold text-gray-900">Muvaffaqiyatli qo'shildi!</h2>
          <p className="text-xs text-gray-500 max-w-[280px] leading-relaxed font-semibold">
            Sizning xizmat e'loningiz ro'yxatga olindi va tasdiqlandi. Platformada real vaqtda faollashtirildi! 🎉
          </p>
        </div>
        <button
          onClick={() => {
            setSuccess(false);
            navigate('/');
          }}
          className="px-6 py-3.5 bg-brand-orange hover:bg-brand-orangeHover text-white text-xs font-bold uppercase tracking-wider rounded-2xl transition-all shadow-md active:scale-95 cursor-pointer"
        >
          Bosh sahifaga qaytish
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto px-4 py-6 flex flex-col gap-5 select-none animate-fade-in-up">
      
      {/* Title */}
      <div className="px-1">
        <h2 className="text-xl font-extrabold text-gray-900 tracking-tight">
          Xizmat qo'shish
        </h2>
        <p className="text-xs text-gray-500 mt-1 leading-relaxed font-medium">
          O'z xizmatlaringizni qo'shing va yangi mijozlarga ega bo'ling.
        </p>
      </div>

      {/* Errors */}
      {error && (
        <div className="p-3.5 bg-red-50 border border-red-100 rounded-xl text-red-600 text-xs font-semibold flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        
        {/* Hidden File Picker */}
        <input 
          type="file" 
          ref={fileInputRef} 
          onChange={handleFileChange} 
          accept="image/*" 
          className="hidden" 
        />

        {/* Photo Upload area */}
        <div 
          onClick={handlePhotoAreaClick}
          className="w-full h-36 rounded-3xl border-2 border-dashed border-gray-200 hover:border-brand-orange/60 bg-white hover:bg-gray-50 flex flex-col items-center justify-center gap-2 cursor-pointer transition-all duration-200 group relative overflow-hidden shadow-sm"
        >
          {uploadingPhoto ? (
            <div className="flex flex-col items-center gap-2">
              <Loader2 className="w-8 h-8 animate-spin text-brand-orange" />
              <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Rasm yuklanmoqda...</span>
            </div>
          ) : photo ? (
            <>
              <img src={photo} alt="Service Logo" className="w-full h-full rounded-3xl object-cover" />
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 text-white">
                <Camera className="w-5 h-5" />
                <span className="text-xs font-bold uppercase tracking-wider">Rasmni o'zgartirish</span>
              </div>
            </>
          ) : (
            <>
              <div className="w-10 h-10 rounded-full bg-gray-100 text-gray-400 group-hover:text-brand-orange group-hover:bg-brand-orangeLight flex items-center justify-center border border-gray-100/50 shadow-sm transition-all">
                <Camera className="w-4.5 h-4.5" />
              </div>
              <span className="text-xs font-bold text-gray-500 group-hover:text-brand-orange transition-colors">Xizmat yoki usta rasmini yuklash</span>
            </>
          )}
        </div>

        {/* Xizmat ko'rsatuvchi / Usta nomi */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-bold text-gray-700 pl-1">Xizmat nomi (yoki Usta ismi)</label>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
              <User className="w-4 h-4 text-gray-400" />
            </span>
            <input
              type="text"
              required
              placeholder="Masalan: Professional Santexnik Alisher yoki Smart Clima Servis"
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={loading || uploadingPhoto}
              className="w-full pl-10 pr-4 py-3 rounded-2xl bg-white border border-gray-200 focus:border-brand-orange focus:ring-4 focus:ring-brand-orange/5 focus:outline-none text-gray-800 text-xs font-semibold transition-all shadow-sm"
            />
          </div>
        </div>

        {/* Telefon raqami */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-bold text-gray-700 pl-1">Telefon raqami</label>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
              <Phone className="w-4 h-4 text-gray-400" />
            </span>
            <input
              type="text"
              required
              placeholder="+998 90 123 45 67"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              disabled={loading || uploadingPhoto}
              className="w-full pl-10 pr-4 py-3 rounded-2xl bg-white border border-gray-200 focus:border-brand-orange focus:ring-4 focus:ring-brand-orange/5 focus:outline-none text-gray-800 text-xs font-semibold transition-all shadow-sm"
            />
          </div>
        </div>

        {/* Telegram username */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-bold text-gray-700 pl-1">Telegram username</label>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
              <Send className="w-4 h-4 text-gray-400" />
            </span>
            <input
              type="text"
              required
              placeholder="@username"
              value={telegram}
              onChange={(e) => setTelegram(e.target.value)}
              disabled={loading || uploadingPhoto}
              className="w-full pl-10 pr-4 py-3 rounded-2xl bg-white border border-gray-200 focus:border-brand-orange focus:ring-4 focus:ring-brand-orange/5 focus:outline-none text-gray-800 text-xs font-semibold transition-all shadow-sm"
            />
          </div>
        </div>

        {/* Category & Experience Grid */}
        <div className="grid grid-cols-2 gap-3">
          {/* Category Dropdown */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-gray-700 pl-1">Kategoriya</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              disabled={loading || uploadingPhoto}
              className="w-full px-3 py-3 rounded-2xl bg-white border border-gray-200 focus:border-brand-orange focus:outline-none text-gray-800 text-xs font-semibold transition-all shadow-sm"
            >
              <option value="" disabled>Tanlang</option>
              {categories.map(cat => (
                <option key={cat.slug} value={cat.slug}>{cat.name}</option>
              ))}
            </select>
          </div>

          {/* Experience */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-gray-700 pl-1">Ish tajribasi (Yil)</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Award className="w-4 h-4 text-gray-400" />
              </span>
              <input
                type="number"
                required
                min="0"
                placeholder="Masalan: 5"
                value={experience}
                onChange={(e) => setExperience(e.target.value)}
                disabled={loading || uploadingPhoto}
                className="w-full pl-9 pr-3 py-3 rounded-2xl bg-white border border-gray-200 focus:border-brand-orange focus:ring-4 focus:ring-brand-orange/5 focus:outline-none text-gray-800 text-xs font-semibold transition-all shadow-sm"
              />
            </div>
          </div>
        </div>

        {/* Narx */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-bold text-gray-700 pl-1">Xizmat boshlang'ich narxi</label>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
              <DollarSign className="w-4 h-4 text-gray-400" />
            </span>
            <input
              type="text"
              required
              placeholder="Masalan: 80 000 so'm"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              disabled={loading || uploadingPhoto}
              className="w-full pl-10 pr-4 py-3 rounded-2xl bg-white border border-gray-200 focus:border-brand-orange focus:ring-4 focus:ring-brand-orange/5 focus:outline-none text-gray-800 text-xs font-semibold transition-all shadow-sm"
            />
          </div>
        </div>

        {/* Manzil */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-bold text-gray-700 pl-1">Manzil</label>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
              <MapPin className="w-4 h-4 text-gray-400" />
            </span>
            <input
              type="text"
              required
              placeholder="Toshkent sh., Yunusobod"
              value={region}
              onChange={(e) => setRegion(e.target.value)}
              disabled={loading || uploadingPhoto}
              className="w-full pl-10 pr-4 py-3 rounded-2xl bg-white border border-gray-200 focus:border-brand-orange focus:ring-4 focus:ring-brand-orange/5 focus:outline-none text-gray-800 text-xs font-semibold transition-all shadow-sm"
            />
          </div>
        </div>

        {/* Tavsif */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-bold text-gray-700 pl-1">Batafsil tavsif</label>
          <div className="relative">
            <span className="absolute top-3 left-3.5 pointer-events-none">
              <AlignLeft className="w-4 h-4 text-gray-400" />
            </span>
            <textarea
              placeholder="Xizmat haqida batafsil ma'lumot qoldiring (Masalan: qanday ishlarni bajarasiz, kafolat berasizmi va boshqalar)..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              disabled={loading || uploadingPhoto}
              rows={4}
              className="w-full pl-10 pr-4 py-3 rounded-2xl bg-white border border-gray-200 focus:border-brand-orange focus:ring-4 focus:ring-brand-orange/5 focus:outline-none text-gray-800 text-xs font-semibold transition-all shadow-sm resize-none"
            />
          </div>
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={loading || uploadingPhoto}
          className="w-full py-4 mt-2 bg-brand-orange hover:bg-brand-orangeHover disabled:bg-gray-300 text-white rounded-2xl text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-2 active:scale-95 shadow-md shadow-orange-500/10 cursor-pointer"
        >
          {loading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Rocket className="w-4 h-4" />
          )}
          <span>E'lonni joylashtirish</span>
        </button>

      </form>

      {/* Suggestion notice */}
      <div className="bg-brand-orangeLight border border-orange-100 rounded-2xl p-4 flex gap-3 items-start select-none">
        <Lightbulb className="w-4.5 h-4.5 text-brand-orange shrink-0 mt-0.5" />
        <div className="flex flex-col gap-0.5">
          <p className="text-[10px] text-gray-500 leading-relaxed font-semibold">
            Xizmat tavsifini va bajaradigan ishlaringizni qanchalik aniq yozsangiz, mijozlar sizga shunchalik tezroq murojaat qilishadi.
          </p>
        </div>
      </div>

    </div>
  );
};

export default AddService;
