import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { 
  CheckCircle, Loader2,
  ChevronDown, ChevronUp, FileText,
  BookOpen, TrendingUp, Search
} from 'lucide-react';
import { db } from '../services/db'; 
import { authService } from '../services/authService';
import { api } from '../services/api';
import { Interest, InterestHub } from '../components/InterestHub';
import { TipModal } from '../components/TipModal';
import { CommentsModal } from '../components/comments/CommentsModal';
import { PostCard } from '../components/PostCard';
import { ContentHeader } from '../components/ContentHeader';
import { SHATTER_IMAGES, getShatterAvatar, getShatterImage } from '../utils/shatterMedia';
import { filterByMultiTagsAndQuery, toggleTagSelection } from '../utils/tagFilter';

const KNOWLEDGE_CATEGORIES = [
    { id: 'digital-art', title: 'Digital Art', image: SHATTER_IMAGES.comic, count: '1.2K' },
    { id: '3d-modeling', title: '3D Modeling', image: SHATTER_IMAGES.crystal, count: '850' },
    { id: 'video-editing', title: 'Video Editing', image: SHATTER_IMAGES.city, count: '2.1K' },
    { id: 'programming', title: 'Programming', image: SHATTER_IMAGES.collectible, count: '3.4K' },
    { id: 'writing', title: 'Writing', image: SHATTER_IMAGES.studio, count: '1.5K' },
    { id: 'music', title: 'Music', image: SHATTER_IMAGES.music, count: '920' }
];

