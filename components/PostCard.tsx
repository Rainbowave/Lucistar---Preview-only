
import React, { useState, useRef, useCallback, memo, useMemo, useEffect } from 'react';
import { motion } from 'motion/react';
import { Play, Pause, MessageCircle, Gift, Bookmark, Flame, MoreHorizontal, BarChart2, ShieldCheck, Video, Image as ImageIcon, Smartphone, FileText, Lock, Globe, Star, Crown, Download, Megaphone, Coins, Ticket, Vote, ChevronUp, ChevronDown, Trophy, Award, Sparkles, CheckCircle2, Zap, Dices, AlertCircle, TrendingUp, Check, Plus, Minus, Info, Settings2, MapPin, Target } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { db } from '../services/db';
import { LazyImage } from './LazyImage';
import { authService } from '../services/authService';
import { EditPostModal } from './EditPostModal';
import { Watermark } from './Shared';
import { HeatReactionSlider } from './HeatReactionSlider';
import { getShatterAvatar, getShatterImage, resolveSafeAvatarUrl, resolveSafeMediaUrl } from '../utils/shatterMedia';
import { haptics } from '../utils/haptics';
import { UserHoverCard, HoverUserProfile } from './UserHoverCard';

interface PollOption {
    id: string;
    label: string;
    votes: number;
    image?: string;
    videoUrl?: string;
    isHeader?: boolean;
    logo?: string;
    icon?: string;
    entryCost?: string;
    cueTime?: number;
    pointX?: number;
    pointY?: number;
    pointHint?: string;
}

interface ImageMarker {
    id: string | number;
    x: number;
    y: number;
    label: string;
    votes: number;
    sectionId?: string;
}

interface PointerSection {
    id: string;
    title: string;
    selectionMode?: 'single' | 'multiple';
}

interface PostCardProps {
    id: number | string;
    type: string;
    category?: string;
    date?: string;
    content?: string;
    imageUrl?: string;
    pollData?: { 
        question: string; 
        options?: PollOption[]; 
        type?: 'standard' | 'ticket_pool' | 'pointer_ticket';
        mode?: 'text' | 'media' | 'interactive';
        selectionMode?: 'single' | 'per_section' | 'multiple';
        sections?: PointerSection[];
        ticketPrice?: string;
        poolLsc?: string | number;
        winningOutput?: string | number;
        totalEntries?: number;
        image?: string; 
        videoUrl?: string;
        markers?: ImageMarker[]; 
        endsAt?: string;
        subtitle?: string; 
        tags?: string[];
    };
    isPaid?: boolean;
    price?: string;
    points?: number;
    ownerId?: string;
    privacy?: string;
    author?: { username: string; avatar: string; displayName?: string; isVerified?: boolean; isLuciStar?: boolean; isLuciStarPremium?: boolean; isPremium?: boolean; sexuality?: string };
    tags?: string[];
    isPromoted?: boolean;
    heat?: number;
    onTip: (id: number | string) => void;
    onCommentClick: (id: number | string) => void;
    onReport?: (id: number | string) => void;
    onBlock?: () => void;
    onNotInterested?: () => void;
    onDelete?: (id: number | string) => void;
    isDetailView?: boolean;
    compact?: boolean;
    masonry?: boolean;
    hideMoodBadge?: boolean; 
    isAdult?: boolean;
    hideTags?: boolean;
    imageHeight?: string;
    tipIcon?: string;
    hideUser?: boolean;
    hideTip?: boolean;
    isStudioMode?: boolean;
    onMonetize?: (id: number | string) => void;
    onAnalytics?: (id: number | string) => void;
    onPromote?: (id: number | string) => void;
    isInterestMatch?: boolean;
    sidePreviews?: Array<{
        id: number | string;
        type: string;
        category?: string;
        date?: string;
        content?: string;
        imageUrl?: string;
        tags?: string[];
        heat?: number;
        isPaid?: boolean;
        price?: string;
    }>;
}

const getNumericId = (id: string | number): number => {
    if (typeof id === 'number') return id;
    const nums = id.replace(/\D/g, '');
    return nums ? parseInt(nums) : id.length;
};

