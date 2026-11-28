import React from 'react';
import { Coins, Sparkles, Check, Crown, Star } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { User } from '../types';

interface SidebarUserCardProps {
    user: User;
}

export const SidebarUserCard: React.FC<SidebarUserCardProps> = ({ user }) => {
    const navigate = useNavigate();

    return (
        <div className="p-3.5 border-b border-white/10 bg-[#0b0c10] relative overflow-hidden group/container">
            <div className="absolute top-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-[#fb8a55] via-pink-500 to-transparent opacity-70" />

            <div
                className="flex items-center gap-3 p-2.5 bg-[#12131a] border border-white/10 hover:border-[#fb8a55]/50 rounded-[0.7px] cursor-pointer transition-all mb-2.5"
                onClick={() => navigate(`/profile/${user.username}`)}
            >
                <div className="relative shrink-0">
                    <img
                        src={user.avatarUrl}
                        className="w-11 h-11 rounded-[0.7px] object-cover border border-white/15"
                        alt={user.displayName || user.username}
                    />
                    <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-emerald-500 border border-[#12131a] rounded-[0.7px]" />
                    {user.isVerified && (
                        <div className="absolute -top-1 -right-1 bg-brand-second text-white p-0.5 rounded-[0.7px] shadow-lg">
                            <Check size={8} strokeWidth={4} />
                        </div>
                    )}
                </div>
                <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1.5">
                        <h4 className={`font-black text-xs truncate uppercase tracking-tight ${user.isLuciStarPremium ? 'text-transparent bg-clip-text bg-gradient-to-r from-brand-400 to-purple-500' : user.isLuciStar ? 'text-brand-400' : 'text-white'}`}>
                            {user.displayName}
                        </h4>
                        <span className="text-[8px] font-black text-gray-200 bg-white/[0.08] border border-white/10 px-1.5 py-0.5 rounded-[0.7px] tabular-nums shrink-0">
                            LVL {user.level || 42}
                        </span>
                    </div>
                    <div className="flex items-center gap-1.5 mt-1">
                        <p className="text-[10px] text-gray-400 font-medium truncate">@{user.username}</p>
                        {user.isLuciStarPremium && <Crown size={10} className="text-yellow-500 shrink-0" fill="currentColor" />}
                        {user.isLuciStar && <Star size={10} className="text-slate-300 shrink-0" fill="currentColor" />}
                    </div>
                </div>
            </div>

            <div
                className="bg-[#12131a] border border-white/10 hover:border-[#fb8a55]/40 px-3 py-2 rounded-[0.7px] flex justify-between items-center cursor-pointer transition-colors"
                onClick={() => navigate('/points')}
            >
                <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Wallet Balance</span>
                <span className="text-xs font-black text-[#fb8a55] tabular-nums flex items-center gap-1">
                    <Coins size={12} />
                    {(user.walletBalance || 0).toLocaleString()} LSC
                </span>
            </div>
        </div>
    );
};
