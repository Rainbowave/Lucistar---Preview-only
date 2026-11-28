import React, { useMemo } from 'react';
import { AdCard } from './ads/AdCard';
import { useNavigate } from 'react-router-dom';
import { Video, Image as ImageIcon, BookOpen, ShoppingBag, Smartphone, Flame, FileText, BarChart2, Sparkles } from 'lucide-react';
import { PostCard } from './PostCard';
import { getShatterImage, resolveSafeAvatarUrl, resolveSafeMediaUrl } from '../utils/shatterMedia';

interface MasonryGridProps {
    items: any[];
    onTip?: (id: number | string) => void;
    onCommentClick?: (id: number | string) => void;
    onAddToCart?: (item: any) => void;
    className?: string;
}

export const MasonryGrid: React.FC<MasonryGridProps> = ({ items, onTip, onCommentClick, onAddToCart, className }) => {
    const navigate = useNavigate();

    // Inject Ad logic to ensure one appears on the first row (e.g., at index 1)
    const displayItems = useMemo(() => {
        if (!items) return [];
        // Filter out RESOURCE items
        let copy = items.filter(i => i.type !== 'RESOURCE');
        
        // Check if we have items and if there's already an ad in the first 3 spots
        const hasEarlyAd = copy.slice(0, 3).some(i => i.type === 'AD');
        
        if (copy.length > 2 && !hasEarlyAd) {
            // Inject Ad at index 1 (2nd item)
            copy.splice(1, 0, { type: 'AD', id: 'system_injected_ad', isInjected: true });
        }
        return copy;
    }, [items]);

    const handleItemClick = (item: any) => {
        if (item.type === 'PRODUCT' || item.type === 'COLLECTION') navigate(`/collection/view/${item.id}`);
        else if (item.type === 'COMIC') navigate(`/comic/${item.id}`);
        else if (item.type === 'RESOURCE') navigate(`/knowledge/${item.id}`);
        else if (item.type === 'VIDEO') navigate(`/video/${item.id}`);
        else if (item.type === 'SHORT') navigate(`/videos`);
        else if (item.type === 'PHOTO') navigate(`/photo/${item.id}`);
        else if (item.type === 'POLL') navigate(`/poll/${item.id}`);
        else navigate(`/post/${item.id}`);
    };

    const getTypeIcon = (type: string) => {
        switch (type) {
            case 'VIDEO': return <Video size={10} />;
            case 'SHORT': return <Smartphone size={10} />;
            case 'COMIC': return <BookOpen size={10} />;
            case 'COLLECTION': 
            case 'PRODUCT': return <ShoppingBag size={10} />;
            case 'RESOURCE': return <FileText size={10} />;
            case 'POLL': return <BarChart2 size={10} />;
            default: return <ImageIcon size={10} />;
        }
    };

    // 3-slice masonry columns across content sections
    const gridClass = className || "columns-1 sm:columns-3 gap-4 w-full px-0.5";
    const masonryAspects = ['aspect-[3/4]', 'aspect-square', 'aspect-[4/5]', 'aspect-[5/4]', 'aspect-[4/6]'];

    return (
        <div className={gridClass}>
            {displayItems.map((item, index) => {
                if (!item) return null;

                // --- AD CARD RENDER ---
                if (item.type === 'AD') {
                    return (
                        <div key={`${item.id}-${index}`} className="break-inside-avoid mb-4 block w-full">
                            <div className="w-full h-[210px] sm:h-[250px] shrink-0">
                                <AdCard 
                                    height="h-full" 
                                    className="w-full rounded-xl shadow-lg border border-white/5" 
                                    title="Featured" 
                                    imageUrl={item.thumbnailUrl} 
                                />
                            </div>
                        </div>
                    );
                }

                const isVisual = ['PHOTO', 'VIDEO', 'SHORT', 'COMIC', 'COLLECTION', 'PRODUCT', 'RESOURCE'].includes(item.type);
                
                // Safe avatar & media access
                const userAvatar = resolveSafeAvatarUrl(item.user?.avatar || item.author?.avatar || item.avatar, item.id);
                const userName = item.user?.username || item.author?.username || item.creator || 'Creator';
                const cardImage = resolveSafeMediaUrl(item.thumbnailUrl || item.url || item.image || item.imageUrl, item.id || index);
                const cardAspect = masonryAspects[index % masonryAspects.length];

                // --- VISUAL CONTENT CARD (Overlay Style) ---
                if (isVisual) {
                    return (
                        <div key={`${item.id}-${index}`} className="break-inside-avoid mb-4 block w-full">
                            <div 
                                onClick={() => handleItemClick(item)}
                                className="relative group rounded-xl overflow-hidden cursor-pointer w-full bg-dark-900 border border-white/5 hover:border-brand-500/50 transition-all shadow-md"
                            >
                                    {/* Interest Match Mark */}
                                    {item.isInterestMatch && (
                                        <div className="absolute top-2 right-2 z-20 flex items-center gap-1 px-2 py-1 bg-brand-500/20 border border-brand-500/50 rounded-full backdrop-blur-md shadow-[0_0_10px_rgba(247,191,41,0.3)]">
                                            <Sparkles size={10} className="text-brand-500 fill-brand-500" />
                                            <span className="text-[8px] font-black text-brand-500 uppercase tracking-widest">Match</span>
                                        </div>
                                    )}

                                    {/* Main Image with staggered masonry height */}
                                    <img 
                                        src={cardImage}
                                        referrerPolicy="no-referrer"
                                        onError={(e) => { (e.currentTarget as HTMLImageElement).src = getShatterImage(item.id || index); }}
                                        className={`w-full ${cardAspect} object-cover transition-transform duration-300 group-hover:scale-105`} 
                                        alt={item.title || item.name || item.content} 
                                        loading="lazy"
                                    />
                                     
                                     <div className="absolute top-1.5 left-1.5 p-1 bg-black/40 backdrop-blur rounded-full text-white/90 z-10 border border-white/5">
                                        {getTypeIcon(item.type)}
                                    </div>
                                    
                                    {/* Hover Overlay - Titles, Tags, and Comic ongoing / watch line */}
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-2.5 md:p-3.5 z-20">
                                        {item.type === 'COMIC' && (
                                            <div className="flex items-center gap-1.5 mb-1.5">
                                                <span className="px-2 py-0.5 rounded bg-brand-500 text-black font-black text-[9px] uppercase tracking-wider">
                                                    v2.4 Ongoing
                                                </span>
                                                <div className="flex-1 h-1 bg-white/20 rounded-full overflow-hidden">
                                                    <div className="w-3/4 h-full bg-emerald-400 rounded-full" />
                                                </div>
                                            </div>
                                        )}
                                        <h4 className="text-white font-bold text-[10px] md:text-xs line-clamp-2 mb-1 leading-tight">
                                            {item.title || item.name || item.content}
                                        </h4>

                                        {/* Tags beneath the title */}
                                        <div className="flex flex-wrap gap-1 mb-2">
                                            {(item.tags || [item.category || 'Series']).slice(0, 2).map((t: string, idx: number) => (
                                                <span key={idx} className="text-[9px] font-bold text-brand-400 bg-brand-500/10 px-1.5 py-0.5 rounded">
                                                    #{t}
                                                </span>
                                            ))}
                                        </div>
                                        
                                        <div className="flex items-center justify-between border-t border-white/10 pt-2">
                                            {/* Cart (only for products) */}
                                            <div className="flex items-center gap-2 ml-auto">
                                                {onAddToCart && (item.type === 'PRODUCT' || item.type === 'COLLECTION') && (
                                                     <button 
                                                         onClick={(e) => { e.stopPropagation(); onAddToCart(item); }}
                                                         className="p-1 bg-white text-black rounded-full hover:bg-brand-500 hover:text-white transition-colors"
                                                         title="Add to Cart"
                                                     >
                                                         <ShoppingBag size={10} />
                                                     </button>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                        </div>
                    );
                }

                // --- TEXT/POLL CARD (Render directly via PostCard logic to show UI) ---
                return (
                    <div key={`${item.id}-${index}`} className="break-inside-avoid mb-2 md:mb-4 w-full">
                        <PostCard 
                            id={item.id}
                            type={item.type || 'POST'}
                            category={item.category || item.type}
                            content={item.title || item.content}
                            pollData={item.pollData}
                            author={item.user || item.author}
                            ownerId={item.userId}
                            price={item.price}
                            isInterestMatch={item.isInterestMatch}
                            compact={true}
                            masonry={true}
                            isAdult={item.isAdult}
                            hideUser={true}
                            onTip={(id) => onTip && onTip(id)}
                            onCommentClick={(id) => onCommentClick && onCommentClick(id)}
                        />
                    </div>
                );
            })}
        </div>
    );
};
