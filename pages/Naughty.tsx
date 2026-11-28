
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Flame, Lock, Zap, ShieldCheck, Play, Key, RotateCcw } from 'lucide-react';
import { ExploreStickyNav, StickyContainer } from '../components/ExploreStickyNav';
import { api } from '../services/api';
import { PostCard } from '../components/PostCard';
import { useInfiniteScroll } from '../hooks/useInfiniteScroll';
import { Loader2 } from 'lucide-react';
import { SHATTER_IMAGES } from '../utils/shatterMedia';

import naughtyRedBanner from '../src/assets/images/naughty_red_banner_1795766405927.jpg';

interface NaughtyProps {
    currentUser?: any;
}

export default function Naughty({ currentUser }: NaughtyProps) {
    const [activeTab, setActiveTab] = useState('Feed');
    const containerRef = useRef<HTMLDivElement>(null);

    const fetchAdultContent = useCallback(async (cursor?: string) => {
        const response = await api.get<{ items: any[], nextCursor?: string }>(`/feed?limit=10&cursor=${cursor || ''}&type=All`);
        const naughtyItems = response.items.filter(item => item.isAdult);
        
        return {
            items: naughtyItems,
            nextCursor: response.nextCursor
        };
    }, []);

    const { data: feedItems, loading, refresh } = useInfiniteScroll(fetchAdultContent, containerRef);

    useEffect(() => {
        refresh();
    }, [currentUser?.contentPreference]);

    return (
        <div className="min-h-screen bg-[#151820] pb-20">
            {/* Naughty Red Banner Header */}
            <div className="relative overflow-hidden pt-12 pb-10 px-6 border-b border-red-600/30">
                <div className="absolute inset-0 pointer-events-none">
                    <img
                        src={naughtyRedBanner}
                        alt="Naughty Crimson Velvet Studio"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover opacity-75"
                    />
                    <div className="absolute inset-0 bg-gradient-to-b from-red-950/55 via-[#151820]/70 to-[#151820]" />
                </div>

                <div className="relative z-10 max-w-4xl mx-auto text-center">
                    <div className="inline-flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.3em] text-red-400 mb-4">
                        <Flame size={12} fill="currentColor" /> 18+ Red Playground
                    </div>
                    <h1 className="text-4xl md:text-6xl font-black text-white uppercase tracking-tighter mb-3">
                        Naughty <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-400 to-rose-600">Unfiltered</span>
                    </h1>
                    <p className="text-red-100/80 font-medium max-w-lg mx-auto text-sm leading-relaxed">
                        Exclusive, uncensored content from top creators. Privacy is paramount inside the crimson vault.
                    </p>
                </div>
            </div>

            <div className="max-w-4xl mx-auto px-4 pt-8">
                {/* Filters - Sticky Container */}
                <StickyContainer>
                    <div className="flex items-start justify-between gap-4">
                        <div className="flex flex-wrap items-center gap-3 flex-1">
                             {['Feed', 'Exclusive', 'Live Cam', 'Private'].map(tab => (
                                 <button
                                    key={tab}
                                    type="button"
                                    onClick={() => setActiveTab(tab)}
                                    className={`px-7 py-3 rounded-[6px] text-xs font-black uppercase tracking-widest transition-all whitespace-nowrap cursor-pointer ${activeTab === tab ? 'bg-red-600 text-white shadow-[0_0_20px_rgba(220,38,38,0.45)]' : 'bg-[#232836] text-gray-300 hover:text-white'}`}
                                 >
                                     {tab}
                                 </button>
                             ))}
                        </div>

                        <button 
                            type="button"
                            onClick={() => refresh()}
                            className="p-3 bg-[#232836] hover:bg-[#2c3244] rounded-[5px] text-gray-300 hover:text-white transition-all shadow-lg shrink-0 cursor-pointer"
                            title="Refresh Feed"
                        >
                            <RotateCcw size={18} className={loading ? "animate-spin" : ""} />
                        </button>
                    </div>
                </StickyContainer>

                {/* Exclusive Teaser with Red Studio Image */}
                {activeTab === 'Exclusive' && (
                    <div className="mb-12 p-8 rounded-2xl bg-[#1a1e28] border border-red-500/35 text-center relative overflow-hidden group cursor-pointer">
                        <div className="absolute inset-0 opacity-45 bg-cover bg-center" style={{ backgroundImage: `url(${naughtyRedBanner})` }}></div>
                        <div className="absolute inset-0 bg-gradient-to-t from-[#151820]/90 via-red-950/50 to-transparent" />
                        <div className="relative z-10">
                            <Lock size={40} className="mx-auto text-red-400 mb-4" />
                            <h3 className="text-2xl font-black text-white uppercase tracking-tighter mb-2">Crimson Vault Access</h3>
                            <p className="text-red-100/80 text-xs font-bold uppercase tracking-widest mb-6">Unlock 500+ Exclusive Photos & Videos</p>
                            <button type="button" className="bg-red-600 hover:bg-red-500 text-white font-black px-8 py-3 rounded-[6px] uppercase tracking-widest text-xs transition-all shadow-xl cursor-pointer">
                                Get Access
                            </button>
                        </div>
                    </div>
                )}

                {/* Content Feed */}
                <div className="space-y-12" ref={containerRef}>
                    {feedItems.length > 0 ? (
                        feedItems.map((item: any, index) => (
                                <PostCard 
                                    key={`${item.id}-${index}`}
                                    id={item.id}
                                    type={item.type || 'PHOTO'}
                                    category="Naughty"
                                    date="Just now"
                                    content={item.content || item.title}
                                    imageUrl={item.thumbnailUrl || item.url}
                                    ownerId={item.userId}
                                    author={item.user}
                                    isPaid={item.isPaid}
                                    price={item.price}
                                    hideMoodBadge={true}
                                    isAdult={true}
                                    onTip={() => {}}
                                    onCommentClick={() => {}}
                                />
                        ))
                    ) : !loading && (
                        <div className="py-20 text-center text-gray-500 font-bold uppercase tracking-widest text-xs">
                             No content available in this mode yet.
                        </div>
                    )}
                    
                    {loading && (
                        <div className="py-20 flex justify-center">
                            <Loader2 className="animate-spin text-red-500" size={40} />
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
