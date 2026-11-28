
import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams, useNavigate, Link, useLocation } from 'react-router-dom';
import { 
    Search as SearchIcon, Users, Grid, Hash, Filter, Loader2, 
    Video, Image as ImageIcon, BookOpen, ShoppingBag, 
    Flame, Heart, FileText, Smartphone, Radio, ChevronRight, LayoutGrid,
    Plus, Minus, Check, Sparkles, X, Palette, Gamepad2, ArrowRight, RotateCcw, ChevronDown
} from 'lucide-react';
import { ExploreStickyNav, StickyContainer } from '../components/ExploreStickyNav';
import { api } from '../services/api';
import { db } from '../services/db';
import { MasonryGrid } from '../components/MasonryGrid';
import { authService } from '../services/authService';
import { PostCard } from '../components/PostCard';
import { HashtagCard } from '../components/HashtagCard';
import { getShatterImage } from '../utils/shatterMedia';
import { filterByMultiTagsAndQuery } from '../utils/tagFilter';

import { TrendingUp } from 'lucide-react';

interface TrendingInterestTag {
    id: string;
    name: string;
    rawName: string;
    count: number;
    heat: number;
    isInterestMatch: boolean;
    trend: 'up' | 'stable';
}

const SEARCH_FILTERS = [
    { id: 'everything', label: 'All Results', icon: LayoutGrid },
    { id: 'photos', label: 'Photos', icon: ImageIcon },
    { id: 'videos', label: 'Videos', icon: Video },
    { id: 'shorts', label: 'Shorts', icon: Smartphone },
    { id: 'comics', label: 'Comics', icon: BookOpen },
    { id: 'collection', label: 'Collection', icon: ShoppingBag },
    { id: 'knowledge', label: 'Knowledge', icon: FileText },
    { id: 'live', label: 'Live Streams', icon: Radio },
    { id: 'arcade', label: 'Arcade', icon: Gamepad2 },
    { id: 'users', label: 'Users', icon: Users }
];

