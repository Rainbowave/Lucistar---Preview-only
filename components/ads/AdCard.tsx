import React, { useEffect, useRef, useState, memo } from 'react';
import { ExternalLink } from 'lucide-react';
import { getShatterImage, resolveSafeMediaUrl } from '../../utils/shatterMedia';

interface AdCardProps {
    id?: string;
    link?: string;
    className?: string;
    height?: string;
    imageUrl?: string;
    title?: string;
}

const AdCardComponent: React.FC<AdCardProps> = ({ 
    id = '12345', 
    link = 'https://example.com', 
    className = '', 
    height = 'h-48',
    imageUrl,
    title = 'Featured Content'
}) => {
    const [isVisible, setIsVisible] = useState(false);
    const cardRef = useRef<HTMLDivElement>(null);
    const hasTrackedImpression = useRef(false);

    // Fallback image if none provided
    const displayImage = resolveSafeMediaUrl(imageUrl, `ad_${id}`);

    useEffect(() => {
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setIsVisible(true);
                    
                    if (!hasTrackedImpression.current) {
                        console.log(`[Ad Tracking] Impression registered for Ad ID: ${id}`);
                        hasTrackedImpression.current = true;
                    }
                    
                    observer.disconnect();
                }
            },
            { threshold: 0.1, rootMargin: '100px' }
        );

        if (cardRef.current) {
            observer.observe(cardRef.current);
        }

        return () => observer.disconnect();
    }, [id]);

    const handleClick = () => {
        console.log(`[Ad Tracking] Click registered for Ad ID: ${id}`);
        window.open(link, '_blank');
    };

    return (
        <div className={`mb-8 ${className}`}>
            <article 
                ref={cardRef} 
                onClick={handleClick}
                className={`bg-transparent rounded-[5px] overflow-hidden border border-white/10 hover:border-white/20 cursor-pointer animate-in fade-in duration-700 group relative transition-all shadow-sm ${height}`}
                aria-label="Advertisement"
            >
            {!isVisible ? (
                <div className="h-full w-full bg-dark-700 animate-pulse"></div>
            ) : (
                <>
                    <div className="absolute top-2 left-2 z-10">
                        <span className="text-[10px] font-black text-white bg-brand-600/90 backdrop-blur px-3 py-1 rounded-[5px] uppercase tracking-widest shadow-sm">SPONSORED</span>
                    </div>
                    
                    <div className="absolute top-2 right-2 z-10 opacity-0 group-hover:opacity-100 transition-opacity">
                        <div className="bg-black/60 backdrop-blur p-1.5 rounded-[5px] text-white">
                            <ExternalLink size={12} />
                        </div>
                    </div>

                    <div className="w-full h-full relative">
                        <img 
                            src={displayImage} 
                            onError={(e) => {
                                e.currentTarget.onerror = null;
                                e.currentTarget.src = getShatterImage(`ad_${id}`);
                            }}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover transition-all duration-700" 
                            alt={title} 
                            loading="lazy" 
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-4">
                            <h4 className="text-white font-bold text-sm uppercase tracking-wider truncate w-full">{title}</h4>
                        </div>
                    </div>
                </>
            )}
            </article>
        </div>
    );
};

export const AdCard = memo(AdCardComponent);