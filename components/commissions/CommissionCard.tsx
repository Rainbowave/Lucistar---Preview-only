import React from 'react';
import { Star, Clock, MessageSquare } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Commission } from '../../services/commissionsService';

interface CommissionCardProps {
  commission: Commission;
}

export const CommissionCard: React.FC<CommissionCardProps> = ({ commission }) => {
  const navigate = useNavigate();

  const handleContactOrder = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigate(`/chat?commissionId=${commission.id}`, {
      state: {
        commissionOrder: {
          commissionId: commission.id,
          title: commission.title,
          artist: commission.artist,
          packageTier: 'Standard' as const,
          price: commission.price,
          deliveryTime: commission.deliveryTime,
          image: commission.image,
          requirements: commission.requirements,
        },
      },
    });
  };

  return (
    <div
      onClick={() => navigate(`/commission/${commission.id}`)}
      className="bg-[#17191d] border border-white/10 rounded-[6px] overflow-hidden group cursor-pointer hover:border-[#fb8a55]/60 transition-colors relative"
    >
      <div className="relative h-48 overflow-hidden bg-[#121316]">
        <img
          src={commission.image}
          alt={commission.title}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute top-2 right-2 bg-black/70 backdrop-blur-md px-2 py-1 rounded-[4px] flex items-center gap-1 text-xs font-bold text-white tabular-nums">
          <Star size={12} className="text-yellow-500 fill-yellow-500" />
          {commission.rating} ({commission.reviews})
        </div>
      </div>
      <div className="p-4">
        <div className="flex items-center gap-2 mb-2.5">
          <img
            src={commission.artist.avatar}
            alt={commission.artist.username}
            referrerPolicy="no-referrer"
            className="w-6 h-6 rounded-[4px] object-cover border border-white/10"
          />
          <span className="text-xs text-gray-300 font-semibold truncate">{commission.artist.username}</span>
        </div>
        <h3 className="text-sm font-black text-white mb-2 line-clamp-2 leading-snug">{commission.title}</h3>
        <div className="flex flex-wrap items-center gap-1.5 mb-3">
          {commission.tags.map((tag) => (
            <span
              key={tag}
              className="text-[10px] bg-white/5 text-gray-300 px-2 py-0.5 rounded-[4px] font-bold uppercase tracking-wider"
            >
              {tag}
            </span>
          ))}
        </div>
        <div className="flex items-center justify-between pt-3 border-t border-white/10 gap-2">
          <div className="flex items-center gap-1 text-xs text-gray-400 tabular-nums">
            <Clock size={13} className="text-[#fb8a55]" /> {commission.deliveryTime}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleContactOrder}
              className="px-2.5 py-1.5 rounded-[5px] bg-white/5 hover:bg-[#fb8a55] hover:text-black text-gray-200 border border-white/10 hover:border-[#fb8a55] text-[10px] font-black uppercase tracking-wider flex items-center gap-1 transition-all cursor-pointer"
              title="Open Chat & Accept Requirements"
            >
              <MessageSquare size={11} /> Contact
            </button>
            <div className="text-base font-black text-white tabular-nums">${commission.price}</div>
          </div>
        </div>
      </div>
    </div>
  );
};
