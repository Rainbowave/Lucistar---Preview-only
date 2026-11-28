
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Loader2, Image as ImageIcon, TrendingUp, Hash, Camera, Plus } from 'lucide-react';
import { ContentHeader } from '../components/ContentHeader';
import { api } from '../services/api';
import { db } from '../services/db';
import { TipModal } from '../components/TipModal';
import { CommentsModal } from '../components/comments/CommentsModal'; 
import { authService } from '../services/authService';
import { MasonryGrid } from '../components/MasonryGrid';
import { InterestHub, Interest } from '../components/InterestHub';
import { SectionBannerWithTrendingCards } from '../components/SectionBannerWithTrendingCards';
import { SHATTER_IMAGES, getShatterAvatar, getShatterImage } from '../utils/shatterMedia';
import { filterByMultiTagsAndQuery, toggleTagSelection } from '../utils/tagFilter';

const PHOTO_FILTERS = ['All', 'Portrait', 'Landscape', 'Abstract', 'Urban', 'Nature', 'Fashion', 'Editorial', 'B&W', 'Macro', 'Film', 'Digital'];

export default function Photos() {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const [activeFilter, setActiveFilter] = useState('All');
    const [includedTags, setIncludedTags] = useState<string[]>([]);
    const [excludedTags, setExcludedTags] = useState<string[]>([]);
    
    const [rawPhotos, setRawPhotos] = useState<any[]>([]);
    const [trends, setTrends] = useState<any[]>([]);
    const [interests, setInterests] = useState<Interest[]>([]);
    const [loading, setLoading] = useState(true);
    
    const [tipModalOpen, setTipModalOpen] = useState(false);
    const [commentsModalOpen, setCommentsModalOpen] = useState(false);
    const [selectedPostId, setSelectedPostId] = useState<number | string | null>(null);

    const [searchQuery, setSearchQuery] = useState('');
    const [findInterestActive, setFindInterestActive] = useState(false);

    const currentUser = authService.getCurrentUser();
    const isAdultMode = currentUser?.contentPreference === 'adult';

    useEffect(() => {
        const loadPhotos = async () => {
            setLoading(true);
            try {
                await new Promise(r => setTimeout(r, 800));

                const generatedPhotos: any[] = Array.from({ length: 40 }).map((_, i) => {
                    return {
                        id: `gen_photo_${i}`,
                        title: `Shatter Series #${i + 1}`,
                        thumbnailUrl: getShatterImage(i),
                        userId: `u_${(i % 10) + 1}`,
                        user: { username: `Creator_${(i % 10) + 1}`, avatar: getShatterAvatar(i) },
                        isPromoted: false, 
                        type: 'PHOTO',
                        category: ['Portrait', 'Landscape', 'Abstract', 'Urban', 'Nature', 'Fashion', 'Editorial', 'B&W', 'Macro', 'Film', 'Digital'][i % 11],
                        isAdult: isAdultMode,
                        content: i % 3 === 0 ? "A stunning visual piece" : "Abstract concepts in light"
                    };
                });
                
                const injectedPhotos = await db.injectContent(generatedPhotos, 'photos');
                setRawPhotos(injectedPhotos);
                
                // Fetch dynamic trends
                const [trendsData, interestsData] = await Promise.all([
                    api.get<any[]>('/trends/hashtags'),
                    api.get<any[]>('/trends/tags?section=photos')
                ]);
                
                setTrends(trendsData);
                // Map the trending tags to Interest objects
                const mappedInterests: Interest[] = interestsData.map((t: any) => ({
                    id: t.id,
                    title: t.tag,
                    image: t.image
                }));
                setInterests(mappedInterests);

            } catch (e) {
                console.error("Failed to load photos", e);
            } finally {
                setLoading(false);
            }
        };
        loadPhotos();
    }, [isAdultMode]);

    const handleToggleInclude = (tagId: string) => {
        const { nextList, nextOther } = toggleTagSelection(includedTags, excludedTags, tagId);
        setIncludedTags(nextList);
        setExcludedTags(nextOther);
        setActiveFilter(nextList.length === 0 && nextOther.length === 0 ? 'All' : '');
    };

    const handleToggleExclude = (tagId: string) => {
        const { nextList, nextOther } = toggleTagSelection(excludedTags, includedTags, tagId);
        setExcludedTags(nextList);
        setIncludedTags(nextOther);
        setActiveFilter(nextList.length === 0 && nextOther.length === 0 ? 'All' : '');
    };

    const handleClearTags = () => {
        setIncludedTags([]);
        setExcludedTags([]);
        setActiveFilter('All');
    };

    const photos = useMemo(() => {
        let filtered = filterByMultiTagsAndQuery(rawPhotos, includedTags, excludedTags, searchQuery);
        
        if (findInterestActive && currentUser) {
            const userLikes = currentUser.interestProfile?.likes || ['Photography', 'Art', 'Nature'];
            filtered = filtered.map(p => ({
                ...p,
                isInterestMatch: userLikes.some(like => 
                    p.category?.toLowerCase().includes(like.toLowerCase()) || 
                    p.title?.toLowerCase().includes(like.toLowerCase())
                )
            }));
        }
        
        return filtered;
    }, [rawPhotos, includedTags, excludedTags, searchQuery, findInterestActive, currentUser]);

    return (
        <div className="flex flex-col min-h-screen bg-dark-850 border-x border-white/5 p-4 md:p-6">
            <TipModal isOpen={tipModalOpen} onClose={() => setTipModalOpen(false)} creatorName={`Creator ${selectedPostId}`} />
            <CommentsModal isOpen={commentsModalOpen} onClose={() => setCommentsModalOpen(false)} postId={selectedPostId || 0} />

            <div className="flex-1 min-w-0 flex flex-col relative">
                <SectionBannerWithTrendingCards 
                    title="Photos & Visual Arts" 
                    subtitle="Explore top-trending photographic captures and cyberpunk visual masterpieces."
                    bannerImage={SHATTER_IMAGES.crystal}
                    trendingItems={rawPhotos.slice(0, 3)}
                />

                <div className="p-4 md:p-6 pb-24">
                    {/* Interest Hub Removed as it's now in ContentHeader */}

                    {loading ? (
                        <div className="py-20 flex justify-center shadow-none"><Loader2 className="animate-spin text-brand-500" /></div>
                    ) : (
                        <MasonryGrid 
                            items={photos} 
                            onTip={(id) => { setSelectedPostId(id); setTipModalOpen(true); }}
                            onCommentClick={(id) => { setSelectedPostId(id); setCommentsModalOpen(true); }}
                        />
                    )}
                    
                    {photos.length === 0 && !loading && (
                        <div className="py-20 text-center opacity-40">
                             <ImageIcon className="mx-auto mb-4 text-gray-500" size={48} />
                             <p className="text-xs font-black uppercase tracking-widest text-gray-500">No photos found.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