// KnowledgeBook component
export default function KnowledgeBook() {
    const navigate = useNavigate();
    const { category } = useParams<{ category: string }>();
    const activeCategory = category && category !== 'all' ? category : 'All';
    
    // Local Search & Multi-Tag State
    const [searchQuery, setSearchQuery] = useState('');
    const [includedTags, setIncludedTags] = useState<string[]>(
        activeCategory !== 'All' ? [activeCategory] : []
    );
    const [excludedTags, setExcludedTags] = useState<string[]>([]);

    const [resources, setResources] = useState<any[]>([]);
    const [interests, setInterests] = useState<Interest[]>(KNOWLEDGE_CATEGORIES);
    const [loading, setLoading] = useState(true);
    
    // Interaction State
    const [tipModalOpen, setTipModalOpen] = useState(false);
    const [commentsModalOpen, setCommentsModalOpen] = useState(false);
    const [selectedPostId, setSelectedPostId] = useState<number | string | null>(null);

    const currentUser = authService.getCurrentUser();
    const isAdultMode = currentUser?.contentPreference === 'adult';

    const handleToggleInclude = (tagId: string) => {
        const { nextList, nextOther } = toggleTagSelection(includedTags, excludedTags, tagId);
        setIncludedTags(nextList);
        setExcludedTags(nextOther);
    };

    const handleToggleExclude = (tagId: string) => {
        const { nextList, nextOther } = toggleTagSelection(excludedTags, includedTags, tagId);
        setExcludedTags(nextList);
        setIncludedTags(nextOther);
    };

    const handleClearTags = () => {
        setIncludedTags([]);
        setExcludedTags([]);
        navigate('/knowledge-book/all');
    };

    // Data Loading
    useEffect(() => {
        const loadData = async () => {
            setLoading(true);
            try {
                // Fetch Trends & Dynamic Interests
                const interestsData = await api.get<any[]>('/trends/tags?section=photos');
                
                const fetchedInterests = interestsData.map((t: any) => ({
                    id: t.id,
                    title: t.tag,
                    image: t.image,
                    label: t.tag,
                    count: '240'
                }));

                // Merge static and dynamic interests, avoiding duplicates
                const merged = [...KNOWLEDGE_CATEGORIES];
                fetchedInterests.forEach(fi => {
                    if (!merged.find(m => m.title.toLowerCase() === fi.title.toLowerCase())) {
                        merged.push(fi);
                    }
                });
                setInterests(merged);
                
                // Mock Resources Data
                const mockResources = Array.from({ length: 30 }).map((_, i) => ({
                    id: `res_${i}`,
                    title: [
                        "Drawing Basics", 
                        "Video Editing Guide", 
                        "Selling Art Online", 
                        "Growing Your Audience", 
                        "Streaming Setup",
                        "Color Theory"
                    ][i % 6] + ` - Part ${i+1}`,
                    thumbnailUrl: getShatterImage(i + 1),
                    category: merged[i % merged.length]?.title || 'General',
                    user: { 
                        username: `Author_${i}`, 
                        avatar: getShatterAvatar(i),
                        displayName: `User ${i + 1}`
                    },
                    userId: `u_${i}`,
                    date: "Oct 24, 2025",
                    readTime: `${(i % 8) + 3} min read`,
                    type: 'RESOURCE',
                    isAdult: isAdultMode,
                    content: "A simple guide to help you learn and improve your skills. This covers the basics and some practical tips."
                }));

                // Inject Ads
                const injectedResources = await db.injectContent(mockResources, 'homeFeed'); 
                setResources(injectedResources);
                
            } catch (e) { console.error(e); } finally { setLoading(false); }
        };
        loadData();
    }, [isAdultMode]);

    const filteredResources = useMemo(() => {
        return filterByMultiTagsAndQuery(resources, includedTags, excludedTags, searchQuery);
    }, [resources, includedTags, excludedTags, searchQuery]);

    return (
        <div className="flex flex-col min-h-screen bg-dark-850 border-x border-white/5">
            <TipModal isOpen={tipModalOpen} onClose={() => setTipModalOpen(false)} creatorName={`Creator ${selectedPostId}`} />
            <CommentsModal isOpen={commentsModalOpen} onClose={() => setCommentsModalOpen(false)} postId={selectedPostId || 0} />

            <div className="flex-1 min-w-0 flex flex-col relative">
                <ContentHeader 
                    title="Knowledge Book"
                    icon={BookOpen}
                    stats={[
                        { label: 'Resources', value: '8.4K' },
                        { label: 'Learners', value: '125K' }
                    ]}
                    userStats={[
                        { label: 'My Library', value: '42' },
                        { label: 'Points', value: '1,250', color: 'text-brand-500' }
                    ]}
                    tags={[{ id: 'All', label: 'All', count: resources.length.toString() }, ...interests.map(i => ({ id: i.title, label: i.title, count: i.count || '0' }))]}
                    activeTag={includedTags.length === 0 && excludedTags.length === 0 ? 'All' : ''}
                    includedTags={includedTags}
                    excludedTags={excludedTags}
                    onTagClick={(tag) => tag === 'All' ? handleClearTags() : handleToggleInclude(tag)}
                    onToggleIncludeTag={handleToggleInclude}
                    onToggleExcludeTag={handleToggleExclude}
                    onClearTags={handleClearTags}
                    onAddTag={() => {}}
                    searchQuery={searchQuery}
                    onSearchChange={setSearchQuery}
                    onCreateClick={() => {}}
                    createLabel="Share Knowledge"
                    bgImage={SHATTER_IMAGES.crystal}
                    heroHeight="h-[250px]"
                />

                <div className="p-4 md:p-6 pb-24 grid grid-cols-1 gap-10">
                    {/* Content 3-Slice Masonry */}
                    {loading ? (
                        <div className="py-20 flex justify-center shadow-none"><Loader2 className="animate-spin text-brand-500" size={48} /></div>
                    ) : (
                        <div className="columns-1 sm:columns-3 gap-4 space-y-4">
                            {filteredResources.map((item) => (
                                <div key={item.id} className="break-inside-avoid mb-4 block w-full">
                                    <PostCard 
                                        {...item}
                                        imageUrl={item.thumbnailUrl}
                                        compact={true}
                                        masonry={true}
                                        onTip={(id) => { setSelectedPostId(id); setTipModalOpen(true); }}
                                        onCommentClick={(id) => { setSelectedPostId(id); setCommentsModalOpen(true); }}
                                    />
                                    <h3 className="mt-2 text-xs font-black text-white uppercase tracking-tighter line-clamp-2">{item.title}</h3>
                                </div>
                            ))}
                        </div>
                    )}
                    
                    {filteredResources.length === 0 && !loading && (
                        <div className="py-20 text-center opacity-40">
                             <FileText className="mx-auto mb-4 text-gray-500" size={48} />
                             <p className="text-xs font-black uppercase tracking-widest text-gray-500">No resources found matching your criteria.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
