import React from 'react';
import { Sparkles, ArrowRight, Flame, Trophy, Star, Users } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { getShatterAvatar, getShatterImage } from '../utils/shatterMedia';

interface SectionBannerProps {
  title: string;
  subtitle?: string;
  bannerImage?: string;
  trendingItems?: any[];
  topUsers?: any[];
}

export const SectionBannerWithTrendingCards: React.FC<SectionBannerProps> = ({
  title,
  subtitle = 'Discover high-fidelity creative expressions & top-voted assets',
  bannerImage = getShatterImage('banner_casino_1'),
  trendingItems = [],
  topUsers = []
}) => {
  const navigate = useNavigate();

  const defaultTrending = trendingItems.length > 0 ? trendingItems.slice(0, 3) : [
    { id: 't1', title: 'Cyber Pulse Relic', image: getShatterImage(1), price: '120 LSC' },
    { id: 't2', title: 'Neural Matrix Aura', image: getShatterImage(2), price: '250 LSC' },
    { id: 't3', title: 'Celestial Crown', image: getShatterImage(3), price: '450 LSC' },
  ];

  const defaultUsers = topUsers.length > 0 ? topUsers.slice(0, 4) : [
    { id: 'u1', name: 'Sarah Noir', username: 'sarahnoir', role: 'Elite Creator', avatar: getShatterAvatar('u1'), score: '99.4%' },
    { id: 'u2', name: 'Neon Rider', username: 'neonrider', role: 'Visual Alchemist', avatar: getShatterAvatar('u2'), score: '98.1%' },
    { id: 'u3', name: 'Velvet Circle', username: 'velvetcircle', role: 'Curator', avatar: getShatterAvatar('u3'), score: '97.5%' },
    { id: 'u4', name: 'Gamer Pro', username: 'gamerpro', role: 'Arcade Master', avatar: getShatterAvatar('u4'), score: '96.8%' },
  ];

  return (
    <div className="w-full mb-12">
      {/* 1. Casino / Game Style Promo Banner */}
      <div className="relative w-full h-[220px] md:h-[260px] rounded-2xl overflow-hidden border border-white/10 shadow-2xl bg-[#14151b] group">
        <img 
          src={bannerImage} 
          referrerPolicy="no-referrer" 
          className="w-full h-full object-cover opacity-60 group-hover:scale-105 transition-transform duration-700" 
          alt="Banner" 
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/50 to-transparent flex flex-col justify-center px-8 md:px-12">
          <div className="flex items-center gap-2 mb-2">
            <span className="px-2.5 py-1 rounded-md bg-brand-500 text-white text-[9px] font-black uppercase tracking-widest flex items-center gap-1 shadow-lg">
              <Sparkles size={10} /> Trending Section
            </span>
            <span className="text-[10px] font-bold text-gray-300 uppercase tracking-wider">Verified Network Feed</span>
          </div>
          <h1 className="text-3xl md:text-5xl font-black text-white uppercase tracking-tighter drop-shadow-md mb-2">
            {title}
          </h1>
          <p className="text-gray-300 text-xs md:text-sm font-medium max-w-xl drop-shadow mb-6">
            {subtitle}
          </p>
          <div>
            <button 
              onClick={() => navigate('/explore')}
              className="px-6 py-2.5 bg-white text-black font-black text-xs uppercase tracking-widest rounded-xl hover:bg-brand-500 hover:text-white transition-all shadow-xl flex items-center gap-2"
            >
              Explore All <ArrowRight size={14} />
            </button>
          </div>
        </div>

        {/* Trending Cards Overlapping Half-in / Half-out at Bottom of Banner */}
        <div className="absolute bottom-0 left-0 right-0 px-6 translate-y-1/2 z-20 hidden md:block">
          <div className="grid grid-cols-3 gap-4 max-w-3xl">
            {defaultTrending.map((item, idx) => (
              <div 
                key={item.id || idx}
                onClick={() => navigate('/explore')}
                className="bg-dark-900 border border-white/15 rounded-xl p-3 shadow-2xl flex items-center gap-3 cursor-pointer hover:border-brand-500 hover:scale-105 transition-all group/card"
              >
                <div className="w-14 h-14 rounded-lg overflow-hidden shrink-0 border border-white/10">
                  <img src={item.image || item.thumbnailUrl} className="w-full h-full object-cover group-hover/card:scale-110 transition-transform" alt="" />
                </div>
                <div className="min-w-0 flex-1">
                  <span className="text-[8px] font-black text-brand-500 uppercase tracking-widest flex items-center gap-1">
                    <Flame size={9} /> Top #{idx + 1}
                  </span>
                  <h4 className="text-xs font-black text-white uppercase truncate tracking-tight">{item.title || item.name}</h4>
                  <span className="text-[10px] font-bold text-yellow-400 tabular-nums">{item.price || '100 LSC'}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Spacer for overlapping cards on desktop */}
      <div className="h-10 md:h-14"></div>

      {/* 2. Beneath Banner: Rectangle Container with 4 Top User Search Rectangles */}
      <div className="mt-4 px-2 md:px-0">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Users size={16} className="text-brand-500" />
            <h3 className="text-xs font-black text-white uppercase tracking-wider">Top Creators Based On Search</h3>
          </div>
          <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Live Ranking</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {defaultUsers.map((user, index) => (
            <div 
              key={user.id || index}
              onClick={() => navigate(`/profile/${user.username}`)}
              className="bg-dark-900/90 border border-white/10 hover:border-brand-500/50 rounded-xl p-4 cursor-pointer transition-all flex items-center gap-3.5 group shadow-lg"
            >
              <div className="relative shrink-0">
                <img src={user.avatar} className="w-12 h-12 rounded-xl object-cover border border-white/20 group-hover:scale-105 transition-transform" alt={user.name} />
                <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-brand-500 rounded-full flex items-center justify-center text-[9px] font-black text-white border border-dark-900">
                  #{index + 1}
                </div>
              </div>
              <div className="min-w-0 flex-1">
                <h4 className="text-xs font-black text-white uppercase tracking-tight truncate group-hover:text-brand-500 transition-colors">{user.name}</h4>
                <p className="text-[10px] text-gray-400 font-medium truncate">@{user.username}</p>
                <div className="flex items-center justify-between mt-1">
                  <span className="text-[9px] font-bold text-gray-500 uppercase tracking-wider">{user.role}</span>
                  <span className="text-[9px] font-black text-emerald-400 tabular-nums">{user.score} match</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