const PostCardComponent: React.FC<PostCardProps> = (props) => {
    const { 
        id: initialId, 
        type: initialType, 
        category: initialCategory,
        date: initialDate,
        content: initialContent,
        imageUrl: initialImageUrl,
        pollData: initialPollData,
        isPaid: initialIsPaid = false,
        price: initialPrice,
        ownerId: initialOwnerId,
        privacy: initialPrivacy,
        author: initialAuthor,
        tags: initialTags = [],
        isPromoted: initialIsPromoted = false,
        heat: initialHeatProp,
        onTip, 
        onCommentClick, 
        onDelete,
        isDetailView = false,
        compact = false,
        masonry = false,
        hideTags = false,
        imageHeight,
        hideUser = false,
        hideTip = false,
        isStudioMode = false,
        onMonetize,
        onAnalytics,
        onPromote,
        sidePreviews
    } = props;

    const basePost = useMemo(() => ({
        id: initialId,
        type: initialType,
        category: initialCategory,
        date: initialDate,
        content: initialContent,
        imageUrl: initialImageUrl,
        pollData: initialPollData,
        isPaid: initialIsPaid,
        price: initialPrice,
        ownerId: initialOwnerId,
        privacy: initialPrivacy,
        author: initialAuthor,
        tags: initialTags,
        isPromoted: initialIsPromoted,
        heat: initialHeatProp
    }), [
        initialId, initialType, initialCategory, initialDate, initialContent,
        initialImageUrl, initialPollData, initialIsPaid, initialPrice, initialOwnerId,
        initialPrivacy, initialAuthor, initialTags, initialIsPromoted, initialHeatProp
    ]);

    // Internal state to allow hovering side previews to update the same card
    const [currentPost, setCurrentPost] = useState(basePost);
    const [hoveredPreviewId, setHoveredPreviewId] = useState<string | number | null>(null);
    const [pinnedPreviewId, setPinnedPreviewId] = useState<string | number | null>(null);

    const {
        id, type, category, date, content, imageUrl, pollData, isPaid, price, ownerId, privacy, author, tags, isPromoted, heat: heatProp
    } = currentPost;

    const navigate = useNavigate();
    const currentUser = authService.getCurrentUser();
    const isOwner = currentUser && ownerId && currentUser.id === ownerId;
    const isModerator = currentUser?.role === 'moderator' || currentUser?.role === 'admin';

    const numericId = getNumericId(id);
    const [heat, setHeat] = useState(heatProp || (numericId * 123) % 999);
    const [commentCount] = useState((numericId * 7) % 50);
    const [isLiked, setIsLiked] = useState(false);
    const [isSaved, setIsSaved] = useState(false);
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [unlocked, setUnlocked] = useState(!isPaid);
    const [isFollowing, setIsFollowing] = useState(false);

    // Sync basePost when parent props change
    useEffect(() => {
        setCurrentPost(basePost);
        setHoveredPreviewId(null);
        setPinnedPreviewId(null);
    }, [basePost]);

    // Sync local card sub-states whenever previewed post changes
    useEffect(() => {
        const nextNumId = getNumericId(currentPost.id);
        setHeat(currentPost.heat ?? ((nextNumId * 123) % 999));
        setIsLiked(false);
        setUnlocked(!currentPost.isPaid);
        setLocalPollOptions(currentPost.pollData?.options || []);
        setLocalMarkers(currentPost.pollData?.markers || []);
        setChosenOptionId(currentPost.pollData?.options?.[0]?.id || null);
    }, [currentPost]);

    // Build 3 sibling posts by the same creator for side-rail hover preview
    const sameUserPreviews = useMemo(() => {
        if (sidePreviews && sidePreviews.length > 0) {
            return sidePreviews.slice(0, 3).map((item) => ({
                ...basePost,
                ...item,
                pollData: undefined,
                author: initialAuthor,
                ownerId: initialOwnerId,
                privacy: initialPrivacy || 'public'
            }));
        }

        const creatorLabel = initialAuthor?.displayName || initialAuthor?.username || 'Creator';
        const baseSeed = getNumericId(initialId);
        const variants = [
            {
                suffix: 'set_1',
                type: 'PHOTO',
                category: 'Gallery',
                date: '2H AGO',
                content: `${creatorLabel} · Studio Session Pt. 1 — High-contrast lighting study & behind-the-scenes frames. #studio #editorial`,
                tags: ['studio', 'editorial', 'portrait'],
                heat: 1420 + (baseSeed % 420),
                imageUrl: getShatterImage(baseSeed + 1)
            },
            {
                suffix: 'set_2',
                type: 'PHOTO',
                category: 'Showcase',
                date: '1D AGO',
                content: `${creatorLabel} · Neon Archive Drop — Selected frames curated for subscribers and followers. #neon #archive`,
                tags: ['neon', 'archive', 'visual'],
                heat: 2180 + (baseSeed % 610),
                imageUrl: getShatterImage(baseSeed + 3)
            },
            {
                suffix: 'set_3',
                type: 'COLLECTION',
                category: 'Collection',
                date: '3D AGO',
                content: `${creatorLabel} · Exclusive Collector Pack — Full-resolution plates & texture references. #collection #art`,
                tags: ['collection', 'art', 'drop'],
                heat: 980 + (baseSeed % 350),
                imageUrl: getShatterImage(baseSeed + 5)
            }
        ];

        return variants.map((v) => ({
            ...basePost,
            id: `${initialId}_${v.suffix}`,
            type: v.type,
            category: v.category,
            date: v.date,
            content: v.content,
            imageUrl: v.imageUrl,
            pollData: undefined,
            isPaid: false,
            price: undefined,
            tags: v.tags,
            heat: v.heat,
            author: initialAuthor,
            ownerId: initialOwnerId,
            privacy: initialPrivacy || 'public'
        }));
    }, [sidePreviews, basePost, initialId, initialAuthor, initialOwnerId, initialPrivacy]);

    const handleSidePreviewEnter = (previewItem: typeof basePost) => {
        setHoveredPreviewId(previewItem.id);
        setCurrentPost(previewItem);
    };

    const handleSideRailLeave = () => {
        setHoveredPreviewId(null);
        if (pinnedPreviewId) {
            const pinned = sameUserPreviews.find((p) => p.id === pinnedPreviewId);
            setCurrentPost(pinned || basePost);
        } else {
            setCurrentPost(basePost);
        }
    };

    const handleSidePreviewClick = (e: React.MouseEvent, previewItem: typeof basePost) => {
        e.stopPropagation();
        haptics.tap();
        if (pinnedPreviewId === previewItem.id) {
            setPinnedPreviewId(null);
            setCurrentPost(basePost);
        } else {
            setPinnedPreviewId(previewItem.id);
            setCurrentPost(previewItem);
        }
    };

    // Similar Users Mock Data
    const [similarUsers, setSimilarUsers] = useState<any[]>([]);
    const [carouselIndex, setCarouselIndex] = useState(0);

    useEffect(() => {
        // Mock fetching similar users
        const mockUsers = Array.from({ length: 10 }).map((_, i) => ({
            id: `sim_${i}`,
            username: `user_${i}`,
            displayName: `Similar Star ${i}`,
            avatar: getShatterAvatar(i),
            isLuciStar: i % 3 === 0
        }));
        setSimilarUsers(mockUsers);
    }, []);

    const handleUserClick = (user: any) => {
        navigate(`/profile/${user.username}`);
    };

    const scrollCarousel = (direction: 'up' | 'down') => {
        if (direction === 'up') {
            setCarouselIndex(prev => Math.max(0, prev - 1));
        } else {
            setCarouselIndex(prev => Math.min(similarUsers.length - 3, prev + 1));
        }
    };
    
    useEffect(() => {
        const checkFollow = async () => {
            if (currentUser && ownerId) {
                const following = await db.isFollowing(currentUser.id, ownerId);
                setIsFollowing(following);
            }
        };
        checkFollow();
    }, [currentUser, ownerId]);
    
    // Poll State
    const [hasVoted, setHasVoted] = useState<string | number | null>(null);
    const [localPollOptions, setLocalPollOptions] = useState<PollOption[]>(pollData?.options || []);
    const [localMarkers, setLocalMarkers] = useState<ImageMarker[]>(pollData?.markers || []);

    // New Image Pointer Ticket State (Organized Head Sections + Single/Multiple Selection)
    const [selectedMarkerIds, setSelectedMarkerIds] = useState<(string | number)[]>([]);
    const [hoveredMarkerId, setHoveredMarkerId] = useState<string | number | null>(null);
    const [hasSubmittedPointerTicket, setHasSubmittedPointerTicket] = useState(false);
    const [pointerToast, setPointerToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);
    
    // One-Choice Ticket Pool State (No detail page, farmable in-feed)
    const [chosenOptionId, setChosenOptionId] = useState<string | number | null>(() => {
        return pollData?.options?.[0]?.id || null;
    });
    const [committedOptionId, setCommittedOptionId] = useState<string | number | null>(null);
    const [ticketBuyCount, setTicketBuyCount] = useState<number>(1);
    const [farmedTickets, setFarmedTickets] = useState<Record<string | number, number>>({});
    const [addedPoolLsc, setAddedPoolLsc] = useState<number>(0);
    const [addedVotesCount, setAddedVotesCount] = useState<number>(0);
    const [gambleToast, setGambleToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);
    const [isGambling, setIsGambling] = useState(false);
    
    const [isPlaying, setIsPlaying] = useState(false);
    const [isMuted, setIsMuted] = useState(true);
    const mediaRef = useRef<HTMLVideoElement>(null);
    const [shortCurrentTime, setShortCurrentTime] = useState(0);
    const [shortDuration, setShortDuration] = useState(12);
    const [activeShortPointId, setActiveShortPointId] = useState<string | number | null>(
        () => pollData?.options?.[0]?.id || null
    );
    const [isShortPausedAtPoint, setIsShortPausedAtPoint] = useState(false);
    const triggeredCueIdsRef = useRef<Set<string | number>>(new Set());

    // Identity Logic
    const isAnonymous = privacy === 'anonymous';
    const fallbackUsername = `User_${ownerId || id}`;
    const fallbackAvatar = getShatterAvatar(id);

    const displayUsername = isAnonymous ? 'ANONYMOUS' : (author?.displayName || author?.username || fallbackUsername).toUpperCase();
    const displayHandle = isAnonymous ? '@hidden' : (author?.username ? `@${author.username}` : `@${fallbackUsername}`);
    // Safe access to author.avatar with shatter fallback
    const displayAvatar = isAnonymous ? null : resolveSafeAvatarUrl(author?.avatar, id);
    const isVerified = author?.isVerified !== false; 

    const [hoveredUser, setHoveredUser] = useState<any>(null);
    const [authorHoverRect, setAuthorHoverRect] = useState<DOMRect | null>(null);
    const [isAuthorHoverOpen, setIsAuthorHoverOpen] = useState(false);
    const authorHoverTimeoutRef = useRef<number | null>(null);

    const openAuthorHover = (el: HTMLElement) => {
        if (isAnonymous) return;
        if (authorHoverTimeoutRef.current) {
            window.clearTimeout(authorHoverTimeoutRef.current);
            authorHoverTimeoutRef.current = null;
        }
        setAuthorHoverRect(el.getBoundingClientRect());
        setIsAuthorHoverOpen(true);
    };

    const scheduleCloseAuthorHover = () => {
        if (authorHoverTimeoutRef.current) {
            window.clearTimeout(authorHoverTimeoutRef.current);
        }
        authorHoverTimeoutRef.current = window.setTimeout(() => {
            setIsAuthorHoverOpen(false);
        }, 170);
    };

    const keepAuthorHoverOpen = () => {
        if (authorHoverTimeoutRef.current) {
            window.clearTimeout(authorHoverTimeoutRef.current);
            authorHoverTimeoutRef.current = null;
        }
    };

    const authorHoverProfile: HoverUserProfile = useMemo(() => ({
        id: ownerId || String(id),
        username: author?.username || fallbackUsername,
        displayName: author?.displayName || author?.username || fallbackUsername,
        avatar: displayAvatar,
        isVerified,
        isLuciStar: author?.isLuciStar,
        isLuciStarPremium: author?.isLuciStarPremium,
        followers: 2400 + ((numericId * 317) % 18500),
        heat: heat + 420,
        level: 14 + (numericId % 42),
        isOnline: true,
        accentColor: author?.isLuciStarPremium ? '#fbbf24' : '#fb8a55',
        bio: content ? content.slice(0, 120) : 'Verified LuciSin creator sharing exclusive media, pools & live rooms.',
    }), [ownerId, id, author, fallbackUsername, displayAvatar, isVerified, numericId, heat, content]);

    // Live Running Countdown Timer for Ticket Pools
    const initialHours = useMemo(() => {
        const match = pollData?.endsAt?.match(/(\d+)H/i);
        return match ? Math.max(0, parseInt(match[1], 10) - 1) : 23;
    }, [pollData?.endsAt]);

    const [runningTime, setRunningTime] = useState<{ hours: number; minutes: number; seconds: number }>({
        hours: initialHours,
        minutes: 58,
        seconds: 45
    });

    useEffect(() => {
        const interval = setInterval(() => {
            setRunningTime(prev => {
                if (prev.seconds > 0) {
                    return { ...prev, seconds: prev.seconds - 1 };
                } else if (prev.minutes > 0) {
                    return { ...prev, minutes: prev.minutes - 1, seconds: 59 };
                } else if (prev.hours > 0) {
                    return { hours: prev.hours - 1, minutes: 59, seconds: 59 };
                } else {
                    return { hours: 23, minutes: 59, seconds: 59 };
                }
            });
        }, 1000);
        return () => clearInterval(interval);
    }, []);

    const displayImage = resolveSafeMediaUrl(imageUrl || pollData?.image, id);
    
    // Mock check for interest
    const isInterest = tags.some(tag => ['TECH', 'ART', 'CYBER'].includes(tag.replace('#', '')));

    const postType = (type || 'photo').toUpperCase();
    const isVideo = postType === 'VIDEO';
    const isText = postType === 'TEXT' || postType === 'POST';
    const isPoll = !!pollData || postType === 'POLL';
    const isTicketPool = pollData?.type === 'ticket_pool';
    const isPointerTicket = pollData?.type === 'pointer_ticket';
    const isInteractivePoll = !!pollData?.markers;
    const isMediaPoll = pollData?.mode === 'media';
    const hasVideoPlayer = postType === 'SHORT' || isVideo;
    const displayPrice = price || "5.00";

    const totalVotes = useMemo(() => {
        if (isPointerTicket || isInteractivePoll) return localMarkers.reduce((acc, m) => acc + m.votes, 0);
        return localPollOptions.reduce((acc, opt) => acc + (opt.isHeader ? 0 : opt.votes), 0);
    }, [localPollOptions, localMarkers, isInteractivePoll, isPointerTicket]);

    const displayCategory = category || postType;

    const handlePostClick = useCallback((e: React.MouseEvent) => {
        // Ticket pools & pointer tickets run directly in-feed
        if (isTicketPool || isPointerTicket) return;
        if (isPaid && !unlocked) return; 
        if (!isDetailView) {
            const target = e.target as HTMLElement;
            // Prevent navigation if clicking interactive elements
            if (!target.closest('button') && !target.closest('.interactive') && !target.closest('.poll-element')) {
                if (postType === 'COLLECTION' || postType === 'PRODUCT') navigate(`/collection/view/${id}`);
                else if (postType === 'COMIC') navigate(`/comic/${id}`);
                else if (isVideo) navigate(`/video/${id}`);
                else if (postType === 'SHORT') navigate(`/videos`); 
                else if (postType === 'RESOURCE') navigate(`/resource/${id}`);
                else if (isPoll) navigate(`/poll/${id}`);
                else navigate(`/post/${id}`);
            }
        }
    }, [navigate, id, isDetailView, postType, isVideo, isPoll, isPaid, unlocked, isTicketPool, isPointerTicket]);

    const handleLike = useCallback(async (e: React.MouseEvent) => {
        e.stopPropagation();
        const wasLiked = isLiked;
        if (!wasLiked) haptics.like();
        else haptics.unlike();
        setIsLiked(!wasLiked);
        setHeat(h => !wasLiked ? h + 1 : h - 1);
        try { await api.post(`/posts/${id}/like`, { liked: !wasLiked }); } catch (error) {}
    }, [id, isLiked]);

    const handleUploadOptionLogo = (optionId: string | number, e: React.ChangeEvent<HTMLInputElement>) => {
        e.stopPropagation();
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                const logoUrl = reader.result as string;
                setLocalPollOptions(prev => prev.map(opt => 
                    opt.id === optionId ? { ...opt, logo: logoUrl } : opt
                ));
                setGambleToast({
                    message: '✨ Choice logo uploaded successfully!',
                    type: 'success'
                });
                setTimeout(() => setGambleToast(null), 2500);
            };
            reader.readAsDataURL(file);
        }
    };

    // One-Choice Selection: User picks their chosen option to back
    const handleSelectChoice = (optionId: string | number) => {
        // ONE CHOICE RULE: If already committed to a different choice, prevent multi-contributions!
        if (committedOptionId && committedOptionId !== optionId) {
            haptics.warning();
            const committedOpt = localPollOptions.find(o => o.id === committedOptionId);
            setGambleToast({
                message: `🔒 One Choice Pool: You are already backing "${committedOpt?.label || 'your chosen choice'}". In this ticket pool, all contributions must go to your single chosen choice!`,
                type: 'info'
            });
            setTimeout(() => setGambleToast(null), 4000);
            return;
        }

        haptics.tap();
        setChosenOptionId(optionId);
    };

    // Contribute Tickets Handler: User buys custom number of tickets for their ONE chosen choice
    const handleContributeTickets = useCallback((customQty?: number) => {
        const activeTargetId = committedOptionId || chosenOptionId;
        if (!activeTargetId) {
            haptics.warning();
            setGambleToast({ message: "Please select an option to back first!", type: "error" });
            setTimeout(() => setGambleToast(null), 3000);
            return;
        }

        const qty = customQty !== undefined ? customQty : ticketBuyCount;
        if (!qty || qty <= 0 || isNaN(qty)) {
            haptics.warning();
            setGambleToast({ message: "Please choose at least 1 ticket to contribute.", type: "error" });
            setTimeout(() => setGambleToast(null), 3000);
            return;
        }

        const isFreeVariety = pollData?.subtitle?.toLowerCase().includes('free') || pollData?.question?.toLowerCase().includes('free') || pollData?.mode === 'media' || type === 'VIDEO' || type === 'SHORT' || tags.some(t => t.toLowerCase().includes('free') || t.toLowerCase().includes('variety'));
        const entryFeeNum = isFreeVariety ? 0 : (parseInt(pollData?.ticketPrice || '50', 10) || 50);
        const totalCost = entryFeeNum * qty;
        const user = authService.getCurrentUser();
        const currentBalance = user?.walletBalance ?? user?.coins ?? 0;

        if (totalCost > 0 && currentBalance < totalCost) {
            haptics.warning();
            setGambleToast({
                message: `⚠️ Insufficient LSC! Need ${totalCost.toLocaleString()} LSC (${currentBalance.toLocaleString()} LSC available). Click Get Coins to top up.`,
                type: 'error'
            });
            setTimeout(() => setGambleToast(null), 4000);
            return;
        }

        // Deduct user wallet balance when entry fee > 0
        if (totalCost > 0) {
            authService.updateWalletBalance(-totalCost);
        }

        // Commit user choice to this one choice only
        setCommittedOptionId(activeTargetId);
        setChosenOptionId(activeTargetId);

        // Visual & mobile haptic pulse
        haptics.success();
        setIsGambling(true);
        setTimeout(() => setIsGambling(false), 300);

        // Increment user's tickets for this option
        const newTotal = (farmedTickets[activeTargetId] || 0) + qty;
        setFarmedTickets(prev => ({
            ...prev,
            [activeTargetId]: newTotal
        }));
        setAddedPoolLsc(prev => prev + totalCost);
        setAddedVotesCount(prev => prev + qty);

        // Update local option votes
        const targetOpt = localPollOptions.find(o => o.id === activeTargetId);
        const targetLabel = targetOpt?.label || 'Choice';

        setLocalPollOptions(prev => prev.map(opt => 
            opt.id === activeTargetId ? { ...opt, votes: opt.votes + qty } : opt
        ));

        setGambleToast({
            message: totalCost > 0
                ? `Backed ${qty} ticket${qty > 1 ? 's' : ''} on "${targetLabel}" (-${totalCost.toLocaleString()} LSC)`
                : `Backed ${qty} free ticket${qty > 1 ? 's' : ''} on "${targetLabel}"`,
            type: 'success'
        });
        setTimeout(() => setGambleToast(null), 3500);
    }, [committedOptionId, chosenOptionId, ticketBuyCount, pollData, type, tags, farmedTickets, localPollOptions]);

    const handleTogglePointerMarker = useCallback((marker: ImageMarker) => {
        if (hasSubmittedPointerTicket) return;
        haptics.tap();

        const ticketRule = pollData?.selectionMode || 'single';
        const section = pollData?.sections?.find(s => s.id === marker.sectionId);

        setSelectedMarkerIds(prev => {
            const alreadySelected = prev.includes(marker.id);

            if (ticketRule === 'single') {
                return alreadySelected ? [] : [marker.id];
            }

            const sectionRule = ticketRule === 'multiple'
                ? 'multiple'
                : (section?.selectionMode || 'single');

            if (sectionRule === 'single' && marker.sectionId) {
                const siblingIds = new Set(
                    localMarkers.filter(m => m.sectionId === marker.sectionId).map(m => m.id)
                );
                const withoutSection = prev.filter(itemId => !siblingIds.has(itemId));
                return alreadySelected ? withoutSection : [...withoutSection, marker.id];
            }

            return alreadySelected
                ? prev.filter(itemId => itemId !== marker.id)
                : [...prev, marker.id];
        });
    }, [hasSubmittedPointerTicket, pollData, localMarkers]);

    const handleSubmitPointerTicket = useCallback(() => {
        if (selectedMarkerIds.length === 0) {
            haptics.warning();
            setPointerToast({ message: 'Select at least 1 pointer before submitting.', type: 'error' });
            setTimeout(() => setPointerToast(null), 3000);
            return;
        }

        const entryFeeNum = parseInt(pollData?.ticketPrice || '0', 10) || 0;
        const user = authService.getCurrentUser();
        const currentBalance = user?.walletBalance ?? user?.coins ?? 0;

        if (entryFeeNum > 0 && currentBalance < entryFeeNum) {
            haptics.warning();
            setPointerToast({
                message: `Need ${entryFeeNum.toLocaleString()} LSC (${currentBalance.toLocaleString()} available).`,
                type: 'error'
            });
            setTimeout(() => setPointerToast(null), 3500);
            return;
        }

        if (entryFeeNum > 0) {
            authService.updateWalletBalance(-entryFeeNum);
        }

        haptics.success();
        setLocalMarkers(prev =>
            prev.map(m => selectedMarkerIds.includes(m.id) ? { ...m, votes: m.votes + 1 } : m)
        );
        setHasSubmittedPointerTicket(true);
        setPointerToast({
            message: entryFeeNum > 0
                ? `Submitted ${selectedMarkerIds.length} point${selectedMarkerIds.length > 1 ? 's' : ''} (-${entryFeeNum.toLocaleString()} LSC)`
                : `Submitted ${selectedMarkerIds.length} pointer selection${selectedMarkerIds.length > 1 ? 's' : ''}`,
            type: 'success'
        });
        setTimeout(() => setPointerToast(null), 3500);
    }, [selectedMarkerIds, pollData]);

    const handleVote = (optionId: string | number) => {
        // If ticket pool, select choice
        if (isTicketPool) {
            handleSelectChoice(optionId);
            return;
        }

        if (isPointerTicket) {
            const targetMarker = localMarkers.find(m => m.id === optionId);
            if (targetMarker) handleTogglePointerMarker(targetMarker);
            return;
        }

        if (hasVoted) return;
        
        // Block voting on headers
        const option = localPollOptions.find(o => o.id === optionId);
        if (option?.isHeader) return;

        haptics.success();
        setHasVoted(optionId);
        if (isInteractivePoll) {
            setLocalMarkers(prev => prev.map(m => m.id === optionId ? { ...m, votes: m.votes + 1 } : m));
        } else {
            setLocalPollOptions(prev => prev.map(opt => opt.id === optionId ? { ...opt, votes: opt.votes + 1 } : opt));
        }
    };

    const togglePlay = useCallback((e: React.MouseEvent) => {
        e.stopPropagation();
        if (mediaRef.current) {
            if (mediaRef.current.paused) {
                setIsShortPausedAtPoint(false);
                mediaRef.current.play().catch(e => { if (e.name !== 'AbortError') console.warn(e); });
                setIsPlaying(true);
            } else {
                mediaRef.current.pause();
                setIsPlaying(false);
            }
        }
    }, []);

    const shortPointCues = useMemo(() => {
        const selectable = localPollOptions.filter(o => !o.isHeader);
        const defaultPoints = [
            { x: 32, y: 40 },
            { x: 68, y: 48 },
            { x: 40, y: 58 },
            { x: 64, y: 35 }
        ];
        const effectiveDur = shortDuration > 1 ? shortDuration : 12;
        return selectable.map((opt, idx) => ({
            ...opt,
            cueTime: typeof opt.cueTime === 'number'
                ? opt.cueTime
                : Math.round((((idx + 1) / (selectable.length + 1)) * effectiveDur) * 10) / 10,
            pointX: typeof opt.pointX === 'number' ? opt.pointX : defaultPoints[idx % defaultPoints.length].x,
            pointY: typeof opt.pointY === 'number' ? opt.pointY : defaultPoints[idx % defaultPoints.length].y
        }));
    }, [localPollOptions, shortDuration]);

    const handleJumpAndPointOnShort = useCallback((optId: string | number) => {
        handleSelectChoice(optId);
        const cue = shortPointCues.find(c => c.id === optId);
        if (!cue) return;
        setActiveShortPointId(optId);
        setIsShortPausedAtPoint(true);
        triggeredCueIdsRef.current.add(optId);
        if (mediaRef.current) {
            const dur = mediaRef.current.duration && isFinite(mediaRef.current.duration)
                ? mediaRef.current.duration
                : shortDuration;
            const targetTime = Math.min(cue.cueTime, Math.max(0.4, dur - 0.3));
            mediaRef.current.currentTime = targetTime;
            mediaRef.current.pause();
            setIsPlaying(false);
            setShortCurrentTime(targetTime);
        }
    }, [handleSelectChoice, shortPointCues, shortDuration]);

    const handleShortTimeUpdate = useCallback(() => {
        const vid = mediaRef.current;
        if (!vid) return;
        const now = vid.currentTime;
        setShortCurrentTime(now);

        if (now < 0.35 && triggeredCueIdsRef.current.size > 0) {
            triggeredCueIdsRef.current.clear();
        }

        if (vid.paused) return;

        const hitCue = shortPointCues.find(
            cue => !triggeredCueIdsRef.current.has(cue.id) && now >= cue.cueTime && now <= cue.cueTime + 0.55
        );
        if (hitCue) {
            triggeredCueIdsRef.current.add(hitCue.id);
            vid.pause();
            setIsPlaying(false);
            setIsShortPausedAtPoint(true);
            setActiveShortPointId(hitCue.id);
            if (!committedOptionId) {
                setChosenOptionId(hitCue.id);
            }
        }
    }, [shortPointCues, committedOptionId]);

    const handleViewProfile = (e: React.MouseEvent) => {
        e.stopPropagation();
        if (isAnonymous) return;
        if (ownerId) navigate(`/profile/${ownerId}`);
        else navigate(`/profile/${displayHandle.replace('@', '').toLowerCase()}`);
    };

    const handleFollow = async (e: React.MouseEvent) => {
        e.stopPropagation();
        if (!currentUser || !ownerId) return;
        haptics.tap();
        const newState = await db.followUser(currentUser.id, ownerId);
        setIsFollowing(newState);
    };

    // Name Coloring Logic for Feed
    const getNameClass = () => {
        if (author?.isLuciStarPremium) {
            // Check sexuality if available on author object
            const sexuality = author.sexuality || 'Other';
            if (sexuality.includes('Gay')) return "text-transparent bg-clip-text bg-gradient-to-r from-teal-400 via-green-500 to-blue-500";
            if (sexuality.includes('Lesbian')) return "text-transparent bg-clip-text bg-gradient-to-r from-red-500 via-orange-500 to-pink-500";
            if (sexuality.includes('Bi')) return "text-transparent bg-clip-text bg-gradient-to-r from-pink-500 via-purple-500 to-blue-500";
            if (sexuality.includes('Pan')) return "text-transparent bg-clip-text bg-gradient-to-r from-pink-400 via-yellow-400 to-blue-400";
            if (sexuality.includes('Trans')) return "text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-pink-400 to-white";
            return "text-brand-mixed"; // Gradient Name (Gold)
        }
        if (author?.isLuciStar) {
            return "text-brand-400 drop-shadow-[0_0_8px_rgba(0,210,255,0.3)]"; // Colored Name (Silver)
        }
        return "text-white";
    };

    const renderTicketPoolContent = () => {
        if (!pollData) return null;
        
        // Compute Pool metrics with support for free variety (video or image choices requiring 0 LSC)
        const isFreeVariety = pollData.subtitle?.toLowerCase().includes('free') || pollData.question?.toLowerCase().includes('free') || pollData.mode === 'media' || type === 'VIDEO' || type === 'SHORT' || tags.some(t => t.toLowerCase().includes('free') || t.toLowerCase().includes('variety'));
        const entryFeeNum = isFreeVariety ? 0 : (parseInt(pollData.ticketPrice || '50', 10) || 50);
        const entryFee = String(entryFeeNum);
        const baseTotalVotes = totalVotes > 0 ? totalVotes : (pollData.totalEntries || 165);
        const totalVotesCount = baseTotalVotes + addedVotesCount;

        const basePoolRaw = pollData.poolLsc 
            ? parseInt(String(pollData.poolLsc).replace(/[^0-9]/g, '') || '0', 10) 
            : baseTotalVotes * entryFeeNum;
        const currentPoolNum = basePoolRaw + addedPoolLsc;
        const currentWinningNum = Math.round(currentPoolNum * 0.9);

        const poolDisplay = `${currentPoolNum.toLocaleString()} LSC`;
        const winningDisplay = `${currentWinningNum.toLocaleString()} LSC`;
        
        // Active chosen option
        const activeOptionId = committedOptionId || chosenOptionId || localPollOptions[0]?.id;
        const activeOption = localPollOptions.find(o => o.id === activeOptionId) || localPollOptions[0];

        const userBalance = (currentUser?.walletBalance ?? currentUser?.coins ?? 0);
        const totalUserFarmedTickets = Object.values(farmedTickets).reduce((a, b) => a + b, 0);
        const userWinOdds = totalVotesCount > 0 ? ((totalUserFarmedTickets / totalVotesCount) * 100).toFixed(1) : '0.0';

        const cardTags = tags && tags.length > 0 
            ? tags 
            : (pollData.tags && pollData.tags.length > 0 ? pollData.tags : ['LOTTO', 'JACKPOT', 'COMMUNITY']);

        const renderOptionLogo = (opt: PollOption, sizeClass = "w-8 h-8") => {
            const logoSrc = opt.logo || opt.image;
            if (logoSrc) {
                return (
                    <img 
                        src={logoSrc} 
                        alt={opt.label} 
                        className={`${sizeClass} rounded-[4px] object-cover shrink-0 border border-white/20 bg-black/40 shadow-sm`} 
                    />
                );
            }
            return (
                <div className={`${sizeClass} rounded-[4px] bg-white/10 border border-white/20 flex items-center justify-center shrink-0 text-gray-400`}>
                    <ImageIcon size={14} />
                </div>
            );
        };

        const authorHoverCardElement = (
            <UserHoverCard
                user={isAuthorHoverOpen ? authorHoverProfile : null}
                anchorRect={authorHoverRect}
                placement="bottom"
                onMouseEnter={keepAuthorHoverOpen}
                onMouseLeave={scheduleCloseAuthorHover}
                onViewProfile={(uname) => {
                    setIsAuthorHoverOpen(false);
                    navigate(`/profile/${uname}`);
                }}
                onFollowToggle={() => {
                    setIsFollowing((prev) => !prev);
                }}
                isFollowing={isFollowing}
                onMessage={(u) => {
                    setIsAuthorHoverOpen(false);
                    window.dispatchEvent(new CustomEvent('openChat', { detail: { user: u } }));
                }}
            />
        );

        return (
            <div className="w-full h-auto bg-[#17191d] p-5 md:p-6 flex flex-col justify-between relative overflow-hidden select-none border-b border-white/10 poll-element cursor-default">
                {authorHoverCardElement}
                {/* Background ambient subtle glow */}
                <div className="absolute -top-16 -right-16 w-52 h-52 bg-[#fb8a55]/10 rounded-full blur-3xl pointer-events-none" />
                <div className="absolute -bottom-16 -left-16 w-52 h-52 bg-yellow-500/10 rounded-full blur-3xl pointer-events-none" />

                {/* Top Header: Ticket Pool / Ticket Short Badge + Creator Identity (left) & Engagement Controls (right) */}
                <div className="flex flex-wrap items-center justify-between gap-3 z-10 pb-2.5 border-b border-white/10">
                    <div className="flex items-center gap-2 min-w-0">
                        <span className="px-2.5 py-1 bg-[#fb8a55]/15 border border-[#fb8a55]/40 text-[#fb8a55] text-[10px] font-black uppercase tracking-wider rounded-[4px] flex items-center gap-1.5 shadow-sm shrink-0">
                            {pollData.videoUrl || postType === 'SHORT' || postType === 'VIDEO' ? (
                                <>
                                    <Smartphone size={13} /> Ticket Short
                                </>
                            ) : (
                                <>
                                    <Ticket size={13} /> Ticket Pool
                                </>
                            )}
                        </span>
                        <button
                            type="button"
                            onClick={handleViewProfile}
                            onMouseEnter={(e) => openAuthorHover(e.currentTarget)}
                            onMouseLeave={scheduleCloseAuthorHover}
                            className="flex items-center gap-2 min-w-0 group/creator interactive text-left"
                        >
                            {displayAvatar && (
                                <img
                                    src={displayAvatar}
                                    alt={displayUsername}
                                    referrerPolicy="no-referrer"
                                    className={`w-6 h-6 rounded-[4px] object-cover shrink-0 border ${author?.isLuciStar ? 'border-yellow-500' : 'border-white/20'}`}
                                />
                            )}
                            <span className={`text-xs font-black uppercase tracking-tighter truncate group-hover/creator:underline ${getNameClass()}`}>
                                {displayUsername}
                            </span>
                            {isVerified && <ShieldCheck size={11} className="text-red-500 shrink-0" fill="currentColor" />}
                        </button>
                    </div>

                    <div className="flex items-center gap-4 shrink-0">
                        <HeatReactionSlider initialHeat={heat} postId={id} size="sm" />
                        <button
                            type="button"
                            onClick={(e) => { e.stopPropagation(); haptics.tap(); onCommentClick(id); }}
                            className="flex items-center gap-1.5 text-white hover:text-[#fb8a55] transition-colors interactive"
                        >
                            <MessageCircle size={18} strokeWidth={1.75} />
                            <span className="text-xs font-black tabular-nums">{commentCount}</span>
                        </button>
                        {!hideTip && (
                            <button
                                type="button"
                                onClick={(e) => { e.stopPropagation(); haptics.tap(); onTip(id); }}
                                className="flex items-center gap-1.5 text-white hover:text-[#fb8a55] transition-colors interactive"
                            >
                                <Gift size={18} strokeWidth={1.75} />
                                <span className="text-xs font-black tabular-nums">12</span>
                            </button>
                        )}
                    </div>
                </div>

                {/* Ticket Short Interactive 9:16 Video Player with In-Video Question, Choose Labels & Stop-to-Point Selection */}
                {(pollData.videoUrl || postType === 'SHORT' || postType === 'VIDEO') ? (() => {
                    const effectivePointId = activeShortPointId || committedOptionId || chosenOptionId || shortPointCues[0]?.id;
                    const activeCue = shortPointCues.find(c => c.id === effectivePointId) || shortPointCues[0];
                    const progressPct = shortDuration > 0 ? Math.min(100, (shortCurrentTime / shortDuration) * 100) : 0;

                    return (
                        <div className="my-2.5 z-10 flex flex-col items-center">
                            <div className="relative w-full max-w-[360px] aspect-[9/16] rounded-[6px] overflow-hidden border border-white/15 bg-black shadow-2xl group/vid">
                                <video
                                    ref={mediaRef}
                                    src={pollData.videoUrl || 'https://storage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4'}
                                    poster={pollData.image || imageUrl}
                                    className="w-full h-full object-cover cursor-pointer"
                                    loop
                                    muted={isMuted}
                                    playsInline
                                    onLoadedMetadata={(e) => {
                                        const dur = e.currentTarget.duration;
                                        if (dur && isFinite(dur)) setShortDuration(dur);
                                    }}
                                    onTimeUpdate={handleShortTimeUpdate}
                                    onClick={togglePlay}
                                />

                                {/* Top Contrast Scrim: Question, Caption & Audio Toggle */}
                                <div className="absolute inset-x-0 top-0 p-3.5 pb-10 bg-gradient-to-b from-black/90 via-black/55 to-transparent pointer-events-none z-10">
                                    <div className="flex items-start justify-between gap-2">
                                        <div className="min-w-0 space-y-1">
                                            {pollData.question && (
                                                <h2 className="text-sm sm:text-base font-black text-white tracking-tight leading-snug drop-shadow">
                                                    {pollData.question}
                                                </h2>
                                            )}
                                            {content && (
                                                <p className="text-[11px] text-gray-200/90 leading-snug line-clamp-2 drop-shadow">
                                                    {content}
                                                </p>
                                            )}
                                        </div>
                                        <button
                                            type="button"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                setIsMuted(m => !m);
                                            }}
                                            className="pointer-events-auto px-2 py-1 rounded-[4px] bg-black/75 border border-white/20 text-[9px] font-black uppercase tracking-wider text-gray-200 hover:text-white shrink-0"
                                        >
                                            {isMuted ? 'Mute' : 'Sound'}
                                        </button>
                                    </div>
                                </div>

                                {/* Video-Frame Selection Pointer & Callout (points out the selected spot when stopped) */}
                                {activeCue && (
                                    <div
                                        style={{ left: `${activeCue.pointX}%`, top: `${activeCue.pointY}%` }}
                                        className="absolute -translate-x-1/2 -translate-y-1/2 z-20 pointer-events-none"
                                    >
                                        <div className="relative flex flex-col items-center">
                                                <div
                                                    className={`w-9 h-9 rounded-full border-2 flex items-center justify-center transition-all duration-200 ${
                                                        isShortPausedAtPoint || !isPlaying
                                                            ? 'border-[#fb8a55] bg-[#fb8a55]/25 scale-110 shadow-[0_0_24px_rgba(251, 138, 85,0.75)]'
                                                            : 'border-white/75 bg-black/50 scale-95'
                                                    }`}
                                                >
                                                    <Target size={16} className="text-white" />
                                                </div>

                                                {(isShortPausedAtPoint || !isPlaying) && (
                                                    <div className="mt-1.5 px-2.5 py-1.5 rounded-[4px] bg-black/90 border border-[#fb8a55]/70 shadow-xl backdrop-blur-md text-center min-w-[130px] max-w-[210px]">
                                                        <div className="flex items-center justify-center gap-1.5 text-[9px] font-black uppercase tracking-wider text-[#fb8a55]">
                                                            <span>Pointed Selection</span>
                                                            <span className="text-gray-400 font-mono tabular-nums">
                                                                {activeCue.cueTime.toFixed(1)}s
                                                            </span>
                                                        </div>
                                                        <div className="text-[11px] font-black text-white truncate mt-0.5">
                                                            {activeCue.label}
                                                        </div>
                                                        {activeCue.pointHint && (
                                                            <div className="text-[9px] text-gray-300 truncate">
                                                                {activeCue.pointHint}
                                                            </div>
                                                        )}
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    )}

                                    {/* Subtle Center Play / Pause Indicator */}
                                    {!isPlaying && (
                                        <button
                                            type="button"
                                            onClick={togglePlay}
                                            className="absolute top-3 left-1/2 -translate-x-1/2 mt-16 z-20 px-2.5 py-1 rounded-[4px] bg-black/75 border border-white/25 hover:border-[#fb8a55] text-white text-[10px] font-black uppercase tracking-wider flex items-center gap-1.5 shadow-lg transition-colors"
                                            title="Play / Resume short"
                                        >
                                            <Play size={11} fill="currentColor" />
                                            <span>{isShortPausedAtPoint ? 'Resume Video' : 'Play Short'}</span>
                                        </button>
                                    )}

                                    {/* Bottom Scrim: Interactive Choose Labels In-Between Video + Cue Timeline */}
                                    <div
                                        onClick={(e) => e.stopPropagation()}
                                        className="absolute inset-x-0 bottom-0 pt-10 pb-3 px-3 bg-gradient-to-t from-black/95 via-black/80 to-transparent z-20 space-y-2.5"
                                    >
                                        <div className="flex items-center justify-between gap-2 text-[9px] font-black uppercase tracking-wider">
                                            <span className="text-gray-200 flex items-center gap-1.5">
                                                <Ticket size={11} className="text-[#fb8a55]" />
                                                {isShortPausedAtPoint
                                                    ? 'Stopped on selected point'
                                                    : 'Tap a label to stop & inspect'}
                                            </span>
                                            <button
                                                type="button"
                                                onClick={togglePlay}
                                                className="px-2 py-0.5 rounded-[3px] bg-white/10 hover:bg-white/20 text-white flex items-center gap-1 transition-colors"
                                            >
                                                {isPlaying ? <Pause size={10} /> : <Play size={10} fill="currentColor" />}
                                                <span>{isPlaying ? 'Stop' : 'Play'}</span>
                                            </button>
                                        </div>

                                        {/* Choose Labels inside the video */}
                                        <div className={`grid gap-1.5 ${shortPointCues.length === 2 ? 'grid-cols-2' : 'grid-cols-2 sm:grid-cols-3'}`}>
                                            {shortPointCues.map((cue, idx) => {
                                                const isBacked = committedOptionId ? committedOptionId === cue.id : chosenOptionId === cue.id;
                                                const isInspected = activeShortPointId === cue.id;
                                                const isLockedOut = Boolean(committedOptionId && committedOptionId !== cue.id);
                                                const userOptionTickets = farmedTickets[cue.id] || 0;
                                                const pct = totalVotesCount > 0 ? Math.round((cue.votes / totalVotesCount) * 100) : 0;

                                                return (
                                                    <button
                                                        key={cue.id}
                                                        type="button"
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            handleJumpAndPointOnShort(cue.id);
                                                        }}
                                                        className={`relative overflow-hidden text-left px-2.5 py-2 rounded-[4px] border transition-all ${
                                                            isBacked
                                                                ? 'border-[#fb8a55] bg-[#fb8a55]/25 shadow-[0_0_16px_rgba(251, 138, 85,0.35)]'
                                                                : isInspected
                                                                ? 'border-white/75 bg-white/15'
                                                                : isLockedOut
                                                                ? 'opacity-65 border-white/10 bg-[#121316]/90 hover:border-white/30'
                                                                : 'border-white/20 bg-[#121316]/85 hover:border-white/50 hover:bg-[#121316]'
                                                        }`}
                                                    >
                                                        <div className="flex items-center justify-between gap-1 text-[8px] font-mono text-gray-300 tabular-nums">
                                                            <span className="font-black text-[#fb8a55]">#{idx + 1} · {cue.cueTime.toFixed(1)}s</span>
                                                            <span>{pct}%</span>
                                                        </div>
                                                        <div className="text-[11px] font-black text-white truncate mt-0.5">
                                                            {cue.label}
                                                        </div>
                                                        {userOptionTickets > 0 && (
                                                            <span className="inline-block mt-1 px-1.5 py-0.5 rounded-[2px] bg-emerald-500 text-white text-[8px] font-black uppercase tabular-nums">
                                                                {userOptionTickets} Farmed
                                                            </span>
                                                        )}
                                                    </button>
                                                );
                                            })}
                                        </div>

                                        {/* Cue Timeline Scrubber */}
                                        <div className="relative h-2 flex items-center">
                                            <div className="w-full h-1 bg-white/20 rounded-full overflow-hidden">
                                                <div
                                                    className="h-full bg-[#fb8a55] transition-all duration-150"
                                                    style={{ width: `${progressPct}%` }}
                                                />
                                            </div>
                                            {shortPointCues.map((cue) => {
                                                const leftPct = shortDuration > 0
                                                    ? Math.max(4, Math.min(96, (cue.cueTime / shortDuration) * 100))
                                                    : 50;
                                                const isActiveCue = activeCue?.id === cue.id;
                                                return (
                                                    <button
                                                        key={cue.id}
                                                        type="button"
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            handleJumpAndPointOnShort(cue.id);
                                                        }}
                                                        style={{ left: `${leftPct}%` }}
                                                        className={`absolute -translate-x-1/2 w-2.5 h-2.5 rounded-full border transition-transform ${
                                                            isActiveCue
                                                                ? 'bg-[#fb8a55] border-white scale-125'
                                                                : 'bg-[#121316] border-white/75 hover:scale-115'
                                                        }`}
                                                        title={`Jump to ${cue.label} (${cue.cueTime.toFixed(1)}s)`}
                                                    />
                                                );
                                            })}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        );
                })() : (pollData.question || content) ? (
                    <div className="my-2 z-10 bg-[#21232a] border border-white/10 rounded-[5px] px-3.5 py-2.5 space-y-1.5">
                        {pollData.question && (
                            <h2 className="text-sm md:text-base font-black text-white tracking-tight leading-snug">
                                {pollData.question}
                            </h2>
                        )}
                        {content && (
                            <div className="text-xs text-gray-300 leading-relaxed whitespace-pre-wrap">
                                {content}
                            </div>
                        )}
                    </div>
                ) : null}

                {/* TICKET POOL TELEMETRY STRIP: POT · EST WIN · FARMED · ODDS */}
                <div className="my-2 grid grid-cols-2 sm:grid-cols-4 gap-2 z-10">
                    <div className="px-3 py-2 rounded-[6px] bg-[#121316] border border-white/10">
                        <span className="block text-[9px] font-bold uppercase tracking-wider text-gray-400">Pool Pot</span>
                        <span className="block text-xs font-black text-white tabular-nums mt-0.5">{poolDisplay}</span>
                    </div>
                    <div className="px-3 py-2 rounded-[6px] bg-[#121316] border border-[#fb8a55]/30">
                        <span className="block text-[9px] font-bold uppercase tracking-wider text-[#fb8a55]">Est. Payout (90%)</span>
                        <span className="block text-xs font-black text-[#fb8a55] tabular-nums mt-0.5">{winningDisplay}</span>
                    </div>
                    <div className="px-3 py-2 rounded-[6px] bg-[#121316] border border-white/10">
                        <span className="block text-[9px] font-bold uppercase tracking-wider text-gray-400">Your Farmed</span>
                        <span className="block text-xs font-black text-white tabular-nums mt-0.5">
                            {totalUserFarmedTickets}
                            {committedOptionId && (
                                <span className="ml-1 text-[9px] text-[#fb8a55] font-bold">
                                    · {localPollOptions.find(o => o.id === committedOptionId)?.label}
                                </span>
                            )}
                        </span>
                    </div>
                    <div className="px-3 py-2 rounded-[6px] bg-[#121316] border border-emerald-500/25">
                        <span className="block text-[9px] font-bold uppercase tracking-wider text-gray-400">Win Odds</span>
                        <span className="block text-xs font-black text-emerald-400 tabular-nums mt-0.5">{userWinOdds}%</span>
                    </div>
                </div>

                {/* GAMBLE FEEDBACK TOAST BANNER */}
                {gambleToast && (
                    <div className={`my-2 p-2.5 rounded-[4px] border text-xs font-bold flex items-center justify-between animate-in fade-in zoom-in-95 duration-200 z-20 ${
                        gambleToast.type === 'error'
                            ? 'bg-red-500/20 border-red-500/50 text-red-200'
                            : gambleToast.type === 'info'
                            ? 'bg-blue-500/20 border-blue-500/50 text-blue-200'
                            : 'bg-emerald-500/20 border-emerald-500/50 text-emerald-200 shadow-[0_0_20px_rgba(16,185,129,0.25)]'
                    }`}>
                        <div className="flex items-center gap-2 min-w-0 truncate">
                            {gambleToast.type === 'error' ? <AlertCircle size={15} className="text-red-400 shrink-0" /> : <Sparkles size={15} className="text-emerald-400 shrink-0" />}
                            <span className="truncate">{gambleToast.message}</span>
                        </div>
                        {gambleToast.type === 'error' && (
                            <button 
                                onClick={(e) => { e.stopPropagation(); navigate('/get-coins'); }}
                                className="px-2.5 py-1 rounded bg-red-500 text-white text-[9px] font-black uppercase hover:bg-red-400 shrink-0 ml-2 shadow"
                            >
                                Get Coins
                            </button>
                        )}
                    </div>
                )}

                {/* Pool Entry Section for non-video Ticket Pools */}
                {!(pollData.videoUrl || postType === 'SHORT' || postType === 'VIDEO') && (
                <div className="space-y-2 z-10 my-2">
                    <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-gray-300 px-0.5">
                        <span className="flex items-center gap-1.5 text-white font-black">
                            <Ticket size={12} className="text-[#fb8a55]" /> Pool Options · Pick 1 Side
                        </span>
                        <span className="text-[9px] font-mono text-gray-400 tabular-nums">
                            {totalVotesCount.toLocaleString()} Total Entries
                        </span>
                    </div>

                    <div className={`grid grid-cols-2 ${localPollOptions.length === 2 ? 'md:grid-cols-2' : 'md:grid-cols-4'} gap-2.5`}>
                        {localPollOptions.map((opt) => {
                            const isChosen = (committedOptionId ? committedOptionId === opt.id : chosenOptionId === opt.id);
                            const isLockedOut = (committedOptionId && committedOptionId !== opt.id);
                            const userOptionTickets = farmedTickets[opt.id] || 0;
                            const logoSrc = opt.logo || opt.image;
                            const sharePct = totalVotesCount > 0 ? Math.round(((opt.votes || 0) / totalVotesCount) * 100) : 0;

                            return (
                                <div key={opt.id} className="h-full">
                                    <div 
                                        onClick={(e) => { e.stopPropagation(); handleSelectChoice(opt.id); }}
                                        className={`relative h-full rounded-[8px] border overflow-hidden transition-all flex flex-col p-2.5 cursor-pointer select-none ${
                                            isLockedOut 
                                                ? 'opacity-50 cursor-not-allowed border-white/10 bg-[#121316]'
                                                : isChosen 
                                                ? 'border-[#fb8a55] bg-[#fb8a55]/15 shadow-[0_8px_22px_rgba(251,138,85,0.24)]' 
                                                : 'border-white/12 hover:border-[#fb8a55]/45 bg-[#21232a]'
                                        }`}
                                    >
                                        <div className="relative w-full h-20 md:h-24 rounded-[6px] overflow-hidden bg-[#121316] border border-white/10 mb-2 shrink-0 group/img">
                                            {opt.videoUrl ? (
                                                <>
                                                    <video
                                                        src={opt.videoUrl}
                                                        poster={logoSrc}
                                                        muted
                                                        loop
                                                        playsInline
                                                        className="w-full h-full object-cover"
                                                    />
                                                    <span className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-black/75 border border-white/20 flex items-center justify-center text-white">
                                                        <Play size={10} fill="currentColor" />
                                                    </span>
                                                </>
                                            ) : logoSrc ? (
                                                <img 
                                                    src={logoSrc} 
                                                    alt={opt.label} 
                                                    referrerPolicy="no-referrer"
                                                    className="w-full h-full object-cover group-hover/img:scale-105 transition-transform" 
                                                />
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center text-gray-500 bg-white/5">
                                                    <ImageIcon size={20} />
                                                </div>
                                            )}

                                            {isChosen && (
                                                <span className="absolute top-1.5 left-1.5 w-5 h-5 rounded-full bg-[#fb8a55] text-black flex items-center justify-center shadow-md">
                                                    <Check size={11} strokeWidth={3} />
                                                </span>
                                            )}
                                            <span className="absolute bottom-1.5 right-1.5 px-1.5 py-0.5 rounded-[3px] bg-black/80 text-[9px] font-black text-white tabular-nums">
                                                {sharePct}%
                                            </span>
                                        </div>

                                        <div className="flex flex-col justify-between flex-1 min-w-0 gap-1.5">
                                            <span className="text-[11px] font-black text-white block tracking-tight line-clamp-2 leading-snug">
                                                {opt.label}
                                            </span>
                                            <div className="space-y-1">
                                                <div className="h-1 w-full rounded-full bg-black/50 overflow-hidden">
                                                    <div
                                                        className={`h-full transition-all ${isChosen ? 'bg-[#fb8a55]' : 'bg-white/35'}`}
                                                        style={{ width: `${Math.max(6, sharePct)}%` }}
                                                    />
                                                </div>
                                                {userOptionTickets > 0 && (
                                                    <span className="inline-block px-1.5 py-0.5 text-[8px] font-black uppercase rounded bg-emerald-500 text-black tabular-nums">
                                                        {userOptionTickets} Farmed
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
                )}

                {/* REDESIGNED SINGLE-ACTION TICKET POOL BAR */}
                {activeOption && (() => {
                    const activeUserFarmed = farmedTickets[activeOption.id] || 0;
                    const totalHeldTickets = activeUserFarmed + ticketBuyCount;
                    const activeTotalChoiceVotes = activeOption.votes + ticketBuyCount;
                    const estPerTicketWon = Math.max(entryFeeNum, Math.round(currentWinningNum / Math.max(1, activeTotalChoiceVotes)));
                    const totalBackRevenue = estPerTicketWon * totalHeldTickets;
                    const totalCost = ticketBuyCount * entryFeeNum;
                    const backRoiMultiplier = totalCost > 0 ? (totalBackRevenue / totalCost).toFixed(1) : '1.0';
                    const maxAffordable = entryFeeNum > 0
                        ? Math.max(1, Math.floor(userBalance / entryFeeNum))
                        : 25;
                    const quickMultipliers = [1, 5, 10, 25, ...(maxAffordable > 25 ? [maxAffordable] : [])];

                    return (
                        <div className="my-2 p-3 bg-[#121316] border border-[#fb8a55]/35 rounded-[8px] z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            {/* Left: Est. Payout + Quick Multiplier Chips */}
                            <div className="flex flex-wrap items-center gap-2.5 min-w-0">
                                <div className="flex items-center gap-2 px-2.5 py-1.5 bg-[#1b1d24] border border-white/10 rounded-[5px]">
                                    <TrendingUp size={13} className="text-emerald-400 shrink-0" />
                                    <span className="text-[10px] font-black uppercase tracking-wider text-gray-400">Est.</span>
                                    <span className="text-xs font-black text-emerald-400 tabular-nums">
                                        +{totalBackRevenue.toLocaleString()} LSC
                                    </span>
                                    <span className="px-1.5 py-0.5 rounded-[3px] text-[9px] font-mono font-black bg-emerald-500/15 text-emerald-400">
                                        ~{backRoiMultiplier}x
                                    </span>
                                </div>

                                <div className="flex items-center gap-1 bg-[#1b1d24] p-1 rounded-[5px] border border-white/10">
                                    {quickMultipliers.map((qty) => {
                                        const isMax = qty === maxAffordable && qty > 25;
                                        const isQtyActive = ticketBuyCount === qty;
                                        return (
                                            <button
                                                key={qty}
                                                type="button"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    setTicketBuyCount(qty);
                                                }}
                                                className={`px-2 py-1 rounded-[4px] text-[10px] font-black tabular-nums transition-all cursor-pointer ${
                                                    isQtyActive
                                                        ? 'bg-[#fb8a55] text-black shadow'
                                                        : 'text-gray-300 hover:text-white hover:bg-white/10'
                                                }`}
                                            >
                                                {isMax ? 'MAX' : `${qty}x`}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* Right: Consolidated Single Ticket Button */}
                            <button
                                type="button"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    handleContributeTickets(ticketBuyCount);
                                }}
                                className="py-2.5 px-5 rounded-[6px] bg-[#fb8a55] hover:bg-[#ffa57a] text-black text-[11px] font-black uppercase tracking-wider transition-all flex items-center justify-center gap-2 shrink-0 shadow-lg shadow-[#fb8a55]/25 cursor-pointer"
                            >
                                <Ticket size={14} />
                                <span className="tabular-nums">
                                    {entryFeeNum === 0
                                        ? `Tickets (${ticketBuyCount}x Free)`
                                        : `Tickets · ${totalCost.toLocaleString()} LSC`}
                                </span>
                            </button>
                        </div>
                    );
                })()}

                {/* Bottom Summary: Holding Pool LSC, Total Tickets, Tags (left) & Ends In Countdown (right) */}
                <div className="flex flex-wrap items-center justify-between gap-3 py-2.5 px-3.5 bg-[#21232a] border border-white/15 rounded-[5px] z-10 text-[10px] mt-1">
                    <div className="flex flex-col gap-1.5 min-w-0">
                        <div className="flex flex-wrap items-center gap-3">
                            <div className="flex items-center gap-1.5 text-gray-200">
                                <span className="text-gray-400 font-bold uppercase text-[9px]">Holding Pool:</span>
                                <span className="font-black text-white tabular-nums">{poolDisplay}</span>
                            </div>
                            <div className="w-[1px] h-3 bg-white/20" />
                            <div className="flex items-center gap-1.5 text-gray-200">
                                <span className="text-gray-400 font-bold uppercase text-[9px]">Total Tickets:</span>
                                <span className="font-black text-white tabular-nums">{totalVotesCount}</span>
                            </div>
                        </div>
                        <div className="flex flex-wrap items-center gap-1">
                            {cardTags.slice(0, 3).map((tag, tIdx) => (
                                <span key={tIdx} className="text-[9px] font-black uppercase px-2 py-0.5 rounded-[3px] bg-white/10 text-gray-300 border border-white/15">
                                    #{tag.replace(/^#/, '')}
                                </span>
                            ))}
                        </div>
                    </div>

                    <div className="flex items-center gap-1.5 text-[10px] font-bold text-gray-400 uppercase tracking-widest shrink-0 ml-auto">
                        <span>Ends in</span>
                        <span className="text-white font-mono bg-[#121316] px-2 py-0.5 rounded-[3px] border border-white/10 tabular-nums">
                            {String(runningTime.hours).padStart(2, '0')}:{String(runningTime.minutes).padStart(2, '0')}:{String(runningTime.seconds).padStart(2, '0')}
                        </span>
                    </div>
                </div>
            </div>
        );
    };

    const renderPointerTicketContent = () => {
        if (!pollData) return null;

        const ticketRule = pollData.selectionMode || 'single';
        const entryFeeNum = parseInt(pollData.ticketPrice || '0', 10) || 0;
        const sections = pollData.sections && pollData.sections.length > 0
            ? pollData.sections
            : [{ id: 'default', title: 'Pointer Selections', selectionMode: ticketRule === 'multiple' ? 'multiple' as const : 'single' as const }];

        const sectionColors = [
            { bg: 'bg-[#fb8a55]', text: 'text-[#fb8a55]', border: 'border-[#fb8a55]', soft: 'bg-[#fb8a55]/15' },
            { bg: 'bg-cyan-500', text: 'text-cyan-400', border: 'border-cyan-400', soft: 'bg-cyan-500/15' },
            { bg: 'bg-purple-500', text: 'text-purple-400', border: 'border-purple-400', soft: 'bg-purple-500/15' },
            { bg: 'bg-emerald-500', text: 'text-emerald-400', border: 'border-emerald-400', soft: 'bg-emerald-500/15' }
        ];

        const ruleLabel = ticketRule === 'single'
            ? 'Single Select'
            : ticketRule === 'per_section'
            ? 'Select by Head'
            : 'Multi Select';

        // Group markers under sections and preserve ungrouped ones cleanly
        const knownSectionIds = new Set(sections.map(s => s.id));
        const groupedSections = sections.map((sec, idx) => ({
            ...sec,
            index: idx,
            color: sectionColors[idx % sectionColors.length],
            items: localMarkers.filter(m => m.sectionId === sec.id || (!m.sectionId && idx === 0))
        }));
        const extraMarkers = localMarkers.filter(m => m.sectionId && !knownSectionIds.has(m.sectionId));
        if (extraMarkers.length > 0) {
            groupedSections.push({
                id: 'other_points',
                title: 'Additional Points',
                selectionMode: 'multiple',
                index: groupedSections.length,
                color: sectionColors[groupedSections.length % sectionColors.length],
                items: extraMarkers
            });
        }

        const markerCodeMap = new Map<string | number, { code: string; color: typeof sectionColors[0] }>();
        groupedSections.forEach(sec => {
            sec.items.forEach((m, mIdx) => {
                markerCodeMap.set(m.id, { code: `${sec.index + 1}.${mIdx + 1}`, color: sec.color });
            });
        });

        return (
            <div className="w-full h-auto bg-[#17191d] p-5 md:p-6 flex flex-col gap-4 relative overflow-hidden select-none border-b border-white/10 poll-element cursor-default">
                {/* Header row */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                        <span className="px-2.5 py-1 bg-[#fb8a55]/15 border border-[#fb8a55]/40 text-[#fb8a55] text-[10px] font-black uppercase tracking-wider rounded-[4px] flex items-center gap-1.5">
                            <Target size={12} /> Pointer Ticket
                        </span>
                        <span className="px-2 py-0.5 bg-white/5 border border-white/15 text-gray-200 text-[9px] font-black uppercase tracking-wider rounded-[3px]">
                            {ruleLabel}
                        </span>
                        <span className="px-2 py-0.5 bg-black/60 border border-white/10 text-gray-300 text-[9px] font-mono tabular-nums rounded-[3px]">
                            {entryFeeNum > 0 ? `${entryFeeNum} LSC` : 'Free'}
                        </span>
                    </div>
                    <div className="flex items-center gap-1.5 text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                        <span>Ends in</span>
                        <span className="text-white font-mono bg-white/5 px-2 py-0.5 rounded-[3px] border border-white/10 tabular-nums">
                            {String(runningTime.hours).padStart(2, '0')}:{String(runningTime.minutes).padStart(2, '0')}:{String(runningTime.seconds).padStart(2, '0')}
                        </span>
                    </div>
                </div>

                {/* Title & subtitle */}
                <div>
                    <h2 className="text-base md:text-lg font-black text-white tracking-tight leading-snug">
                        {pollData.question}
                    </h2>
                    {pollData.subtitle && (
                        <p className="text-xs text-gray-400 mt-1">{pollData.subtitle}</p>
                    )}
                </div>

                {/* Interactive Image Pointer Canvas (built on old image pointer pins) */}
                {displayImage && (
                    <div className="relative w-full aspect-video rounded-[5px] overflow-hidden border border-white/15 bg-black group">
                        <LazyImage
                            src={displayImage}
                            className="w-full h-full object-cover opacity-85 group-hover:opacity-100 transition-opacity duration-300"
                        />
                        {localMarkers.map(m => {
                            const meta = markerCodeMap.get(m.id) || { code: '•', color: sectionColors[0] };
                            const isSelected = selectedMarkerIds.includes(m.id);
                            const isHovered = hoveredMarkerId === m.id;
                            return (
                                <button
                                    key={m.id}
                                    type="button"
                                    onMouseEnter={() => setHoveredMarkerId(m.id)}
                                    onMouseLeave={() => setHoveredMarkerId(null)}
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        handleTogglePointerMarker(m);
                                    }}
                                    style={{ left: `${m.x}%`, top: `${m.y}%` }}
                                    className={`absolute -translate-x-1/2 -translate-y-1/2 z-10 flex items-center gap-1 px-2 h-7 rounded-full border-2 text-[10px] font-black text-white shadow-xl transition-all tabular-nums ${
                                        isSelected
                                            ? `${meta.color.bg} border-white scale-115 ring-2 ring-white/80`
                                            : isHovered
                                            ? `${meta.color.bg} border-white scale-110`
                                            : 'bg-black/85 border-white/75 hover:border-white hover:scale-105'
                                    }`}
                                    title={`${meta.code} · ${m.label}`}
                                >
                                    <span>{meta.code}</span>
                                    {(isSelected || isHovered) && (
                                        <span className="max-w-[90px] truncate text-[9px] font-bold">
                                            {m.label}
                                        </span>
                                    )}
                                </button>
                            );
                        })}
                    </div>
                )}

                {pointerToast && (
                    <div className={`p-2.5 rounded-[4px] border text-xs font-bold flex items-center justify-between ${
                        pointerToast.type === 'error'
                            ? 'bg-red-500/15 border-red-500/40 text-red-200'
                            : 'bg-emerald-500/15 border-emerald-500/40 text-emerald-200'
                    }`}>
                        <span className="truncate">{pointerToast.message}</span>
                        {pointerToast.type === 'error' && pointerToast.message.includes('LSC') && (
                            <button
                                type="button"
                                onClick={(e) => { e.stopPropagation(); navigate('/get-coins'); }}
                                className="px-2 py-0.5 rounded bg-red-500 text-white text-[9px] font-black uppercase ml-2 shrink-0"
                            >
                                Get Coins
                            </button>
                        )}
                    </div>
                )}

                {/* Organized Numbered Category / Head Sections with Points */}
                <div className="space-y-3">
                    {groupedSections.map(sec => {
                        const secRule = ticketRule === 'single'
                            ? 'single'
                            : ticketRule === 'multiple'
                            ? 'multiple'
                            : (sec.selectionMode || 'single');
                        const selectedInSec = sec.items.filter(m => selectedMarkerIds.includes(m.id)).length;
                        const secTotalVotes = sec.items.reduce((sum, m) => sum + m.votes, 0);

                        return (
                            <div key={sec.id} className="bg-[#121318] border border-white/10 rounded-[5px] overflow-hidden">
                                {/* Category / Head Section Header */}
                                <div className="flex items-center justify-between px-3.5 py-2.5 border-b border-white/10 bg-black/40">
                                    <div className="flex items-center gap-2 min-w-0">
                                        <span className={`w-5 h-5 rounded-[3px] ${sec.color.bg} text-black text-[10px] font-black flex items-center justify-center shrink-0 tabular-nums`}>
                                            {sec.index + 1}
                                        </span>
                                        <span className="text-xs font-black text-white tracking-tight truncate">
                                            {sec.title}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-2 shrink-0 text-[9px] font-bold uppercase tracking-wider text-gray-400">
                                        <span>{secRule === 'single' ? 'Single Pick' : 'Multi Pick'}</span>
                                        {selectedInSec > 0 && (
                                            <span className={`px-1.5 py-0.5 rounded-[3px] ${sec.color.soft} ${sec.color.text} tabular-nums`}>
                                                {selectedInSec} picked
                                            </span>
                                        )}
                                    </div>
                                </div>

                                {/* Indented Points under this Category Head */}
                                <div className="p-2.5 pl-4 space-y-1.5">
                                    {sec.items.map((m, mIdx) => {
                                        const isSelected = selectedMarkerIds.includes(m.id);
                                        const isHovered = hoveredMarkerId === m.id;
                                        const code = `${sec.index + 1}.${mIdx + 1}`;
                                        const percent = secTotalVotes > 0 ? Math.round((m.votes / secTotalVotes) * 100) : 0;

                                        return (
                                            <button
                                                key={m.id}
                                                type="button"
                                                disabled={hasSubmittedPointerTicket}
                                                onMouseEnter={() => setHoveredMarkerId(m.id)}
                                                onMouseLeave={() => setHoveredMarkerId(null)}
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    handleTogglePointerMarker(m);
                                                }}
                                                className={`relative w-full text-left rounded-[4px] border px-3 py-2 overflow-hidden transition-all flex items-center justify-between gap-3 ${
                                                    isSelected
                                                        ? `${sec.color.border} ${sec.color.soft}`
                                                        : isHovered
                                                        ? 'border-white/30 bg-white/[0.04]'
                                                        : 'border-white/10 bg-black/50 hover:border-white/25'
                                                }`}
                                            >
                                                {hasSubmittedPointerTicket && (
                                                    <div
                                                        className={`absolute inset-y-0 left-0 ${sec.color.soft} transition-all duration-700 pointer-events-none`}
                                                        style={{ width: `${percent}%` }}
                                                    />
                                                )}

                                                <div className="relative z-10 flex items-center gap-2.5 min-w-0">
                                                    <span className={`w-4 h-4 ${secRule === 'single' ? 'rounded-full' : 'rounded-[3px]'} border flex items-center justify-center shrink-0 ${
                                                        isSelected
                                                            ? `${sec.color.bg} border-transparent text-black`
                                                            : 'border-white/30 text-transparent'
                                                    }`}>
                                                        <Check size={10} strokeWidth={3} />
                                                    </span>
                                                    <span className="text-[10px] font-mono font-bold text-gray-400 tabular-nums shrink-0">
                                                        {code}
                                                    </span>
                                                    <span className="text-xs font-bold text-white truncate">
                                                        {m.label}
                                                    </span>
                                                </div>

                                                <div className="relative z-10 flex items-center gap-2 shrink-0 text-[10px] font-mono tabular-nums text-gray-400">
                                                    <span>{m.votes} pts</span>
                                                    {hasSubmittedPointerTicket && (
                                                        <span className="font-black text-white">{percent}%</span>
                                                    )}
                                                </div>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        );
                    })}
                </div>

                {/* Action Footer */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/10">
                    <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider tabular-nums">
                        {selectedMarkerIds.length} point{selectedMarkerIds.length === 1 ? '' : 's'} selected · {totalVotes} total picks
                    </div>

                    {hasSubmittedPointerTicket ? (
                        <button
                            type="button"
                            onClick={(e) => {
                                e.stopPropagation();
                                setHasSubmittedPointerTicket(false);
                            }}
                            className="px-3.5 py-2 rounded-[4px] border border-white/15 bg-white/5 hover:bg-white/10 text-white text-[10px] font-black uppercase tracking-wider transition-colors flex items-center gap-1.5"
                        >
                            <CheckCircle2 size={13} className="text-emerald-400" /> Submitted · Pick Again
                        </button>
                    ) : (
                        <button
                            type="button"
                            onClick={(e) => {
                                e.stopPropagation();
                                handleSubmitPointerTicket();
                            }}
                            disabled={selectedMarkerIds.length === 0}
                            className="px-4 py-2 rounded-[4px] bg-[#fb8a55] hover:bg-[#ffa57a] disabled:opacity-45 text-black text-[10px] font-black uppercase tracking-wider transition-all flex items-center gap-1.5"
                        >
                            <MapPin size={13} />
                            <span>
                                {entryFeeNum > 0
                                    ? `Tickets Pointer (${selectedMarkerIds.length}) · ${entryFeeNum} LSC`
                                    : `Tickets Pointer (${selectedMarkerIds.length})`}
                            </span>
                        </button>
                    )}
                </div>
            </div>
        );
    };

    const renderPollContent = () => {
        if (!pollData) return null;
        if (pollData.type === 'ticket_pool') {
            return renderTicketPoolContent();
        }
        if (pollData.type === 'pointer_ticket') {
            return renderPointerTicketContent();
        }

        const isInteractive = !!pollData.markers;
        const isMedia = pollData.mode === 'media';
        const barColor = 'bg-brand-900/40'; 
        const activeBorder = 'border-brand-500/50';

        return (
             <div className="w-full h-full bg-[#1a1e28] p-6 flex flex-col justify-center relative overflow-hidden min-h-[300px] poll-element">
                 <div className="flex items-center gap-2 mb-4">
                     {isInteractive && <span className="text-[9px] font-black text-red-500 uppercase tracking-[0.2em] flex items-center gap-1"><BarChart2 size={12} strokeWidth={3} /> Map Vote</span>}
                     {isMedia && <span className="text-[9px] font-black text-purple-500 uppercase tracking-[0.2em] flex items-center gap-1"><ImageIcon size={12} strokeWidth={3} /> Media Vote</span>}
                     {!isInteractive && !isMedia && <span className="text-[9px] font-black text-gray-500 uppercase tracking-[0.2em] flex items-center gap-1"><BarChart2 size={12} strokeWidth={3} /> Poll</span>}
                 </div>
                 
                 <h2 className="text-2xl font-black text-white uppercase tracking-tighter leading-[0.9] mb-2 drop-shadow-md line-clamp-3">{pollData.question}</h2>
                 
                 {(pollData.subtitle || content) && (
                     <div className="mb-4">
                        {pollData.subtitle && <p className="text-[10px] font-bold text-gray-500 uppercase tracking-[0.2em] mb-1">{pollData.subtitle}</p>}
                        {content && !compact && <p className="text-sm text-gray-300 font-medium leading-relaxed max-w-lg">{content}</p>}
                     </div>
                 )}

                 {isInteractive && pollData.image ? (
                     <div className="relative w-full aspect-video rounded-[5px] overflow-hidden border border-white/10 mb-4 bg-dark-900 group shadow-inner">
                         <LazyImage src={pollData.image} className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity duration-500" />
                         {localMarkers.map(m => (
                             <div key={m.id} onClick={(e) => { e.stopPropagation(); handleVote(m.id); }} className="absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer z-10 hover:scale-110 transition-transform" style={{ left: `${m.x}%`, top: `${m.y}%` }}>
                                 <div className="w-6 h-6 rounded-full bg-brand-600/90 backdrop-blur-sm border-2 border-white flex items-center justify-center text-[8px] font-black text-white shadow-xl animate-in zoom-in">{m.votes > 0 ? m.votes : m.label}</div>
                             </div>
                         ))}
                     </div>
                 ) : isMedia ? (
                     <div className="grid grid-cols-2 gap-2 mb-4">
                         {localPollOptions.map(opt => {
                             const percent = totalVotes > 0 ? Math.round((opt.votes / totalVotes) * 100) : 0;
                             const isSelected = hasVoted === opt.id;
                             return (
                                 <div key={opt.id} onClick={(e) => { e.stopPropagation(); handleVote(opt.id); }} className={`relative aspect-square rounded-[5px] overflow-hidden border cursor-pointer group transition-all ${isSelected ? activeBorder : 'border-white/10 hover:border-brand-500/50'}`}>
                                     {opt.image ? (
                                         <img src={opt.image} className="w-full h-full object-cover" alt={opt.label} />
                                     ) : (
                                         <div className="w-full h-full bg-dark-800 flex items-center justify-center text-gray-600"><ImageIcon size={24}/></div>
                                     )}
                                     <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex flex-col justify-end p-2">
                                          <span className="text-[10px] font-black text-white uppercase truncate">{opt.label}</span>
                                          {hasVoted && <span className="text-[9px] font-bold text-brand-500">{percent}%</span>}
                                     </div>
                                     {isSelected && <div className="absolute inset-0 bg-brand-500/20 pointer-events-none"></div>}
                                 </div>
                             )
                         })}
                     </div>
                 ) : (
                     <div className="space-y-2 w-full">
                         {localPollOptions.map(opt => {
                             if (opt.isHeader) return <div key={opt.id} className="pt-4 pb-2 text-[10px] font-black text-brand-500 uppercase tracking-widest border-b border-white/10 mb-2">{opt.label}</div>;

                             const percent = totalVotes > 0 ? Math.round((opt.votes / totalVotes) * 100) : 0;
                             const isSelected = hasVoted === opt.id;
                             const hasHeaders = localPollOptions.some(o => o.isHeader);
                             
                             return (
                                 <div key={opt.id} onClick={(e) => { e.stopPropagation(); handleVote(opt.id); }} className={`relative h-10 rounded-[5px] border overflow-hidden cursor-pointer group transition-all ${hasHeaders ? 'ml-4 w-[calc(100%-1rem)]' : 'w-full'} ${isSelected ? activeBorder : 'border-white/10 hover:border-white/20'}`}>
                                     <div className={`absolute top-0 left-0 h-full ${barColor} transition-all duration-1000 ease-out`} style={{ width: `${hasVoted ? percent : 0}%` }}></div>
                                     <div className="absolute inset-0 flex items-center justify-between px-4 z-10">
                                         <span className="text-[10px] font-black text-white uppercase tracking-wide group-hover:text-white/90 transition-colors">{opt.label}</span>
                                         {hasVoted && <span className="text-[9px] font-black text-white">{percent}%</span>}
                                     </div>
                                 </div>
                             );
                         })}
                     </div>
                 )}
                 <div className="mt-4 flex items-end justify-between border-t border-white/5 pt-2">
                     <div className="text-[9px] font-black text-gray-500 uppercase tracking-widest">{totalVotes} Votes</div>
                     <div className="text-right"><div className="text-[8px] font-bold text-gray-500 uppercase tracking-widest mb-0.5">Ends in {pollData.endsAt || '24H'}</div></div>
                 </div>
             </div>
        );
    };

    // --- COMPACT / GRID VIEW ---
    if (compact) {
        return (
            <div className="mb-3 relative group">
                <div className="flex flex-col w-full relative">
                    <div onClick={handlePostClick} className="group z-10 bg-[#1a1a1a] bg-pattern border border-white/5 w-full relative transition-all duration-300 overflow-hidden rounded-[5px] cursor-pointer break-inside-avoid shadow-sm hover:shadow-lg hover:border-brand-500/30 flex flex-col h-full">
                        {/* Smaller aspect ratio for mobile compact view */}
                        <div className={`relative ${imageHeight ? imageHeight : (masonry ? 'w-full h-auto' : 'aspect-[4/3]')} bg-dark-900 overflow-hidden flex-1`}>
                        
                        {/* Only show User overlay if not hidden */}
                        {!pollData && !hideUser && (
                            <div className="absolute top-0 left-0 right-0 p-3 bg-gradient-to-b from-black/90 to-transparent z-20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-between pointer-events-none">
                                <div
                                    className="flex items-center gap-2 pointer-events-auto cursor-pointer"
                                    onClick={handleViewProfile}
                                    onMouseEnter={(e) => openAuthorHover(e.currentTarget)}
                                    onMouseLeave={scheduleCloseAuthorHover}
                                >
                                    <div className={`w-6 h-6 rounded-[5px] overflow-hidden border shadow-lg ${author?.isLuciStar ? 'border-yellow-500' : author?.isPremium ? 'border-gray-300' : 'border-white/20'}`}>
                                        <img src={displayAvatar || ''} className="w-full h-full object-cover" alt="" />
                                    </div>
                                    <div>
                                     <h3 className={`text-[10px] font-black uppercase tracking-tighter leading-none flex items-center gap-1 hover:underline ${getNameClass()}`}>
                                            {displayUsername}
                                            {isVerified && <ShieldCheck size={8} className="text-red-500" fill="currentColor"/>}
                                        </h3>
                                    </div>
                                </div>
                            </div>
                        )}
                        
                        {/* Media */}
                        {isInterest && (
                            <div className="absolute top-4 right-4 z-50">
                                <div className="bg-[#fb8a55] text-black p-1 rounded-full shadow-lg">
                                    <Star size={12} fill="currentColor" />
                                </div>
                            </div>
                        )}
                        {pollData ? renderPollContent() : isText ? (
                             <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center bg-gradient-to-br from-[#17191d] to-[#121316] min-h-[150px]">
                                 <FileText size={24} className="text-gray-600 mb-2" />
                                 <p className="text-white text-[10px] font-bold line-clamp-3 leading-relaxed tracking-wide">{content}</p>
                            </div>
                        ) : (
                            <LazyImage src={displayImage} className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105" alt="Content" />
                        )}
                        
                        {/* Title Overlay for Compact View */}
                        {!pollData && !isText && (
                            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-3 z-30">
                                 <h4 className="text-white font-bold text-xs line-clamp-2 leading-tight drop-shadow-md">{content || displayCategory}</h4>
                                 {(price && parseFloat(price) > 0) && (
                                    <div className="text-[#fb8a55] font-black text-[10px] mt-1 tabular-nums flex items-center gap-1">{price} LSC</div>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </div>
            <UserHoverCard
                user={isAuthorHoverOpen ? authorHoverProfile : null}
                anchorRect={authorHoverRect}
                placement="bottom"
                onMouseEnter={keepAuthorHoverOpen}
                onMouseLeave={scheduleCloseAuthorHover}
                onViewProfile={(uname) => {
                    setIsAuthorHoverOpen(false);
                    navigate(`/profile/${uname}`);
                }}
                onFollowToggle={() => {
                    setIsFollowing((prev) => !prev);
                }}
                isFollowing={isFollowing}
                onMessage={(u) => {
                    setIsAuthorHoverOpen(false);
                    window.dispatchEvent(new CustomEvent('openChat', { detail: { user: u } }));
                }}
            />
        </div>
        );
    }
    
    // Standard View (Non-Compact) Logic follows...
    return (
        <div className="mb-8 relative group">
            <UserHoverCard
                user={isAuthorHoverOpen ? authorHoverProfile : null}
                anchorRect={authorHoverRect}
                placement="bottom"
                onMouseEnter={keepAuthorHoverOpen}
                onMouseLeave={scheduleCloseAuthorHover}
                onViewProfile={(uname) => {
                    setIsAuthorHoverOpen(false);
                    navigate(`/profile/${uname}`);
                }}
                onFollowToggle={() => {
                    setIsFollowing((prev) => !prev);
                }}
                isFollowing={isFollowing}
                onMessage={(u) => {
                    setIsAuthorHoverOpen(false);
                    window.dispatchEvent(new CustomEvent('openChat', { detail: { user: u } }));
                }}
            />
            <div className="flex flex-row items-stretch gap-2 sm:gap-3 w-full relative">
                <div onClick={handlePostClick} className="group z-10 flex-1 min-w-0 bg-[#17191d] border border-white/10 hover:border-[#fb8a55]/40 w-full h-auto relative transition-all duration-300 overflow-hidden rounded-[6px] group/postcard">
                    
                    <EditPostModal isOpen={isEditModalOpen} onClose={() => setIsEditModalOpen(false)} post={{ id, type, title: 'Edit', content, price, tags: [], thumbnailUrl: displayImage }} onSave={() => window.location.reload()} />
                
                {/* Media Section */}
            <div className={`media-container relative bg-[#121316] w-full flex items-center justify-center overflow-hidden ${isTicketPool ? 'cursor-default' : 'cursor-pointer'} ${pollData ? 'h-auto' : isText ? 'min-h-[300px] p-6' : 'aspect-[16/10] sm:aspect-[4/3] max-h-[540px]'}`}>
                {/* Active Side-Preview Indicator Badge */}
                {(hoveredPreviewId || pinnedPreviewId) && !pollData && (
                    <div className="absolute bottom-3 left-3 z-30 flex items-center gap-2 px-2.5 py-1 rounded-[4px] bg-[#121316]/90 border border-[#fb8a55]/60 text-[10px] font-black uppercase tracking-wider text-[#fb8a55] shadow-lg">
                        <span>{pinnedPreviewId ? 'Pinned Creator Post' : 'Creator Preview'}</span>
                        {pinnedPreviewId && (
                            <button
                                type="button"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    setPinnedPreviewId(null);
                                    setCurrentPost(basePost);
                                }}
                                className="text-gray-300 hover:text-white underline ml-1"
                            >
                                Reset
                            </button>
                        )}
                    </div>
                )}

                {/* Hovered User Preview Overlay (disabled for pool cards) */}
                {!pollData && hoveredUser && (
                    <div className="absolute inset-0 z-40 bg-black/60 backdrop-blur-sm flex items-center justify-center animate-in fade-in duration-300">
                        <div className="flex flex-col items-center gap-4 scale-110">
                            <div className="w-32 h-32 rounded-full border-4 border-[#fb8a55] overflow-hidden shadow-[0_0_30px_rgba(251, 138, 85,0.4)]">
                                <img src={hoveredUser.avatar} referrerPolicy="no-referrer" className="w-full h-full object-cover" alt="" />
                            </div>
                            <div className="text-center">
                                <h4 className="text-xl font-black text-white uppercase tracking-tighter">{hoveredUser.name}</h4>
                                <p className="text-[10px] font-bold text-[#fb8a55] uppercase tracking-widest">View Profile</p>
                            </div>
                        </div>
                    </div>
                )}
                {/* Top Hover Overlay (disabled for pool cards to keep card clean and clear) */}
                {!pollData && (
                    <div className="absolute top-0 left-0 right-0 z-30 px-5 py-4 flex items-center justify-between bg-gradient-to-b from-black/90 via-black/40 to-transparent backdrop-blur-[1px] opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
                        <div
                            className="flex items-center gap-3 cursor-pointer pointer-events-auto"
                            onClick={handleViewProfile}
                            onMouseEnter={(e) => openAuthorHover(e.currentTarget)}
                            onMouseLeave={scheduleCloseAuthorHover}
                        >
                            <div className={`w-10 h-10 rounded-[5px] overflow-hidden border shadow-lg relative ${author?.isLuciStar ? 'border-yellow-500' : author?.isPremium ? 'border-gray-300' : 'border-white/20'}`}>
                                <img src={displayAvatar || ''} referrerPolicy="no-referrer" className="w-full h-full object-cover" alt={displayUsername} />
                            </div>
                            <div>
                                <div className="flex items-center gap-2">
                                    <h3 className={`text-sm font-black uppercase tracking-tighter leading-none drop-shadow-md hover:underline ${getNameClass()}`}>
                                        {displayUsername}
                                    </h3>
                                    {isVerified && <div className="text-red-500 drop-shadow-md"><ShieldCheck size={12} fill="currentColor" className="text-red-500"/></div>}
                                    {author?.isLuciStarPremium && <Crown size={10} className="text-yellow-500 fill-yellow-500" />}
                                    {author?.isLuciStar && <Star size={10} className="text-gray-300 fill-gray-300" />}
                                </div>
                                <div className="flex items-center gap-2 mt-0.5">
                                    <p className="text-[9px] font-bold text-gray-300 uppercase tracking-widest drop-shadow-md">
                                        {`VERIFIED STAR • ${date ? date.toUpperCase() : 'JUST NOW'}`}
                                    </p>
                                    {!isAnonymous && privacy && privacy !== 'public' && (
                                         <span className="text-[8px] font-black uppercase tracking-widest bg-white/10 px-1.5 py-0.5 rounded text-white flex items-center gap-1 border border-white/10">
                                             <Lock size={8} /> {privacy === 'subscribers' ? 'Subs Only' : 'Private'}
                                         </span>
                                    )}
                                    {privacy === 'public' && <Globe size={10} className="text-gray-400" />}
                                </div>
                            </div>
                        </div>
                        
                        <div className="flex items-center gap-3 pointer-events-auto">
                            {!isOwner && (
                                <button 
                                    onClick={handleFollow}
                                    className={`px-4 py-1.5 rounded-sm bg-white/10 backdrop-blur-md border border-white/20 text-white text-[9px] font-black uppercase tracking-widest hover:bg-[#fb8a55] hover:border-[#fb8a55] hover:text-black transition-all shadow-lg ${isFollowing ? 'opacity-50' : ''}`}
                                >
                                    {isFollowing ? 'Following' : 'Follow'}
                                </button>
                            )}
                            <button onClick={(e) => { e.stopPropagation(); setIsMenuOpen(!isMenuOpen); }} className="text-white hover:text-gray-300 drop-shadow-md">
                                <MoreHorizontal size={20} />
                            </button>
                        </div>
                    </div>
                )}

                {pollData ? (
                    <div className="w-full h-auto flex flex-col justify-center relative">{renderPollContent()}</div>
                ) : isText ? (
                     <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-[#17191d] to-[#121316]">
                         <p className="text-white text-lg font-bold leading-relaxed max-w-lg">{content}</p>
                     </div>
                ) : hasVideoPlayer ? (
                    <video ref={mediaRef} src="https://storage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4" className="w-full h-full object-cover" loop muted={isMuted} playsInline onClick={togglePlay} />
                ) : (
                    <LazyImage src={displayImage} className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]" alt="Content" />
                )}
                
                {!pollData && <Watermark className="bottom-4 right-4 z-20 pointer-events-none opacity-50" />}
            </div>
            
            {/* Footer Actions & Caption */}
            {!isTicketPool ? (
                <div className="bg-[#17191d] p-5 relative z-40 border-t border-white/10">
                    <div className="flex justify-between items-center mb-4">
                         <div className="flex gap-6">
                             <HeatReactionSlider initialHeat={heat} postId={id} size="md" />
                             <button onClick={(e) => { e.stopPropagation(); haptics.tap(); onCommentClick(id); }} className="flex items-center gap-2 text-white hover:text-[#fb8a55] transition-colors interactive">
                                 <MessageCircle size={24} strokeWidth={1.5} />
                                 <span className="text-sm font-black tabular-nums">{commentCount}</span>
                             </button>
                             {!hideTip && (
                                 <button onClick={(e) => { e.stopPropagation(); haptics.tap(); onTip(id); }} className="flex items-center gap-2 text-white hover:text-[#fb8a55] transition-colors interactive">
                                     <Gift size={24} strokeWidth={1.5} />
                                     <span className="text-sm font-black tabular-nums">12</span>
                                 </button>
                             )}
                         </div>
                         <button onClick={(e) => { e.stopPropagation(); haptics.tap(); setIsSaved(!isSaved); }} className={`transition-colors interactive ${isSaved ? 'text-[#fb8a55]' : 'text-white hover:text-[#fb8a55]'}`}>
                             <Bookmark size={24} strokeWidth={1.5} fill={isSaved ? "currentColor" : "none"} />
                         </button>
                    </div>

                    <div className="space-y-3">
                        <div className="text-sm text-gray-300 leading-relaxed cursor-pointer post-description-bg" onClick={handlePostClick}>
                            <span
                                className={`font-black mr-2 uppercase tracking-tighter cursor-pointer hover:underline interactive inline-block ${getNameClass()}`}
                                onClick={handleViewProfile}
                                onMouseEnter={(e) => openAuthorHover(e.currentTarget)}
                                onMouseLeave={scheduleCloseAuthorHover}
                            >
                                {displayUsername}
                            </span>
                            {content && !pollData && <span dangerouslySetInnerHTML={{ __html: content.replace(/#(\w+)/g, '<span class="text-[#fb8a55] font-bold hover:underline cursor-pointer">#$1</span>') }} />}
                        </div>
                        
                        {isStudioMode && (
                            <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t border-white/10">
                                {onPromote && (
                                    <button 
                                        onClick={(e) => { e.stopPropagation(); onPromote(id); }} 
                                        className="flex items-center justify-center gap-2 px-4 py-2 bg-[#21232a] hover:bg-white/10 text-white rounded-[5px] transition-colors text-[10px] font-black uppercase tracking-widest flex-1"
                                    >
                                        <Megaphone size={14} /> Promote
                                    </button>
                                )}
                                {onMonetize && (
                                    <button 
                                        onClick={(e) => { e.stopPropagation(); onMonetize(id); }} 
                                        className="flex items-center justify-center gap-2 px-4 py-2 bg-yellow-500/10 hover:bg-yellow-500/20 text-yellow-500 border border-yellow-500/20 rounded-[5px] transition-colors text-[10px] font-black uppercase tracking-widest flex-1"
                                    >
                                        <Coins size={14} /> Monetize
                                    </button>
                                )}
                                {onAnalytics && (
                                    <button 
                                        onClick={(e) => { e.stopPropagation(); onAnalytics(id); }} 
                                        className="flex items-center justify-center gap-2 px-4 py-2 bg-[#fb8a55] hover:bg-[#ffa57a] text-black rounded-[5px] transition-colors text-[10px] font-black uppercase tracking-widest shadow-lg shadow-[#fb8a55]/20 w-full mt-1"
                                    >
                                        <BarChart2 size={14} /> Content Performance
                                    </button>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            ) : isStudioMode ? (
                <div className="bg-[#17191d] px-5 py-3 relative z-40 flex flex-wrap gap-2">
                    {onPromote && (
                        <button 
                            onClick={(e) => { e.stopPropagation(); onPromote(id); }} 
                            className="flex items-center justify-center gap-2 px-4 py-2 bg-[#21232a] hover:bg-white/10 text-white rounded-[5px] transition-colors text-[10px] font-black uppercase tracking-widest flex-1"
                        >
                            <Megaphone size={14} /> Promote
                        </button>
                    )}
                    {onMonetize && (
                        <button 
                            onClick={(e) => { e.stopPropagation(); onMonetize(id); }} 
                            className="flex items-center justify-center gap-2 px-4 py-2 bg-yellow-500/10 hover:bg-yellow-500/20 text-yellow-500 border border-yellow-500/20 rounded-[5px] transition-colors text-[10px] font-black uppercase tracking-widest flex-1"
                        >
                            <Coins size={14} /> Monetize
                        </button>
                    )}
                    {onAnalytics && (
                        <button 
                            onClick={(e) => { e.stopPropagation(); onAnalytics(id); }} 
                            className="flex items-center justify-center gap-2 px-4 py-2 bg-[#fb8a55] hover:bg-[#ffa57a] text-black rounded-[5px] transition-colors text-[10px] font-black uppercase tracking-widest shadow-lg shadow-[#fb8a55]/20 w-full mt-1"
                        >
                            <BarChart2 size={14} /> Content Performance
                        </button>
                    )}
                </div>
            ) : null}
            </div>

                {/* Right Side Preview Rail: 3 Posts by the Same Creator (Compact Sizing, Hover to Preview) */}
                {!compact && !masonry && !isDetailView && (
                    <aside
                        onClick={(e) => e.stopPropagation()}
                        onMouseLeave={handleSideRailLeave}
                        className="w-20 sm:w-28 md:w-36 shrink-0 bg-[#1a1e28] border border-white/10 rounded-[6px] p-1.5 flex flex-col justify-between gap-1.5 z-10"
                    >
                        <div className="flex items-center justify-between gap-1 px-0.5 pb-1 border-b border-white/10">
                            <div className="flex items-center gap-1 min-w-0">
                                {displayAvatar && (
                                    <img
                                        src={displayAvatar}
                                        alt=""
                                        referrerPolicy="no-referrer"
                                        className="w-3 h-3 sm:w-3.5 sm:h-3.5 rounded-[3px] object-cover shrink-0"
                                    />
                                )}
                                <span className="text-[7px] sm:text-[8px] font-black uppercase tracking-wider text-gray-200 truncate">
                                    More Posts
                                </span>
                            </div>
                            {pinnedPreviewId ? (
                                <button
                                    type="button"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        setPinnedPreviewId(null);
                                        setHoveredPreviewId(null);
                                        setCurrentPost(basePost);
                                    }}
                                    className="text-[7px] font-black uppercase text-[#fb8a55] hover:text-white cursor-pointer shrink-0"
                                >
                                    Reset
                                </button>
                            ) : (
                                <span className="text-[7px] sm:text-[8px] font-mono text-[#fb8a55] font-bold shrink-0">3</span>
                            )}
                        </div>

                        <div className="flex flex-col gap-1.5 flex-1">
                            {sameUserPreviews.map((preview, pIdx) => {
                                const isActivePreview = hoveredPreviewId === preview.id || pinnedPreviewId === preview.id;
                                return (
                                    <button
                                        key={preview.id}
                                        type="button"
                                        onMouseEnter={() => handleSidePreviewEnter(preview)}
                                        onClick={(e) => handleSidePreviewClick(e, preview)}
                                        className={`group/side relative flex-1 min-h-[52px] sm:min-h-[64px] md:min-h-[72px] rounded-[5px] overflow-hidden text-left transition-all cursor-pointer ${
                                            isActivePreview
                                                ? 'ring-2 ring-[#fb8a55] bg-[#242936]'
                                                : 'bg-[#242936] hover:ring-1 hover:ring-[#fb8a55]/60'
                                        }`}
                                    >
                                        <img
                                            src={preview.imageUrl}
                                            alt={preview.category || `Post ${pIdx + 1}`}
                                            referrerPolicy="no-referrer"
                                            className="w-full h-full object-cover opacity-85 group-hover/side:opacity-100 group-hover/side:scale-105 transition-all duration-300"
                                        />
                                        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent p-1 sm:p-1.5 flex flex-col justify-between">
                                            <span className="self-start px-1 py-[1px] rounded-[2px] bg-black/70 text-[6px] sm:text-[7px] font-black uppercase tracking-wider text-gray-200 max-w-full truncate">
                                                {preview.category || preview.type}
                                            </span>
                                            <div className="min-w-0">
                                                <p className="text-[7px] sm:text-[9px] font-bold text-white line-clamp-1 leading-tight">
                                                    {preview.content}
                                                </p>
                                                <div className="flex items-center justify-between text-[6px] sm:text-[7px] text-gray-300 mt-0.5 tabular-nums">
                                                    <span className="text-[#fb8a55] font-bold flex items-center gap-0.5">
                                                        <Flame size={7} /> {preview.heat}
                                                    </span>
                                                    <span className="hidden md:inline">{preview.date}</span>
                                                </div>
                                            </div>
                                        </div>
                                    </button>
                                );
                            })}
                        </div>
                    </aside>
                )}
            </div>
        </div>
    );
};

export const PostCard = memo(PostCardComponent);
