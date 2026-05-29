import React from 'react';
import { Phone, Send, Star, MapPin, Briefcase, Trash2, Edit } from 'lucide-react';

const ServiceCard = ({ service, isAdmin = false, onEdit, onDelete }) => {
  const { name, phone, telegram, region, experience, photo, rating } = service;
  const tgUsername = telegram.replace('@', '');

  // Neon visual gradient combinations
  const gradients = [
    'from-cyan-500 to-blue-600',
    'from-purple-500 to-indigo-600',
    'from-emerald-500 to-teal-600',
    'from-amber-500 to-orange-600',
    'from-rose-500 to-pink-600',
  ];
  const gradientIdx = name.length % gradients.length;
  const selectedGradient = gradients[gradientIdx];

  return (
    <div className="cyber-glass rounded-2xl p-5 hover:border-cyan-500/20 transition-all duration-300 flex flex-col justify-between shadow-2xl relative group">
      
      {/* Dynamic top edge accent stripe */}
      <div className="absolute top-0 left-0 w-full h-[1.5px] bg-gradient-to-r from-transparent via-cyan-500/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

      <div>
        {/* Profile header details */}
        <div className="flex gap-4.5 items-center">
          {photo ? (
            <img
              src={photo}
              alt={name}
              className="w-12 h-12 rounded-xl object-cover border border-white/10 shadow-[0_0_15px_rgba(255,255,255,0.05)]"
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = '';
              }}
            />
          ) : (
            <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${selectedGradient} text-black flex items-center justify-center text-sm font-black shadow-[0_0_20px_rgba(6,182,212,0.1)] select-none uppercase`}>
              {name.split(' ').map(n => n[0]).join('').substring(0, 2)}
            </div>
          )}

          <div className="flex-1 min-w-0">
            <h3 className="font-extrabold text-white text-base tracking-tight truncate group-hover:text-cyan-400 transition-colors">
              {name}
            </h3>
            
            {/* High contrast star rating bar */}
            <div className="flex items-center gap-1.5 mt-1 select-none">
              <div className="flex text-cyan-400">
                {[...Array(5)].map((_, i) => (
                  <Star 
                    key={i} 
                    className={`w-3.5 h-3.5 ${i < Math.floor(rating) ? 'fill-cyan-400 text-cyan-400' : 'text-zinc-800'}`} 
                  />
                ))}
              </div>
              <span className="text-[10px] font-black text-cyan-400/90 bg-cyan-500/5 px-2 py-0.5 rounded border border-cyan-500/10 tracking-widest">
                {rating.toFixed(1)}
              </span>
            </div>
          </div>
        </div>

        {/* Cyber Capsule Badges */}
        <div className="mt-4 flex flex-wrap gap-2">
          <div className="flex items-center gap-1 px-3 py-1 rounded-xl bg-white/5 text-zinc-300 text-[10px] font-bold border border-white/5 tracking-wider uppercase">
            <Briefcase className="w-3.5 h-3.5 text-cyan-400" />
            <span>{experience} yil tajriba</span>
          </div>

          <div className="flex items-center gap-1 px-3 py-1 rounded-xl bg-white/5 text-zinc-300 text-[10px] font-bold border border-white/5 tracking-wider uppercase">
            <MapPin className="w-3.5 h-3.5 text-pink-400" />
            <span>{region}</span>
          </div>
        </div>
      </div>

      {/* Cyber Call / Telegram Action capsule pill row */}
      <div className="mt-5 pt-4 border-t border-white/5 flex gap-2.5">
        {isAdmin ? (
          <div className="flex w-full gap-2 justify-between">
            <button
              onClick={() => onEdit(service)}
              className="flex-1 py-2.5 px-3 bg-white/5 hover:bg-white/10 text-white rounded-xl text-[10px] font-black uppercase tracking-widest transition-all border border-white/5 flex items-center justify-center gap-1.5 active:scale-95 cursor-pointer"
            >
              <Edit className="w-3.5 h-3.5" />
              Tahrirlash
            </button>
            <button
              onClick={() => onDelete(service._id)}
              className="py-2.5 px-3 bg-pink-500/10 hover:bg-pink-500/20 text-pink-400 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all border border-pink-500/15 flex items-center justify-center gap-1.5 active:scale-95 cursor-pointer"
              title="O'chirish"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <>
            <a
              href={`tel:${phone}`}
              className="flex-1 py-3 px-3 bg-white/5 hover:bg-white/10 border border-white/5 text-white rounded-xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center justify-center gap-1.5 active:scale-95 text-center"
            >
              <Phone className="w-3.5 h-3.5 text-zinc-400" />
              Qo'ng'iroq
            </a>
            <a
              href={`https://t.me/${tgUsername}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 py-3 px-3 bg-cyan-500 hover:bg-cyan-600 text-black rounded-xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center justify-center gap-1.5 active:scale-95 shadow-[0_0_20px_rgba(6,182,212,0.2)] hover:shadow-[0_0_30px_rgba(6,182,212,0.4)] text-center"
            >
              <Send className="w-3.5 h-3.5" />
              Telegram
            </a>
          </>
        )}
      </div>
    </div>
  );
};

export default ServiceCard;
