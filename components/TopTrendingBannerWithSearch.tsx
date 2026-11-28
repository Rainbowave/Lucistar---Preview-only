import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Flame, Star, Sparkles, TrendingUp, Users, ArrowRight, ShieldCheck } from 'lucide-react';
import { getShatterAvatar, getShatterImage } from '../utils/shatterMedia';

export const TopTrendingBannerWithSearch: React.FC<{ title?: string; subtitle?: string }> = ({ 
    title = 'TOP TRENDING CONTENT', 
    subtitle = 'Explore peak engagement creators and community highlights' 
}) => {
    const navigate = useNavigate();

    const trendingCards = [
        { id: 't1', title: 'Cyber Pulse Refractor', tag: '#Cyberpunk', image: getShatterImage(1), views: '48.2K Views', color: 'from-purple-600 to-indigo-600' },
        { id: 't2', title: 'Neon Sanctuary Live', tag: '#LiveStream', image: getShatterImage(2), views: '32.1K Live', color: 'from-pink-600 to-rose-600' },
        { id: 't3', title: 'Celestial Apex Showcase', tag: '#Collectables', image: getShatterImage(3), views: '19.8K Buys', color: 'from-amber-500 to-orange-600' },
        { id: 't4', title: 'Digital Intimacy Matrix', tag: '#SauceSecret', image: getShatterImage(4), views: '55.4K Reach', color: 'from-cyan-500 to-blue-600' },
    ];

    const topSearchedUsers = [
        { id: 'u1', name: 'Sarah Noir', username: 'sarahnoir', role: 'Elite Creator', avatar: getShatterAvatar('sarah'), searches: '14.2K searches', badge: 'Top #1' },
        { id: 'u2', name: 'Neon Rider', username: 'neonrider', role: 'Streamer & Arcade', avatar: getShatterAvatar('neon'), searches: '11.8K searches', badge: 'Top #2' },
        { id: 'u3', name: 'Velvet Circle', username: 'velvetcircle', role: 'Digital Artist', avatar: getShatterAvatar('velvet'), searches: '9.5K searches', badge: 'Top #3' },
        { id: 'u4', name: 'Gamer Pro', username: 'gamerpro', role: 'Esports Master', avatar: getShatterAvatar('gamer'), searches: '8.1K searches', badge: 'Top #4' },
    ];

    return (
        <div className="w-full space-y-8 mb-10">
            {/* 1. Immersive Banner with Overlapping Cards (Half in banner, half out) */}
            <div className="relative w-full rounded-2xl overflow-hidden bg-gradient-to-r from-[#1a1b22] via-[#241a2e] to-[#121318] border border-white/10 p-6 md:p-10 shadow-2xl pb-24 md:pb-28">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,98,20,0.15),transparent_50%)] pointer-events-none"></div>
                
                <div className="max-w-3xl relative z-10 mb-6">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-500/20 text-brand-500 border border-brand-500/30 text-[10px] font-black uppercase tracking-widest mb-3">
                        <Flame size={12} fill="currentColor" /> Live Algorithm Feed
                    </div>
                    <h2 className="text-2xl md:text-4xl font-black text-white uppercase tracking-tighter mb-2">{title}</h2>
                    <p className="text-gray-400 text-xs md:text-sm font-bold uppercase tracking-widest">{subtitle}</p>
                </div>

                {/* Overlapping Cards (Half in banner, half out using absolute positioning overlapping bottom edge) */}
                <div className="absolute left-6 right-6 bottom-0 translate-y-1/2 z-20">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                        {trendingCards.map((card, idx) => (
                            <div 
                                key={card.id}
                                onClick={() => navigate('/search?q=' + encodeURIComponent(card.tag))}
                                className="group bg-[#161821] border border-white/15 hover:border-brand-500 rounded-xl p-3 shadow-2xl cursor-pointer transition-all duration-300 hover:scale-[1.03] flex items-center gap-3 relative overflow-hidden"
                            >
                                <div className={`absolute top-0 left-0 w-1 h-full bg-gradient-to-b ${card.color}`}></div>
                                <div className="w-14 h-14 rounded-lg overflow-hidden shrink-0 border border-white/10 relative">
                                    <img src={card.image} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" alt={card.title} />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <span className="text-[9px] font-black text-brand-500 uppercase tracking-widest block mb-0.5">{card.tag}</span>
                                    <h4 className="text-xs font-black text-white truncate group-hover:text-brand-400 transition-colors">{card.title}</h4>
                                    <span className="text-[9px] text-gray-400 font-bold mt-1 block">{card.views}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Spacer for the overlapping cards */}
            <div className="h-12 md:h-16"></div>

            {/* 2. Rectangle Container with 4 Rectangles for Top User Searches */}
            <div className="w-full bg-[#121318] border border-white/10 rounded-2xl p-5 md:p-6 shadow-xl">
                <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                        <Users size={16} className="text-brand-500" />
                        <h3 className="text-xs font-black text-white uppercase tracking-wider">Top User Search & Creators</h3>
                    </div>
                    <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Based on Real-time Platform Queries</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {topSearchedUsers.map((user) => (
                        <div 
                            key={user.id}
                            onClick={() => navigate(`/profile/${user.username}`)}
                            className="bg-[#191a22] border border-white/10 hover:border-brand-500/50 rounded-xl p-4 flex items-center gap-3.5 cursor-pointer transition-all group"
                        >
                            <div className="relative shrink-0">
                                <img src={user.avatar} className="w-12 h-12 rounded-xl object-cover border border-white/10" alt={user.name} />
                                <span className="absolute -bottom-1 -right-1 bg-brand-500 text-black text-[8px] font-black px-1.5 py-0.5 rounded shadow">
                                    {user.badge}
                                </span>
                            </div>
                            <div className="flex-1 min-w-0">
                                <h4 className="text-xs font-black text-white truncate group-hover:text-brand-400 transition-colors flex items-center gap-1">
                                    {user.name}
                                    <ShieldCheck size={12} className="text-blue-400" />
                                </h4>
                                <p className="text-[10px] text-gray-400 truncate font-bold">@{user.username}</p>
                                <span className="text-[9px] font-black text-emerald-400 uppercase tracking-widest mt-0.5 block">{user.searches}</span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};
