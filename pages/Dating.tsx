
import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { Heart, Users, MessageCircle, MapPin, Sparkles, Filter, Search, X, Check, RotateCcw } from 'lucide-react';
import { ExploreStickyNav, StickyContainer } from '../components/ExploreStickyNav';
import { api } from '../services/api';
import { PostCard } from '../components/PostCard';
import { useInfiniteScroll } from '../hooks/useInfiniteScroll';
import { Loader2 } from 'lucide-react';
import { motion, AnimatePresence, useMotionValue, useTransform } from 'motion/react';
import { getShatterImage, resolveSafeMediaUrl } from '../utils/shatterMedia';
import datingSanctuaryBanner from '../src/assets/images/dating_sanctuary_banner_1795766406199.jpg';

interface DatingProps {
    currentUser?: any;
}

const ShuffleCard: React.FC<{ item: any, onSwipe: (direction: 'left' | 'right') => void, index: number }> = ({ item, onSwipe, index }) => {
    const x = useMotionValue(0);
    const rotate = useTransform(x, [-200, 200], [-25, 25]);
    const opacity = useTransform(x, [-200, -150, 0, 150, 200], [0, 1, 1, 1, 0]);
    const heartOpacity = useTransform(x, [50, 150], [0, 1]);
    const xOpacity = useTransform(x, [-150, -50], [1, 0]);

    const handleDragEnd = (event: any, info: any) => {
        if (info.offset.x > 100) onSwipe('right');
        else if (info.offset.x < -100) onSwipe('left');
    };

    return (
        <motion.div
            style={{ x, rotate, opacity, zIndex: 100 - index }}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            onDragEnd={handleDragEnd}
            className="absolute inset-0 cursor-grab active:cursor-grabbing"
        >
            <div className="w-full h-full bg-[#1a1e28] rounded-3xl overflow-hidden border border-white/10 shadow-2xl relative">
                <img 
                    src={resolveSafeMediaUrl(item.thumbnailUrl || item.url, item.id)} 
                    onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = getShatterImage(item.id);
                    }}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover pointer-events-none" 
                    alt={item.user?.username} 
                />
                
                {/* Swipe Indicators */}
                <motion.div style={{ opacity: heartOpacity }} className="absolute top-10 left-10 border-4 border-green-500 text-green-500 px-4 py-2 rounded-xl font-black text-4xl uppercase tracking-tighter rotate-[-15deg] pointer-events-none">
                    Like
                </motion.div>
                <motion.div style={{ opacity: xOpacity }} className="absolute top-10 right-10 border-4 border-red-500 text-red-500 px-4 py-2 rounded-xl font-black text-4xl uppercase tracking-tighter rotate-[15deg] pointer-events-none">
                    Nope
                </motion.div>

                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent pointer-events-none"></div>
                
                <div className="absolute bottom-0 left-0 right-0 p-8 pointer-events-none">
                    <div className="flex items-center gap-3 mb-3">
                        <img src={item.user?.avatar} referrerPolicy="no-referrer" className="w-12 h-12 rounded-full border-2 border-white/20" alt="" />
                        <div>
                            <h3 className="text-2xl font-black text-white uppercase tracking-tighter">
                                {item.user?.username}, {Math.floor(Math.random() * 10) + 20}
                            </h3>
                            <div className="flex items-center gap-2 text-xs font-bold text-gray-300 uppercase tracking-widest">
                                <MapPin size={12} className="text-[#fb8a55]" /> Sanctuary · 5km Away
                            </div>
                        </div>
                    </div>
                    <p className="text-sm text-gray-300 font-medium line-clamp-2 mb-4">
                        {item.content || "Calm evening energy, open conversations, and thoughtful discovery inside the Sanctuary."}
                    </p>
                    <div className="flex items-center gap-2 text-[10px] font-black text-amber-200/90 uppercase tracking-widest">
                        <span>Gamer</span>
                        <span aria-hidden="true">·</span>
                        <span>Creative</span>
                        <span aria-hidden="true">·</span>
                        <span>Sanctuary Member</span>
                    </div>
                </div>
            </div>
        </motion.div>
    );
};