export default function Search() {
    const [searchParams, setSearchParams] = useSearchParams();
    const navigate = useNavigate();
    const location = useLocation();
    
    const query = searchParams.get('q') || '';
    const tags = query.split(',').map(t => t.trim()).filter(Boolean);
    const category = searchParams.get('category') || 'everything';
    const mode = searchParams.get('mode');
    
    const [groupedResults, setGroupedResults] = useState<Record<string, any[]>>({});
    const [allItems, setAllItems] = useState<any[]>([]); 
    const [loading, setLoading] = useState(false);
    const [isFallback, setIsFallback] = useState(false);
    const [selectedPostId, setSelectedPostId] = useState<number | string | null>(null);
    const [isTagsCollapsed, setIsTagsCollapsed] = useState(false);
    const [refreshKey, setRefreshKey] = useState(0);
    const [trendingInterestTags, setTrendingInterestTags] = useState<TrendingInterestTag[]>([]);
    const [isAddingTag, setIsAddingTag] = useState(false);
    const [newTagInput, setNewTagInput] = useState('');
    const [isSearchInputFocused, setIsSearchInputFocused] = useState(false);
    const searchInputContainerRef = React.useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleOutside = (e: MouseEvent) => {
            if (searchInputContainerRef.current && !searchInputContainerRef.current.contains(e.target as Node)) {
                setIsSearchInputFocused(false);
            }
        };
        document.addEventListener('mousedown', handleOutside);
        return () => document.removeEventListener('mousedown', handleOutside);
    }, []);

    const refresh = () => setRefreshKey(prev => prev + 1);

    // Initialize search state from URL query to persist it
    const [searchQuery, setSearchQuery] = useState(query);
    const [activeTags, setActiveTags] = useState<string[]>(tags);
    const [excludedTags, setExcludedTags] = useState<string[]>([]);

    // Pride State
    const [isPrided, setIsPrided] = useState(false);

    const currentUser = authService.getCurrentUser();
    const isNaughtyMode = currentUser?.contentPreference === 'adult';
    const accentColor = isNaughtyMode ? 'text-brand-500' : 'text-brand-second';

    const userInterests = useMemo(() => {
        const raw = [
            ...(currentUser?.interestProfile?.likes || []),
            ...(currentUser?.interestProfile?.rolePlayPreferences || []),
            ...(currentUser?.interestProfile?.tags || []),
            ...(currentUser?.interests || []),
        ];
        const cleaned = Array.from(
            new Set(raw.map((s) => String(s).replace(/^#/, '').trim()).filter(Boolean))
        );
        return cleaned.length > 0 ? cleaned : ['Cyberpunk', 'Photography', 'Cosplay', 'Neon'];
    }, [currentUser]);

    const toggleSearchTag = (tagLabel: string) => {
        const normalized = tagLabel.replace(/^#/, '').trim().toLowerCase();
        setExcludedTags((prev) => prev.filter((t) => t.replace(/^#/, '').trim().toLowerCase() !== normalized));
        const exists = activeTags.some(
            (t) => t.replace(/^#/, '').trim().toLowerCase() === normalized
        );
        const nextTags = exists
            ? activeTags.filter((t) => t.replace(/^#/, '').trim().toLowerCase() !== normalized)
            : [...activeTags, tagLabel.startsWith('#') ? tagLabel : `#${tagLabel}`];
        const nextUrl = `/search?q=${encodeURIComponent(nextTags.join(','))}${category !== 'everything' ? `&category=${category}` : ''}`;
        navigate(nextUrl);
    };

    const toggleExcludeTag = (tagLabel: string) => {
        const normalized = tagLabel.replace(/^#/, '').trim().toLowerCase();
        const isAlreadyExcluded = excludedTags.some(
            (t) => t.replace(/^#/, '').trim().toLowerCase() === normalized
        );
        if (isAlreadyExcluded) {
            setExcludedTags((prev) => prev.filter((t) => t.replace(/^#/, '').trim().toLowerCase() !== normalized));
        } else {
            const formatted = tagLabel.startsWith('#') ? tagLabel : `#${tagLabel}`;
            setExcludedTags((prev) => [...prev, formatted]);
            if (activeTags.some((t) => t.replace(/^#/, '').trim().toLowerCase() === normalized)) {
                const nextTags = activeTags.filter((t) => t.replace(/^#/, '').trim().toLowerCase() !== normalized);
                navigate(`/search?q=${encodeURIComponent(nextTags.join(','))}${category !== 'everything' ? `&category=${category}` : ''}`);
            }
        }
    };

    const commitOrCloseSearchTag = (rawVal: string) => {
        const cleaned = rawVal.replace(/\s+/g, '').replace(/^#/, '').trim();
        if (cleaned) {
            const formatted = `#${cleaned}`;
            const exists = activeTags.some(
                (t) => t.replace(/^#/, '').trim().toLowerCase() === cleaned.toLowerCase()
            );
            const nextTags = exists ? activeTags : [...activeTags, formatted];
            navigate(`/search?q=${encodeURIComponent(nextTags.join(','))}${category !== 'everything' ? `&category=${category}` : ''}`);
        }
        setNewTagInput('');
        setIsAddingTag(false);
    };
    
    // Sync local state if URL changes externally
    useEffect(() => {
        setSearchQuery('');
        setActiveTags(tags);
    }, [query]);

    const dynamicTagSuggestions = useMemo(() => {
        const defaultInterestPool: TrendingInterestTag[] = [
            { id: 'sug_cyberpunk', name: '#Cyberpunk', rawName: 'Cyberpunk', count: 428, heat: 950, isInterestMatch: true, trend: 'up' },
            { id: 'sug_cosplay', name: '#Cosplay', rawName: 'Cosplay', count: 381, heat: 890, isInterestMatch: true, trend: 'up' },
            { id: 'sug_neonnoir', name: '#NeonNoir', rawName: 'NeonNoir', count: 294, heat: 820, isInterestMatch: false, trend: 'up' },
            { id: 'sug_photography', name: '#Photography', rawName: 'Photography', count: 260, heat: 780, isInterestMatch: true, trend: 'up' },
            { id: 'sug_ticketpool', name: '#TicketPool', rawName: 'TicketPool', count: 245, heat: 760, isInterestMatch: false, trend: 'up' },
            { id: 'sug_digitalart', name: '#DigitalArt', rawName: 'DigitalArt', count: 210, heat: 710, isInterestMatch: false, trend: 'stable' },
            { id: 'sug_arcade', name: '#ArcadeDrops', rawName: 'ArcadeDrops', count: 185, heat: 690, isInterestMatch: false, trend: 'up' },
        ];
        const mergedMap = new Map<string, TrendingInterestTag>();
        [...trendingInterestTags, ...defaultInterestPool].forEach((t) => {
            const k = t.rawName.toLowerCase();
            if (!mergedMap.has(k)) mergedMap.set(k, t);
        });
        const list = Array.from(mergedMap.values());
        const needle = searchQuery.trim().replace(/^#/, '').toLowerCase();
        if (!needle) return list.slice(0, 10);
        return list
            .filter((t) => t.rawName.toLowerCase().includes(needle) || t.name.toLowerCase().includes(needle))
            .slice(0, 10);
    }, [trendingInterestTags, searchQuery]);

    const handleSearchSubmit = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter' && searchQuery.trim()) {
            const newQuery = [...activeTags, searchQuery.trim()].filter(Boolean).join(',');
            setSearchQuery('');
            navigate(`/search?q=${encodeURIComponent(newQuery)}&category=${category}`);
        }
    };

    useEffect(() => {
        // Check Pride Status
        if (query && query.startsWith('#')) {
             const tag = query;
             const prideTags = db.getPrideTags();
             setIsPrided(prideTags.includes(tag));
        } else {
            setIsPrided(false);
        }

        const fetchResults = async () => {
            setLoading(true);
            setIsFallback(false);
            await new Promise(r => setTimeout(r, 600));

            // 1. Fetch Real + Seeded Content
            let allContent = await db.getPosts();

            // 2. Generate Extra Mock Data for dense search results
            const extraMocks: any[] = [];
            
            // 3. Generate Mock Creators (Users)
            const mockUsers: any[] = [];

            // 4. Generate Mock Tags
            const mockTags: any[] = [];

            // 5. Generate Specific Post Mocks
            const specificPostMocks: any[] = [];

            // 5.5 Generate Mock Arcade Games
            const ALL_GAMES = [
                { id: 'miner', title: 'Time Miner', desc: 'Click & Earn', color: 'bg-yellow-600', image: getShatterImage('arcade_miner'), multiplier: '100PTS', type: 'ARCADE' },
                { id: 'heads', title: 'Flip Fate', desc: 'Heads or Tails', color: 'bg-amber-500', image: getShatterImage('arcade_101'), multiplier: '2X', type: 'ARCADE' },
                { id: 'rps', title: 'Tactical Arena', desc: 'Rock Paper Scissors', color: 'bg-pink-500', image: getShatterImage('arcade_102'), multiplier: '2X', type: 'ARCADE' },
                { id: 'wheel', title: 'Neon Wheel', desc: 'Spin to Win', color: 'bg-purple-500', image: getShatterImage('arcade_103'), multiplier: '10X', type: 'ARCADE' },
                { id: 'guess', title: 'Neural Guess', desc: 'Higher or Lower', color: 'bg-blue-500', image: getShatterImage('arcade_104'), multiplier: 'Variable', type: 'ARCADE' },
                { id: 'dice', title: 'Cosmic Dice', desc: 'Roll the Bones', color: 'bg-emerald-500', image: getShatterImage('arcade_105'), multiplier: '5X', type: 'ARCADE' },
                { id: 'ace', title: 'Ace Hunter', desc: 'Find the Card', color: 'bg-slate-500', image: getShatterImage('arcade_106'), multiplier: '3X', type: 'ARCADE' },
                { id: 'crypto_slots', title: 'Slot Machine', desc: 'Match Symbols', color: 'bg-orange-500', image: getShatterImage('arcade_107'), multiplier: '100X', type: 'ARCADE' },
                { id: 'roulette', title: 'Roulette', desc: 'Red or Black', color: 'bg-red-600', image: getShatterImage('arcade_108'), multiplier: '14X', type: 'ARCADE' },
                { id: 'keno', title: 'Keno Grid', desc: 'Pick Numbers', color: 'bg-indigo-500', image: getShatterImage('arcade_109'), multiplier: 'Variable', type: 'ARCADE' },
                { id: 'blackjack', title: 'Blackjack', desc: 'Hit or Stand', color: 'bg-green-600', image: getShatterImage('arcade_110'), multiplier: '2.5X', type: 'ARCADE' },
                { id: 'mines', title: 'Mines', desc: 'Extraction', color: 'bg-red-800', image: getShatterImage('arcade_111'), multiplier: 'Scaling', type: 'ARCADE' },
                { id: 'color', title: 'Color Predict', desc: 'Blue or Red', color: 'bg-cyan-500', image: getShatterImage('arcade_112'), multiplier: '1.9X', type: 'ARCADE' },
                { id: 'crazy', title: 'Crazy Times', desc: 'Wheel Bonus', color: 'bg-yellow-500', image: getShatterImage('arcade_113'), multiplier: '500X', type: 'ARCADE' },
                { id: 'double', title: 'Double Risk', desc: 'Risk it all', color: 'bg-zinc-500', image: getShatterImage('arcade_114'), multiplier: '2X++', type: 'ARCADE' },
            ];

            allContent = [...allContent, ...extraMocks, ...specificPostMocks, ...ALL_GAMES];

            // 6. Filter by Query tokens & Mode
            const queryTokens = query
                .split(',')
                .map((t) => t.replace(/^#/, '').trim().toLowerCase())
                .filter(Boolean);

            const scoreTokenMatches = (p: any): number => {
                if (queryTokens.length === 0) return 0;
                const username = p.user?.username || (typeof p.user === 'string' ? p.user : '');
                const t = p.title || '';
                const c = p.content || '';
                const cat = p.category || '';
                const itemTags = Array.isArray(p.tags) ? p.tags : [];
                const searchStr = `${t} ${c} ${itemTags.join(' ')} ${cat} ${username}`.toLowerCase();
                return queryTokens.reduce((acc, tok) => (searchStr.includes(tok) ? acc + 1 : acc), 0);
            };

            let searchResults = allContent.filter((p: any) => {
                if (!isNaughtyMode && p.isAdult) return false;
                if (p.type === 'RESOURCE') return false;

                if (mode === 'interest') {
                    const itemTags = Array.isArray(p.tags) ? p.tags : [];
                    const userTags = p.user?.tags || [];
                    const combined = [...itemTags, ...userTags, p.category || ''].map((x) => String(x).toLowerCase());
                    if (userInterests.length > 0) {
                        return combined.some((tag) =>
                            userInterests.some((myTag) => tag.includes(myTag.toLowerCase()) || myTag.toLowerCase().includes(tag))
                        );
                    }
                    return queryTokens.length === 0 || scoreTokenMatches(p) > 0;
                }

                if (queryTokens.length === 0) return true;
                return scoreTokenMatches(p) > 0;
            });

            if (excludedTags.length > 0) {
                const cleanedExcl = excludedTags.map((t) => t.replace(/^#/, '').trim());
                searchResults = filterByMultiTagsAndQuery(searchResults, [], cleanedExcl);
            }

            // 6.5 Priority Sorting (Query Relevance -> LuciStar -> Interest Match -> Verified -> Heat)
            searchResults.sort((a: any, b: any) => {
                const matchDiff = scoreTokenMatches(b) - scoreTokenMatches(a);
                if (matchDiff !== 0) return matchDiff;

                if (a.user?.isLuciStar && !b.user?.isLuciStar) return -1;
                if (!a.user?.isLuciStar && b.user?.isLuciStar) return 1;

                if (a.user?.isInterestMatch && !b.user?.isInterestMatch) return -1;
                if (!a.user?.isInterestMatch && b.user?.isInterestMatch) return 1;

                if (a.user?.isVerified && !b.user?.isVerified) return -1;
                if (!a.user?.isVerified && b.user?.isVerified) return 1;

                return (b.heat || 0) - (a.heat || 0);
            });

            // Fallback if no results
            if (searchResults.length === 0) {
                setIsFallback(true);
                searchResults = allContent
                    .filter((p: any) => (!isNaughtyMode ? !p.isAdult : true) && p.type !== 'RESOURCE')
                    .sort(() => 0.5 - Math.random())
                    .slice(0, 20);
            }

            // 6.8 Build Trending Tags tailored to User Interests & Search Query Results
            const dbTrends = await db.getTrends('general').catch(() => []);
            const tagStats = new Map<string, { rawName: string; count: number; heat: number; isInterestMatch: boolean }>();

            const registerTag = (raw: string, heatWeight = 100, baseCount = 1) => {
                const cleaned = String(raw || '').replace(/^#/, '').trim();
                if (!cleaned || cleaned.length < 2) return;
                const key = cleaned.toLowerCase();
                const isInterest = userInterests.some(
                    (ui) => ui.toLowerCase() === key || ui.toLowerCase().includes(key) || key.includes(ui.toLowerCase())
                );
                const existing = tagStats.get(key);
                if (existing) {
                    existing.count += baseCount;
                    existing.heat += heatWeight;
                    existing.isInterestMatch = existing.isInterestMatch || isInterest;
                } else {
                    tagStats.set(key, {
                        rawName: cleaned.charAt(0).toUpperCase() + cleaned.slice(1),
                        count: baseCount,
                        heat: heatWeight,
                        isInterestMatch: isInterest,
                    });
                }
            };

            userInterests.forEach((interest, idx) => registerTag(interest, 900 - idx * 45, 4));

            (Array.isArray(dbTrends) ? dbTrends : []).forEach((tr: any) => {
                const label = tr.tag || tr.name || '';
                registerTag(label, Number(tr.count || 300), Math.max(1, Math.round(Number(tr.count || 12) / 10)));
            });

            [...searchResults, ...allContent.slice(0, 24)].forEach((item: any) => {
                const itemHeat = Number(item.heat || 250);
                if (Array.isArray(item.tags)) {
                    item.tags.forEach((tg: string) => registerTag(tg, itemHeat, 1));
                }
                if (item.category) {
                    registerTag(item.category, Math.round(itemHeat * 0.6), 1);
                }
            });

            const computedTrendingTags: TrendingInterestTag[] = Array.from(tagStats.entries())
                .map(([key, info]) => ({
                    id: `trend_${key}`,
                    name: `#${info.rawName}`,
                    rawName: info.rawName,
                    count: info.count,
                    heat: info.heat,
                    isInterestMatch: info.isInterestMatch,
                    trend: (info.isInterestMatch || info.heat >= 500 ? 'up' : 'stable') as 'up' | 'stable',
                }))
                .sort((a, b) => {
                    if (a.isInterestMatch !== b.isInterestMatch) return a.isInterestMatch ? -1 : 1;
                    return b.heat - a.heat || b.count - a.count;
                })
                .slice(0, 10);

            setTrendingInterestTags(computedTrendingTags);

            // 7. Group Results for specific tabs
            const groups: Record<string, any[]> = {
                shorts: [],
                photos: [],
                videos: [],
                comics: [],
                collection: [],
                posts: [],
                users: mockUsers,
                tags: computedTrendingTags.map((t) => ({
                    id: t.id,
                    name: t.name,
                    posts: t.count,
                    trend: t.trend,
                })),
                arcade: []
            };

            searchResults.forEach((item: any) => {
                if (item.type === 'SHORT') groups.shorts.push(item);
                else if (item.type === 'PHOTO') groups.photos.push(item);
                else if (item.type === 'VIDEO') groups.videos.push(item);
                else if (item.type === 'COMIC') groups.comics.push(item);
                else if (item.type === 'COLLECTION' || item.type === 'PRODUCT') groups.collection.push(item);
                else if (item.type === 'ARCADE') groups.arcade.push(item);
                else groups.posts.push(item);
            });

            setGroupedResults(groups);
            
            // Set all items for Masonry Grid ("All Results" View)
            setAllItems([...specificPostMocks, ...searchResults]);
            
            setLoading(false);
        };
        
        fetchResults();
    }, [query, mode, isNaughtyMode, refreshKey, userInterests, excludedTags]);

    const handlePrideToggle = () => {
        if (!query || !query.startsWith('#')) return;
        db.togglePrideTag(query);
        setIsPrided(!isPrided);
    };

    const getActiveList = () => {
        switch(category) {
            case 'shorts': return groupedResults.shorts || [];
            case 'photos': return groupedResults.photos || [];
            case 'videos': return groupedResults.videos || [];
            case 'comics': return groupedResults.comics || [];
            case 'collection': return groupedResults.collection || [];
            case 'posts': return groupedResults.posts || []; 
            case 'users': return groupedResults.users || [];
            case 'tags': return groupedResults.tags || [];
            case 'arcade': return groupedResults.arcade || [];
            case 'everything': return allItems;
            default: return [];
        }
    };
    
    const updateCategory = (cat: string) => {
        setSearchParams(prev => {
            const newParams = new URLSearchParams(prev);
            newParams.set('category', cat);
            return newParams;
        });
    };

    return (
        <div className="min-h-screen bg-[#151820] pb-20 overflow-x-hidden">
            <StickyContainer className="px-4 md:px-6 bg-[#181b23]/95">
                <div className="flex flex-col gap-3">
                    <div className="flex flex-wrap items-center gap-3">
                        {/* Search Bar with Dynamic Trending Tags Multi-Select Dropdown */}
                        <div ref={searchInputContainerRef} className="relative flex-1 min-w-[240px]">
                            <div className="flex items-center gap-2 bg-[#232836] rounded-[6px] p-1.5 flex-1 shadow-inner transition-colors">
                                <SearchIcon size={17} className="text-gray-400 ml-2.5" />
                                <input 
                                    type="text"
                                    value={searchQuery}
                                    onFocus={() => setIsSearchInputFocused(true)}
                                    onChange={(e) => {
                                        setSearchQuery(e.target.value);
                                        setIsSearchInputFocused(true);
                                    }}
                                    onKeyDown={handleSearchSubmit}
                                    placeholder="Search creators, content, or trending tags..."
                                    className="bg-transparent text-white outline-none flex-1 px-2 py-1.5 text-sm font-medium placeholder-gray-500"
                                />
                                {activeTags.length > 0 && (
                                    <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-[4px] bg-[#fb8a55]/20 text-[#fb8a55] text-[10px] font-black tabular-nums">
                                        {activeTags.length} +
                                    </span>
                                )}
                                {excludedTags.length > 0 && (
                                    <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-[4px] bg-rose-500/20 text-rose-300 text-[10px] font-black tabular-nums">
                                        {excludedTags.length} -
                                    </span>
                                )}
                                {searchQuery && (
                                    <button type="button" onClick={() => setSearchQuery('')} className="p-1.5 text-gray-400 hover:text-white cursor-pointer">
                                        <X size={15} />
                                    </button>
                                )}
                            </div>

                            {isSearchInputFocused && (
                                <div className="absolute top-full left-0 right-0 mt-2 bg-[#1a1e28]/95 backdrop-blur-2xl border border-white/10 rounded-[8px] shadow-2xl z-50 overflow-hidden divide-y divide-white/10">
                                    <div className="px-4 py-2 flex items-center justify-between text-[10px] font-black uppercase tracking-widest text-gray-400">
                                        <span className="flex items-center gap-1.5">
                                            <TrendingUp size={12} className="text-[#fb8a55]" />
                                            {searchQuery.trim()
                                                ? `Trending Tags Matching "${searchQuery.trim()}"`
                                                : 'Trending Tags (+ Include / - Exclude)'}
                                        </span>
                                        <span className="text-[#fb8a55]">Multi-Filter</span>
                                    </div>
                                    <div className="p-3 flex flex-wrap gap-2 max-h-56 overflow-y-auto">
                                        {dynamicTagSuggestions.map((tag) => {
                                            const isSelected = activeTags.some(
                                                (a) => a.replace(/^#/, '').trim().toLowerCase() === tag.rawName.toLowerCase()
                                            );
                                            const isExcluded = excludedTags.some(
                                                (e) => e.replace(/^#/, '').trim().toLowerCase() === tag.rawName.toLowerCase()
                                            );
                                            return (
                                                <div
                                                    key={tag.id}
                                                    className={`inline-flex items-center rounded-[5px] overflow-hidden transition-all ${
                                                        isSelected
                                                            ? 'bg-[#fb8a55] text-[#14161e]'
                                                            : isExcluded
                                                                ? 'bg-rose-500/25 text-rose-200'
                                                                : 'bg-[#232836] text-gray-200'
                                                    }`}
                                                >
                                                    <button
                                                        type="button"
                                                        onClick={() => toggleSearchTag(tag.rawName)}
                                                        className="px-2.5 py-1.5 text-[10px] font-black uppercase tracking-wider flex items-center gap-1.5 cursor-pointer hover:opacity-90"
                                                    >
                                                        {isSelected ? <Check size={11} strokeWidth={3} /> : <Hash size={10} />}
                                                        <span>{tag.rawName}</span>
                                                        <span className="text-[9px] font-mono opacity-75 tabular-nums">{tag.count}</span>
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => toggleExcludeTag(tag.rawName)}
                                                        title={`Exclude #${tag.rawName}`}
                                                        className={`px-2 py-1.5 text-[10px] font-black cursor-pointer transition-colors ${
                                                            isExcluded
                                                                ? 'bg-rose-500 text-white'
                                                                : isSelected
                                                                    ? 'bg-black/15 text-[#14161e] hover:bg-rose-500 hover:text-white'
                                                                    : 'bg-[#1a1e28] text-gray-400 hover:bg-rose-500/80 hover:text-white'
                                                        }`}
                                                    >
                                                        <Minus size={11} strokeWidth={3} />
                                                    </button>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Single Category Drop Option + Refresh Button (Content Header Style) */}
                        <div className="flex items-center gap-2 shrink-0">
                            <div className="relative">
                                <select
                                    aria-label="Search Category"
                                    value={category}
                                    onChange={(e) => updateCategory(e.target.value)}
                                    className="appearance-none bg-[#232836] hover:bg-[#2c3244] text-white text-xs font-black uppercase tracking-wider rounded-[6px] pl-3.5 pr-9 py-2.5 outline-none cursor-pointer transition-colors"
                                >
                                    {SEARCH_FILTERS.map((f) => (
                                        <option key={f.id} value={f.id}>
                                            {f.label}
                                        </option>
                                    ))}
                                </select>
                                <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#fb8a55] pointer-events-none" />
                            </div>

                            <button 
                                type="button"
                                onClick={refresh}
                                className="px-3.5 py-2.5 bg-[#232836] hover:bg-[#2c3244] rounded-[6px] text-gray-300 hover:text-[#fb8a55] transition-all flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider cursor-pointer whitespace-nowrap"
                                title="Refresh Content"
                            >
                                <RotateCcw size={14} className={loading ? "animate-spin text-[#fb8a55]" : ""} />
                                <span className="hidden sm:inline">{loading ? 'Refreshing' : 'Refresh'}</span>
                            </button>
                        </div>
                    </div>

                    {/* Active Include/Exclude Tags + Add Tag Strip */}
                    <div className="flex items-center justify-between gap-4">
                        <div className="flex flex-wrap items-center gap-2 py-1 flex-1">
                            {activeTags.map(tag => (
                                <div key={tag} className="inline-flex items-center bg-[#fb8a55]/20 text-[#fb8a55] rounded-[5px] overflow-hidden">
                                    <span className="px-2.5 py-1 text-[10px] font-black uppercase tracking-widest">
                                        + {tag}
                                    </span>
                                    <button
                                        type="button"
                                        onClick={() => toggleExcludeTag(tag)}
                                        className="px-1.5 py-1 text-gray-300 hover:text-rose-400 cursor-pointer"
                                        title={`Switch ${tag} to excluded (-)`}
                                    >
                                        <Minus size={11} />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            const newTags = activeTags.filter(t => t !== tag);
                                            navigate(`/search?q=${encodeURIComponent(newTags.join(','))}${category !== 'everything' ? `&category=${category}` : ''}`);
                                        }}
                                        className="px-1.5 py-1 text-gray-300 hover:text-white cursor-pointer"
                                        title={`Remove ${tag}`}
                                    >
                                        <X size={11} />
                                    </button>
                                </div>
                            ))}

                            {excludedTags.map(tag => (
                                <div key={`ex-${tag}`} className="inline-flex items-center bg-rose-500/20 text-rose-300 rounded-[5px] overflow-hidden">
                                    <span className="px-2.5 py-1 text-[10px] font-black uppercase tracking-widest">
                                        - {tag}
                                    </span>
                                    <button
                                        type="button"
                                        onClick={() => toggleExcludeTag(tag)}
                                        className="px-1.5 py-1 text-rose-200 hover:text-white cursor-pointer"
                                        title={`Remove exclusion ${tag}`}
                                    >
                                        <X size={11} />
                                    </button>
                                </div>
                            ))}

                            {isAddingTag ? (
                                <form
                                    onSubmit={(e) => {
                                        e.preventDefault();
                                        commitOrCloseSearchTag(newTagInput);
                                    }}
                                    className="inline-flex items-center bg-[#232836] rounded-[5px] px-3 py-1 gap-1.5"
                                >
                                    <input
                                        type="text"
                                        autoFocus
                                        value={newTagInput}
                                        onChange={(e) => {
                                            const val = e.target.value;
                                            if (/\s/.test(val)) {
                                                commitOrCloseSearchTag(val);
                                                return;
                                            }
                                            setNewTagInput(val);
                                        }}
                                        onKeyDown={(e) => {
                                            if (e.key === ' ') {
                                                e.preventDefault();
                                                commitOrCloseSearchTag(newTagInput);
                                            } else if (e.key === 'Escape') {
                                                e.preventDefault();
                                                setNewTagInput('');
                                                setIsAddingTag(false);
                                            }
                                        }}
                                        placeholder="Tag + space..."
                                        className="bg-transparent text-[10px] font-bold text-white placeholder:text-gray-500 outline-none w-24"
                                    />
                                    <button type="submit" className="text-[#fb8a55] hover:text-white cursor-pointer" title="Add Tag">
                                        <Plus size={12} strokeWidth={3} />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setNewTagInput('');
                                            setIsAddingTag(false);
                                        }}
                                        className="text-gray-400 hover:text-white cursor-pointer"
                                        title="Cancel"
                                    >
                                        <X size={12} />
                                    </button>
                                </form>
                            ) : (
                                <button
                                    type="button"
                                    onClick={() => setIsAddingTag(true)}
                                    className="h-7 px-2.5 rounded-[5px] bg-[#232836] text-gray-300 hover:text-[#fb8a55] flex items-center gap-1 text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer shrink-0 whitespace-nowrap"
                                    title="Add Tag"
                                >
                                    <Plus size={12} /> Tag
                                </button>
                            )}
                        </div>
                       
                        <div className="flex items-center gap-2 shrink-0">
                           {query.startsWith('#') && (
                               <button 
                                   type="button"
                                   onClick={handlePrideToggle}
                                   className={`flex items-center gap-1.5 px-4 py-1.5 rounded-[5px] text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap ${
                                       isPrided 
                                       ? 'bg-[#232836] text-[#fb8a55]' 
                                       : 'bg-[#fb8a55] text-[#14161e] hover:bg-[#ffa57a]'
                                   }`}
                               >
                                   {isPrided ? <Check size={13} strokeWidth={3} /> : <Plus size={13} strokeWidth={3} />}
                                   {isPrided ? 'Prided' : 'Pride'}
                               </button>
                           )}
                        </div>
                    </div>
                </div>
            </StickyContainer>

             <div className="w-full px-4 md:px-6 py-6 space-y-6">
                 {/* Interest & Trending Tags Row with + Include and - Exclude Minus Buttons */}
                 {trendingInterestTags.length > 0 && (
                    <section className="bg-[#1a1e28] rounded-[6px] p-4 space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                                <TrendingUp size={15} className="text-[#fb8a55]" />
                                <h2 className="text-xs font-black text-white uppercase tracking-wider">
                                    Trending Tags
                                </h2>
                                <span className="text-[10px] font-bold text-gray-400">
                                    Click tag to include (+) or minus (-) to exclude
                                </span>
                            </div>

                            {(activeTags.length > 0 || excludedTags.length > 0) && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        setExcludedTags([]);
                                        navigate(`/search${category !== 'everything' ? `?category=${category}` : ''}`);
                                    }}
                                    className="px-3 py-1 rounded-[4px] bg-[#232836] text-[10px] font-black uppercase tracking-wider text-gray-300 hover:text-white cursor-pointer transition-colors whitespace-nowrap"
                                >
                                    Reset Tags
                                </button>
                            )}
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                            {trendingInterestTags.map((item) => {
                                const isActive = activeTags.some(
                                    (at) => at.replace(/^#/, '').trim().toLowerCase() === item.rawName.toLowerCase()
                                );
                                const isExcluded = excludedTags.some(
                                    (ex) => ex.replace(/^#/, '').trim().toLowerCase() === item.rawName.toLowerCase()
                                );
                                return (
                                    <div
                                        key={item.id}
                                        className={`inline-flex items-center rounded-[5px] overflow-hidden transition-all ${
                                            isActive
                                                ? 'bg-[#fb8a55]/25 text-white ring-1 ring-[#fb8a55]'
                                                : isExcluded
                                                    ? 'bg-rose-500/20 text-rose-200 ring-1 ring-rose-500/60'
                                                    : 'bg-[#232836] text-gray-200'
                                        }`}
                                    >
                                        <button
                                            type="button"
                                            onClick={() => toggleSearchTag(item.rawName)}
                                            className="px-3 py-1.5 text-left cursor-pointer flex items-center gap-1.5 hover:text-white"
                                        >
                                            {item.isInterestMatch && (
                                                <Sparkles size={11} className="text-[#fb8a55]" />
                                            )}
                                            <span className="text-[11px] font-black tracking-tight">{item.name}</span>
                                            <span className="text-[10px] font-mono text-gray-400 tabular-nums">
                                                {item.count}
                                            </span>
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => toggleExcludeTag(item.rawName)}
                                            title={`Exclude ${item.name}`}
                                            className={`px-2 py-1.5 cursor-pointer transition-colors ${
                                                isExcluded
                                                    ? 'bg-rose-500 text-white'
                                                    : 'bg-[#1a1e28] text-gray-400 hover:bg-rose-500/80 hover:text-white'
                                            }`}
                                        >
                                            <Minus size={11} strokeWidth={3} />
                                        </button>
                                    </div>
                                );
                            })}
                        </div>
                    </section>
                 )}

                 {/* Keep content visible during refresh; show subtle inline refresh banner instead of blanking */}
                 <div className="w-full space-y-4">
                    {loading && (
                        <div className="flex items-center justify-between px-4 py-2.5 rounded-[6px] bg-[#1a1e28] text-xs font-bold text-gray-300">
                            <span className="flex items-center gap-2">
                                <Loader2 size={14} className="animate-spin text-[#fb8a55]" />
                                Updating results in {SEARCH_FILTERS.find((f) => f.id === category)?.label || 'All Results'}...
                            </span>
                            <span className="text-[10px] uppercase tracking-wider text-[#fb8a55] tabular-nums">
                                {getActiveList().length} items shown
                            </span>
                        </div>
                    )}

                    {isFallback && category === 'everything' && (
                        <div className="p-3 bg-[#1a1e28] rounded-[6px] text-center">
                            <p className="text-gray-300 text-xs font-bold uppercase tracking-widest">No exact matches found. Showing recommended content:</p>
                        </div>
                    )}
                    
                    {category === 'users' ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                            {getActiveList().map((user, index) => (
                                <div key={`${user.id}-${index}`} className="bg-[#1a1e28] hover:bg-[#232836] rounded-[8px] p-4 flex flex-col gap-3 transition-all cursor-pointer" onClick={() => navigate(`/profile/${user.username}`)}>
                                    <div className="flex items-center gap-4">
                                        <img src={user.avatar} referrerPolicy="no-referrer" className="w-16 h-16 rounded-full object-cover" alt={user.displayName} />
                                        <div className="flex-1 min-w-0">
                                            <h4 className="font-bold text-white truncate flex items-center gap-1">
                                                {user.displayName}
                                                {user.isVerified && <Check size={12} className="text-blue-400" />}
                                                {user.isInterestMatch && <Sparkles size={12} className="text-[#fb8a55]" />}
                                            </h4>
                                            <p className="text-xs text-gray-400 truncate">@{user.username}</p>
                                            <p className="text-[10px] text-gray-400 mt-1 truncate tabular-nums">{user.followers?.toLocaleString() || 0} Followers</p>
                                        </div>
                                        <button type="button" className="px-3.5 py-1.5 bg-[#fb8a55] text-[#14161e] text-[10px] font-black uppercase tracking-widest rounded-[5px] hover:bg-[#ffa57a] transition-colors whitespace-nowrap">
                                            Follow
                                        </button>
                                    </div>
                                    {(user.tags?.length > 0 || user.interests?.length > 0) && (
                                        <div className="mt-2 pt-2 border-t border-white/5">
                                            <p className="text-[9px] text-pink-300 uppercase tracking-widest font-bold mb-1.5 flex items-center gap-1">
                                                <Heart size={10} className="text-pink-400" /> Intimacy Tags
                                            </p>
                                            <div className="flex flex-wrap gap-1">
                                                {(user.tags || user.interests || []).slice(0, 3).map((tag: string, i: number) => (
                                                    <span key={i} className="text-[9px] px-2 py-0.5 bg-pink-500/15 rounded-[4px] text-pink-300 flex items-center gap-1">
                                                        <Hash size={8} />
                                                        {tag}
                                                    </span>
                                                ))}
                                                {(user.tags || user.interests || []).length > 3 && (
                                                    <span className="text-[9px] px-2 py-0.5 bg-[#232836] rounded-[4px] text-gray-400">
                                                        +{(user.tags || user.interests || []).length - 3}
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                            ) : category === 'arcade' ? (
                                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                                    {getActiveList().map((game, index) => (
                                        <div 
                                            key={`${game.id}-${index}`} 
                                            className="bg-[#1a1e28] rounded-2xl overflow-hidden group transition-all cursor-pointer flex flex-col relative hover:bg-[#232836] shadow-lg" 
                                            onClick={() => navigate(`/arcade/${game.id}`)}
                                        >
                                            <div className="aspect-[16/9] bg-[#151820] relative overflow-hidden">
                                                <img src={game.image} referrerPolicy="no-referrer" className="w-full h-full object-cover opacity-80 group-hover:scale-105 transition-all duration-500" alt={game.title} />
                                                <div className="absolute top-3 left-3 bg-[#fb8a55] text-[#14161e] text-[10px] font-black px-2.5 py-0.5 rounded-lg uppercase z-10 tabular-nums">
                                                    {game.multiplier}
                                                </div>
                                                <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#151820]/50 opacity-0 group-hover:opacity-100 transition-all z-20">
                                                    <button type="button" className="bg-[#fb8a55] text-[#14161e] font-black px-5 py-2 rounded-xl text-[10px] uppercase tracking-wider flex items-center gap-2 hover:bg-[#ffa070] transition-colors whitespace-nowrap">
                                                        <span>Play Now</span> <ArrowRight size={12} />
                                                    </button>
                                                </div>
                                            </div>

                                            <div className="p-4 flex flex-col flex-1 relative z-10">
                                                <div className="flex items-center gap-3">
                                                    <div className="p-2 rounded-xl bg-[#232836] text-[#fb8a55] shrink-0">
                                                        <Gamepad2 size={22} />
                                                    </div>
                                                    <div className="min-w-0">
                                                        <h3 className="text-sm font-black text-white uppercase tracking-wide leading-none truncate">{game.title}</h3>
                                                        <p className="text-[11px] text-gray-400 font-semibold mt-1 truncate">{game.desc}</p>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : category === 'tags' ? (
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                                    {getActiveList().map((tag, index) => (
                                        <HashtagCard 
                                            key={`${tag.id}-${index}`} 
                                            tag={{
                                                id: tag.id,
                                                tag: tag.name.startsWith('#') ? tag.name : `#${tag.name}`,
                                                count: tag.posts?.toLocaleString() || '0',
                                                trend: 'stable'
                                            }} 
                                        />
                                    ))}
                                </div>
                            ) : category === 'posts' ? (
                                <div className="columns-1 sm:columns-3 gap-4 space-y-4">
                                     {getActiveList().map((item, index) => (
                                        <div key={`${item.id}-${index}`} className="break-inside-avoid mb-4 block w-full">
                                            <PostCard 
                                                id={item.id}
                                                type={item.type}
                                                content={item.content}
                                                pollData={item.pollData}
                                                author={item.user}
                                                heat={item.heat}
                                                date={new Date(item.timestamp).toLocaleDateString()}
                                                compact={true}
                                                masonry={true}
                                                hideTags={false}
                                                tags={item.tags} // Pass tags explicitly if available
                                                onTip={(id) => setSelectedPostId(id)}
                                                onCommentClick={(id) => setSelectedPostId(id)}
                                            />
                                        </div>
                                     ))}
                                </div>
                            ) : (
                                <MasonryGrid 
                                    items={getActiveList()} 
                                    onTip={(id) => setSelectedPostId(id)}
                                    onCommentClick={(id) => setSelectedPostId(id)}
                                    className="columns-1 sm:columns-3 gap-4 space-y-4 w-full"
                                />
                            )}
                        </div>
                        
                    {!loading && getActiveList().length === 0 && !isFallback && (
                         <div className="text-center py-20 opacity-70">
                             <SearchIcon size={44} className="mx-auto mb-3 text-gray-500" />
                             <h3 className="text-lg font-bold text-white mb-1">No results found</h3>
                             <p className="text-xs text-gray-400">Try adjusting your category dropdown or tag filters</p>
                         </div>
                    )}
             </div>
        </div>
    );
}