export default function Dating({ currentUser }: DatingProps) {
    const [activeTab, setActiveTab] = useState('Shuffle');
    const [currentIndex, setCurrentIndex] = useState(0);
    const containerRef = useRef<HTMLDivElement>(null);

    const fetchDatingContent = useCallback(async (cursor?: string) => {
        const response = await api.get<{ items: any[], nextCursor?: string }>(`/feed?limit=20&cursor=${cursor || ''}&type=All`);
        const datingItems = response.items.filter(item => !item.isAdult);
        return {
            items: datingItems,
            nextCursor: response.nextCursor
        };
    }, []);

    const { data: feedItems, loading, refresh } = useInfiniteScroll(fetchDatingContent, containerRef);

    useEffect(() => {
        refresh();
    }, [currentUser?.contentPreference]);

    const handleSwipe = (direction: 'left' | 'right') => {
        setCurrentIndex(prev => prev + 1);
    };

    const shuffleItems = useMemo(() => feedItems.slice(currentIndex, currentIndex + 5), [feedItems, currentIndex]);

    return (
        <div className="min-h-screen bg-[#151820] pb-20 overflow-hidden">
            {/* Dating Sanctuary Header */}
            <div className="relative overflow-hidden pt-12 pb-10 px-6 border-b border-amber-500/15">
                <div className="absolute inset-0 pointer-events-none">
                    <img
                        src={datingSanctuaryBanner}
                        alt="Dating Sanctuary Lounge"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover opacity-55"
                    />
                    <div className="absolute inset-0 bg-gradient-to-b from-[#151820]/60 via-[#151820]/78 to-[#151820]" />
                </div>

                <div className="relative z-10 max-w-4xl mx-auto text-center">
                    <div className="inline-flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.3em] text-[#fb8a55] mb-4">
                        <Heart size={12} fill="currentColor" /> Dating Sanctuary · Safe Connection Space
                    </div>
                    <h1 className="text-4xl md:text-6xl font-black text-white uppercase tracking-tighter mb-3">
                        Dating <span className="text-[#fb8a55]">Sanctuary</span>
                    </h1>
                    <p className="text-gray-300 font-medium max-w-lg mx-auto text-sm leading-relaxed">
                        A warm, verified sanctuary for intentional discovery, tranquil profiles, and distraction-free connection.
                    </p>
                </div>
            </div>

            <div className="max-w-4xl mx-auto px-4 pt-6">
                {/* Filters - Sticky Container */}
                <StickyContainer>
                    <div className="flex items-start justify-between gap-4">
                        <div className="flex flex-wrap items-center gap-3 flex-1">
                             {['Shuffle', 'Feed', 'Matches', 'Nearby'].map(tab => (
                                 <button
                                    key={tab}
                                    type="button"
                                    onClick={() => setActiveTab(tab)}
                                    className={`px-6 py-3 rounded-[6px] text-xs font-black uppercase tracking-widest transition-all whitespace-nowrap cursor-pointer ${activeTab === tab ? 'bg-[#fb8a55] text-[#14161e] shadow-lg' : 'bg-[#232836] text-gray-300 hover:text-white'}`}
                                 >
                                     {tab}
                                 </button>
                             ))}
                        </div>

                        <button 
                            type="button"
                            onClick={() => refresh()}
                            className="p-3 bg-[#232836] hover:bg-[#2c3244] rounded-[5px] text-gray-300 hover:text-white transition-all shadow-lg shrink-0 cursor-pointer"
                            title="Refresh Matches"
                        >
                            <RotateCcw size={18} className={loading ? "animate-spin" : ""} />
                        </button>
                    </div>
                </StickyContainer>

                {activeTab === 'Shuffle' ? (
                    <div className="relative max-w-md mx-auto aspect-[3/4] mb-20">
                        <AnimatePresence>
                            {shuffleItems.length > 0 ? (
                                shuffleItems.map((item: any, idx: number) => (
                                    <ShuffleCard 
                                        key={item.id} 
                                        item={item} 
                                        index={idx}
                                        onSwipe={handleSwipe} 
                                    />
                                ))
                            ) : (
                                <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-8 bg-[#1a1e28] rounded-3xl border border-white/10">
                                    <Loader2 className="animate-spin text-[#fb8a55] mb-4" size={48} />
                                    <h3 className="text-xl font-black text-white uppercase tracking-tighter mb-2">Finding more matches...</h3>
                                    <p className="text-gray-400 text-xs font-bold uppercase tracking-widest">Curating calm sanctuary profiles.</p>
                                </div>
                            )}
                        </AnimatePresence>

                        {/* Controls */}
                        <div className="absolute -bottom-24 left-0 right-0 flex justify-center items-center gap-6">
                            <button 
                                type="button"
                                onClick={() => setCurrentIndex(0)}
                                className="w-14 h-14 rounded-full bg-[#232836] flex items-center justify-center text-yellow-400 hover:bg-yellow-400 hover:text-[#14161e] transition-all shadow-xl cursor-pointer"
                            >
                                <RotateCcw size={24} />
                            </button>
                            <button 
                                type="button"
                                onClick={() => handleSwipe('left')}
                                className="w-20 h-20 rounded-full bg-[#232836] flex items-center justify-center text-red-400 hover:bg-red-500 hover:text-white transition-all shadow-xl cursor-pointer"
                            >
                                <X size={32} />
                            </button>
                            <button 
                                type="button"
                                onClick={() => handleSwipe('right')}
                                className="w-20 h-20 rounded-full bg-[#232836] flex items-center justify-center text-emerald-400 hover:bg-emerald-500 hover:text-white transition-all shadow-xl cursor-pointer"
                            >
                                <Check size={32} />
                            </button>
                            <button type="button" className="w-14 h-14 rounded-full bg-[#232836] flex items-center justify-center text-[#fb8a55] hover:bg-[#fb8a55] hover:text-[#14161e] transition-all shadow-xl cursor-pointer">
                                <Sparkles size={24} />
                            </button>
                        </div>
                    </div>
                ) : activeTab === 'Feed' ? (
                    <div className="space-y-8" ref={containerRef}>
                        {feedItems.map((item: any, index) => (
                                <PostCard 
                                    key={`${item.id}-${index}`}
                                    id={item.id}
                                    type={item.type || 'PHOTO'}
                                    category="Sanctuary"
                                    date="Just now"
                                    content={item.content || item.title}
                                    imageUrl={item.thumbnailUrl || item.url}
                                    ownerId={item.userId}
                                    author={item.user}
                                    hideMoodBadge={true}
                                    isAdult={false}
                                    onTip={() => {}}
                                    onCommentClick={() => {}}
                                />
                        ))}
                        {loading && (
                            <div className="py-10 flex justify-center">
                                <Loader2 className="animate-spin text-[#fb8a55]" size={32} />
                            </div>
                        )}
                    </div>
                ) : (
                    <div className="py-20 text-center text-gray-500 font-bold uppercase tracking-widest text-xs">
                        No {activeTab.toLowerCase()} found.
                    </div>
                )}
            </div>
        </div>
    );
}
