import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { TipModal } from '../components/TipModal';
import { User } from '../types';
import { useInfiniteScroll } from '../hooks/useInfiniteScroll';
import { PostCard } from '../components/PostCard';
import { CommentsModal } from '../components/comments/CommentsModal';
import { PromoteModal } from '../components/PromoteModal';
import { api } from '../services/api';
import { 
    Loader2, Heart, Users, Ticket, Flame, Sparkles, 
    Vote, RotateCcw, ChevronDown, Check, ShieldCheck 
} from 'lucide-react';
import { StickyContainer } from '../components/ExploreStickyNav';
import { InlineSponsoredCreatorCard, RecommendedCreatorsFeedRow } from '../components/SponsoredSpotlight';
import timelineNeonCity from '@/src/assets/images/timeline_neon_city_1794480594873.jpg';
import { SHATTER_IMAGES, getShatterAvatar, getShatterImage } from '../utils/shatterMedia';

interface HomeProps {
    user: User;
}

const formatDate = (timestamp: number) => {
    const d = new Date(timestamp);
    return `${d.getMonth() + 1}/${d.getDate()}/${d.getFullYear()}`;
};

// Filter Tags: 'Circles' removed, Intimacies features a joined circles dropmenu
const FILTER_TAGS = ['Trending', 'Newest', 'Intimacies', 'Tickets'];

// Joined circles for the Intimacies dropmenu
const JOINED_CIRCLES = [
    { id: 'all', name: 'All Intimacies', count: '1.8k members', desc: 'All intimate posts & shared moments', avatar: getShatterAvatar(0) },
    { id: 'velvet', name: 'Velvet Lounge', count: '1.2k members', desc: 'Sensory aesthetics & private chats', avatar: getShatterAvatar(1) },
    { id: 'nightowls', name: 'Night Owls Circle', count: '2.1k members', desc: 'Late night confessions & art', avatar: getShatterAvatar(2) },
    { id: 'cosplay', name: 'Cosplay Society', count: '3.4k members', desc: 'Costume crafts & close connections', avatar: getShatterAvatar(3) },
    { id: 'secretgarden', name: 'Secret Garden', count: '450 members', desc: 'Private circle for close confidants', avatar: getShatterAvatar(4) },
    { id: 'cybervibes', name: 'Cyberpunk Connection', count: '890 members', desc: 'Digital nomads & techno-romance', avatar: getShatterAvatar(5) }
];

export default function Home({ user }: HomeProps) {
    const navigate = useNavigate();
    const location = useLocation();
    const [activeTab, setActiveTab] = useState('Trending');
    const [selectedCircle, setSelectedCircle] = useState<string>('all');
    const [intimacyDropdownOpen, setIntimacyDropdownOpen] = useState(false);
    const intimacyDropdownRef = useRef<HTMLDivElement>(null);

    const [trends, setTrends] = useState<any[]>([]);
    const [selectedPostId, setSelectedPostId] = useState<number | string | null>(null);
    const [tipModalOpen, setTipModalOpen] = useState(false);
    const [commentsModalOpen, setCommentsModalOpen] = useState(false);
    const [promoteModalOpen, setPromoteModalOpen] = useState(false);

    // Close Intimacies dropmenu on outside click
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (intimacyDropdownRef.current && !intimacyDropdownRef.current.contains(event.target as Node)) {
                setIntimacyDropdownOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    useEffect(() => {
        const loadInitialData = async () => {
            try {
                const trendsData = await api.get<any[]>('/trends/hashtags');
                setTrends(trendsData || []);
            } catch (e) { console.error(e); }
        };
        loadInitialData();
    }, [user.contentPreference]);

    const fetchFeed = useCallback(async (cursor?: string) => {
        let typeParam = 'All';
        let sortParam = 'trending';

        if (activeTab === 'Trending') { typeParam = 'Trending'; sortParam = 'trending'; }
        if (activeTab === 'Newest') { typeParam = 'All'; sortParam = 'newest'; }
        if (activeTab === 'Tickets') { typeParam = 'All'; sortParam = 'trending'; }
        if (activeTab === 'Intimacies') { typeParam = 'All'; sortParam = 'trending'; }

        const response = await api.get<{ items: any[], nextCursor?: string }>(`/feed?limit=10&cursor=${cursor || ''}&type=${typeParam}&sort=${sortParam}`);
        let items = response.items || [];
        
        if (activeTab === 'Tickets') {
            items = items.filter((i: any) => i.type === 'POLL' || !!i.pollData);
        }
        if (activeTab === 'Newest') {
             items.sort((a: any, b: any) => b.timestamp - a.timestamp);
        }

        if (!cursor) {
             const demoMix = items.length > 0 ? [...items] : [];

             if (activeTab === 'Trending' || activeTab === 'Newest') {
                 const photoCard = {
                     id: 'feed_photo_1',
                     type: 'PHOTO',
                     content: "Just captured this amazing sunset in the cyberpunk district. The neon reflections are unreal tonight. #photography #cyberpunk #cityscape",
                     thumbnailUrl: timelineNeonCity,
                     user: { username: "alex_smith", displayName: "Alex Smith", avatar: getShatterAvatar(1), isVerified: true },
                     heat: 3400,
                     tags: ['photography', 'cyberpunk', 'cityscape'],
                     timestamp: Date.now() - 1200000
                 };
                 
                 const videoCard = {
                    id: 'feed_video_mock',
                    type: 'VIDEO',
                    title: 'Cinematic Travel Vlog: Neon City',
                    content: 'Exploring the nightlife in 1080p. The atmosphere is incredible. #travel #vlog #1080p',
                    thumbnailUrl: SHATTER_IMAGES.city,
                    user: { username: "sarah_jones", displayName: "Sarah Jones", avatar: getShatterAvatar(2), isVerified: true },
                    heat: 5400,
                    tags: ['travel', 'vlog', '1080p'],
                    timestamp: Date.now() - 3600000
                };

                // Boosted Content injected directly as a native Post Card in the timeline (no sponsored labels)
                const boostedTimelinePost1 = {
                    id: 'boosted_timeline_post_1',
                    type: 'PHOTO',
                    content: 'Shattered Prism Series: Volume 3 Drop. High-contrast studio photography and amber crystal refraction across district 9. #cyberpunk #photography #shatter',
                    thumbnailUrl: SHATTER_IMAGES.portrait,
                    user: { username: "alexvance", displayName: "Alex Vance", avatar: getShatterAvatar(0), isVerified: true },
                    heat: 4800,
                    tags: ['cyberpunk', 'photography', 'architecture'],
                    timestamp: Date.now() - 1800000
                };

                const shortCard = {
                    id: 'feed_short_mock',
                    type: 'SHORT',
                    title: 'Quick Drawing Tip',
                    content: 'How to shade shattered glass highlights in 30 seconds! #art #tutorial #shorts',
                    thumbnailUrl: SHATTER_IMAGES.crystal,
                    user: { username: "mike_johnson", displayName: "Mike Johnson", avatar: getShatterAvatar(3) },
                    heat: 12000,
                    tags: ['art', 'tutorial', 'shorts'],
                    timestamp: Date.now() - 7200000
                };

                const comicCard = {
                    id: 'feed_comic_mock',
                    type: 'COMIC',
                    title: 'The Shatter Chronicles: Ep 1',
                    content: 'Read the first chapter of my new sci-fi graphic novel. #comic #webtoon #scifi',
                    thumbnailUrl: SHATTER_IMAGES.comic,
                    user: { username: "emily_davis", displayName: "Emily Davis", avatar: getShatterAvatar(4), isVerified: true },
                    heat: 3200,
                    tags: ['comic', 'webtoon', 'scifi'],
                    timestamp: Date.now() - 10800000
                };

                const collectionCard = {
                    id: 'feed_coll_mock',
                    type: 'COLLECTION',
                    title: 'Shatter Crystal Relic Vol. 1',
                    content: 'High-res 3D artifacts & studio textures for your projects. Available now! #assets #design',
                    thumbnailUrl: SHATTER_IMAGES.collectible,
                    user: { username: "chris_brown", displayName: "Chris Brown", avatar: getShatterAvatar(5) },
                    price: "15.00",
                    heat: 600,
                    tags: ['assets', 'design', 'store'],
                    timestamp: Date.now() - 14400000
                };

                // Rich Ticket Pool Card with Pool LSC, Pool Entry options with logos, tags, total entry, entry fees, and winning output
                const ticketPollCard = {
                    id: 'feed_poll_ticket',
                    type: 'POLL',
                    user: { username: "jessica_wilson", displayName: "Jessica Wilson", avatar: getShatterAvatar(6), isVerified: true },
                    pollData: {
                        question: "Weekly 5,000 LSC Grand Jackpot",
                        subtitle: "Weekend Community Drawing",
                        poolLsc: "5,000 LSC",
                        winningOutput: "4,500 LSC",
                        ticketPrice: "50",
                        totalEntries: 165,
                        endsAt: "24H",
                        options: [
                            { id: '1', label: 'Cyber Syndicate', votes: 120, logo: SHATTER_IMAGES.crystal },
                            { id: '2', label: 'Solaris Vanguard', votes: 35, logo: SHATTER_IMAGES.collectible },
                            { id: '3', label: 'Vortex Legion', votes: 10, logo: SHATTER_IMAGES.arena }
                        ],
                        type: 'ticket_pool'
                    },
                    tags: ['LOTTO', 'JACKPOT', 'COMMUNITY', 'WIN'],
                    timestamp: Date.now() - 500000
                };

                // Second boosted content item rendered as regular post card
                const boostedTimelinePost2 = {
                    id: 'boosted_timeline_post_2',
                    type: 'PHOTO',
                    content: 'Studio Mirror Reflections & Lighting Breakdown. Step-by-step behind-the-scenes photography setup. #studio #photography #lighting',
                    thumbnailUrl: SHATTER_IMAGES.studio,
                    user: { username: "audiolab", displayName: "AudioLab", avatar: getShatterAvatar(7), isVerified: true },
                    heat: 3890,
                    tags: ['studio', 'photography', 'lighting'],
                    timestamp: Date.now() - 4200000
                };

                const interactivePollCard = {
                    id: 'feed_poll_map',
                    type: 'POLL',
                    user: { username: "david_taylor", displayName: "David Taylor", avatar: getShatterAvatar(1), isVerified: true },
                    pollData: {
                        question: "Where do we drop?",
                        subtitle: "Map Strategy Vote",
                        type: 'standard',
                        mode: 'interactive',
                        image: SHATTER_IMAGES.arena,
                        markers: [
                            { id: '1', x: 20, y: 30, label: 'Sector A', votes: 120 },
                            { id: '2', x: 50, y: 50, label: 'Central Hub', votes: 450 },
                            { id: '3', x: 80, y: 70, label: 'Outpost', votes: 80 }
                        ],
                        endsAt: "15m"
                    },
                    tags: ['GAMING', 'STRATEGY'],
                    timestamp: Date.now() - 300000
                };

                const pointerTicketCard = {
                    id: 'feed_pointer_ticket',
                    type: 'POLL',
                    user: { username: "sarahnoir", displayName: "Sarah Noir", avatar: getShatterAvatar(4), isVerified: true },
                    pollData: {
                        question: "Mascot Loadout & Treats — Pointer Ticket",
                        subtitle: "Click image pins or pick points by category head",
                        type: 'pointer_ticket',
                        mode: 'interactive',
                        selectionMode: 'per_section',
                        ticketPrice: '15',
                        image: SHATTER_IMAGES.studio,
                        sections: [
                            { id: 'sec_eat', title: 'Ducks eat', selectionMode: 'single' },
                            { id: 'sec_wear', title: 'Ducks like to wear', selectionMode: 'multiple' }
                        ],
                        markers: [
                            { id: 'pt_eat_1', x: 26, y: 42, label: 'Golden Corn Mix', votes: 84, sectionId: 'sec_eat' },
                            { id: 'pt_eat_2', x: 42, y: 64, label: 'Pond Greens', votes: 61, sectionId: 'sec_eat' },
                            { id: 'pt_wear_1', x: 64, y: 32, label: 'Neon Visor', votes: 112, sectionId: 'sec_wear' },
                            { id: 'pt_wear_2', x: 78, y: 55, label: 'Crown Cap', votes: 95, sectionId: 'sec_wear' }
                        ],
                        endsAt: "18H"
                    },
                    tags: ['POINTER', 'TICKET', 'CUSTOM'],
                    timestamp: Date.now() - 450000
                };
                
                const resourceCard = {
                    id: 'feed_res_mock',
                    type: 'RESOURCE',
                    title: 'Creator Growth Guide 2025',
                    content: 'Learn how to maximize your reach on LuciSin. #guide #tips',
                    thumbnailUrl: SHATTER_IMAGES.creative,
                    user: { username: "lucisin_official", displayName: "LuciSin Official", avatar: getShatterAvatar(2), isVerified: true },
                    heat: 8900,
                    category: "Knowledge",
                    tags: ['guide', 'tips', 'growth'],
                    timestamp: Date.now() - 14400000
                };

                demoMix.splice(0, 0, photoCard);
                demoMix.splice(2, 0, videoCard);
                demoMix.splice(3, 0, ticketPollCard);
                demoMix.splice(4, 0, pointerTicketCard);
                demoMix.splice(5, 0, boostedTimelinePost1); // Boosted content as standard timeline post card
                demoMix.splice(7, 0, shortCard);
                demoMix.splice(8, 0, interactivePollCard);
                demoMix.splice(9, 0, boostedTimelinePost2); // Second boosted content as standard timeline post card
                demoMix.splice(10, 0, comicCard);
                demoMix.splice(11, 0, collectionCard);
                demoMix.splice(12, 0, resourceCard);
             }

             // Intimacies tab: supports filtering by joined circle
             if (activeTab === 'Intimacies') {
                 items.length = 0; 
                 
                 const activeCircleData = JOINED_CIRCLES.find(c => c.id === selectedCircle) || JOINED_CIRCLES[0];
                 const circleTag = selectedCircle === 'all' ? 'Intimacy' : activeCircleData.name.replace(/\s+/g, '');

                 const intimacyMocks = Array.from({ length: 6 }).map((_, i) => ({
                    id: `intimacy_post_${selectedCircle}_${i}`,
                    type: 'PHOTO',
                    content: selectedCircle === 'all'
                        ? `Sharing a vulnerable moment with my close circle. #intimacy #connection`
                        : `Exclusive update shared in ${activeCircleData.name}. Thank you all for the deep connection and support. #${circleTag.toLowerCase()} #intimacy`,
                    thumbnailUrl: getShatterImage(i + selectedCircle.length),
                    user: { 
                        username: `circle_member_${i + 1}`, 
                        displayName: `Circle Member ${i + 1}`, 
                        avatar: getShatterAvatar(i), 
                        isVerified: true 
                    },
                    heat: 650 + (i * 65),
                    tags: ['Intimacy', circleTag, 'Connection'],
                    timestamp: Date.now() - (i * 3600000),
                    isAdult: true 
                }));
                 items.push(...intimacyMocks);
                 demoMix.length = 0;
                 demoMix.push(...intimacyMocks);
             }

             // Tickets Tab: Rich collection of ticket pool cards with pool LSC, entry logos, tags, total entries, entry fees, and winning output
             if (activeTab === 'Tickets') {
                 items.length = 0;
                 const ticketMocks = [
                     {
                         id: 'ticket_pool_1',
                         type: 'POLL',
                         user: { username: "jessica_wilson", displayName: "Jessica Wilson", avatar: getShatterAvatar(0), isVerified: true },
                         pollData: {
                             question: "Weekly 5,000 LSC Grand Jackpot",
                             subtitle: "Weekend Community Drawing",
                             poolLsc: "5,000 LSC",
                             winningOutput: "4,500 LSC",
                             ticketPrice: "50",
                             totalEntries: 165,
                             endsAt: "24H",
                             options: [
                                 { id: '1', label: '1x Entry Ticket (50 LSC)', votes: 120 },
                                 { id: '2', label: '5x Lucky Bundle (250 LSC)', votes: 35 },
                                 { id: '3', label: '10x High Roller (500 LSC)', votes: 10 }
                             ],
                             type: 'ticket_pool'
                         },
                         tags: ['LOTTO', 'JACKPOT', 'WEEKLY', 'WIN'],
                         timestamp: Date.now() - 3600000
                     },
                     {
                         id: 'ticket_pool_2',
                         type: 'POLL',
                         user: { username: "marcus_vance", displayName: "Marcus Vance", avatar: getShatterAvatar(1), isVerified: true },
                         pollData: {
                             question: "15,000 LSC Creator Milestone Pool",
                             subtitle: "Celebration Pot • 90% Direct Winner Payout",
                             poolLsc: "15,000 LSC",
                             winningOutput: "13,500 LSC",
                             ticketPrice: "100",
                             totalEntries: 210,
                             endsAt: "48H",
                             options: [
                                 { id: '1', label: '1x Participant Ticket (100 LSC)', votes: 140 },
                                 { id: '2', label: '3x Gold Entry (300 LSC)', votes: 50 },
                                 { id: '3', label: '5x Champion Pack (500 LSC)', votes: 20 }
                             ],
                             type: 'ticket_pool'
                         },
                         tags: ['CREATOR', 'WIN', 'COMMUNITY', 'MILESTONE'],
                         timestamp: Date.now() - 7200000
                     },
                     {
                         id: 'ticket_pool_3',
                         type: 'POLL',
                         user: { username: "chloe_luxe", displayName: "Chloe Luxe", avatar: getShatterAvatar(2), isVerified: true },
                         pollData: {
                             question: "Flash 2,000 LSC Speed Raffle",
                             subtitle: "Quick Draw • Closes this evening",
                             poolLsc: "2,000 LSC",
                             winningOutput: "1,800 LSC",
                             ticketPrice: "25",
                             totalEntries: 280,
                             endsAt: "3H",
                             options: [
                                 { id: '1', label: '1x Flash Ticket (25 LSC)', votes: 210 },
                                 { id: '2', label: '4x Speed Pack (100 LSC)', votes: 70 }
                             ],
                             type: 'ticket_pool'
                         },
                         tags: ['SPEED', 'RAFFLE', 'JACKPOT'],
                         timestamp: Date.now() - 10800000
                     },
                     {
                         id: 'pointer_ticket_1',
                         type: 'POLL',
                         user: { username: "sarahnoir", displayName: "Sarah Noir", avatar: getShatterAvatar(4), isVerified: true },
                         pollData: {
                             question: "Mascot Loadout & Treats — Pointer Ticket",
                             subtitle: "Pick by numbered category head or click pins directly on the image",
                             type: 'pointer_ticket',
                             mode: 'interactive',
                             selectionMode: 'per_section',
                             ticketPrice: '15',
                             image: SHATTER_IMAGES.studio,
                             sections: [
                                 { id: 'sec_eat', title: 'Ducks eat', selectionMode: 'single' },
                                 { id: 'sec_wear', title: 'Ducks like to wear', selectionMode: 'multiple' }
                             ],
                             markers: [
                                 { id: 'pt_eat_1', x: 26, y: 42, label: 'Golden Corn Mix', votes: 84, sectionId: 'sec_eat' },
                                 { id: 'pt_eat_2', x: 42, y: 64, label: 'Pond Greens', votes: 61, sectionId: 'sec_eat' },
                                 { id: 'pt_wear_1', x: 64, y: 32, label: 'Neon Visor', votes: 112, sectionId: 'sec_wear' },
                                 { id: 'pt_wear_2', x: 78, y: 55, label: 'Crown Cap', votes: 95, sectionId: 'sec_wear' }
                             ],
                             endsAt: "18H"
                         },
                         tags: ['POINTER', 'TICKET', 'INTERACTIVE'],
                         timestamp: Date.now() - 12400000
                     },
                     {
                         id: 'ticket_short_1',
                         type: 'SHORT',
                         user: { username: "sarah_jones", displayName: "Sarah Jones", avatar: getShatterAvatar(2), isVerified: true },
                         content: "Video pauses at each spotlight to point out the clip cut — pick a label inside the short to jump & back.",
                         thumbnailUrl: SHATTER_IMAGES.city,
                         pollData: {
                             question: "Which neon frame hits harder in this Short?",
                             subtitle: "Free Variety Shorts Entry",
                             poolLsc: "0 LSC",
                             winningOutput: "0 LSC",
                             ticketPrice: "0",
                             totalEntries: 312,
                             endsAt: "12H",
                             mode: 'media',
                             type: 'ticket_pool',
                             image: SHATTER_IMAGES.city,
                             videoUrl: 'https://storage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
                             options: [
                                 { id: 'v1', label: 'Rain Alley Cut', votes: 164, logo: SHATTER_IMAGES.city, cueTime: 2.5, pointX: 34, pointY: 42, pointHint: 'Neon reflection framing' },
                                 { id: 'v2', label: 'Rooftop Neon Loop', votes: 148, logo: SHATTER_IMAGES.studio, cueTime: 6.0, pointX: 68, pointY: 48, pointHint: 'Skyline glow transition' }
                             ]
                         },
                         tags: ['SHORTS', 'TICKET', 'FREE', 'CINEMA'],
                         timestamp: Date.now() - 2400000
                     },
                     {
                         id: 'ticket_short_2',
                         type: 'SHORT',
                         user: { username: "audiolab", displayName: "AudioLab", avatar: getShatterAvatar(7), isVerified: true },
                         content: "Tap any choose label in the video to pause and highlight the exact studio detail.",
                         thumbnailUrl: SHATTER_IMAGES.studio,
                         pollData: {
                             question: "Which studio rig setup gets the next Short drop?",
                             subtitle: "Shorts Ticket Pool",
                             poolLsc: "3,500 LSC",
                             winningOutput: "3,150 LSC",
                             ticketPrice: "25",
                             totalEntries: 194,
                             endsAt: "16H",
                             mode: 'text',
                             type: 'ticket_pool',
                             image: SHATTER_IMAGES.studio,
                             videoUrl: 'https://storage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
                             options: [
                                 { id: 'sv1', label: 'Lighting Rig Short', votes: 112, logo: SHATTER_IMAGES.studio, cueTime: 3.0, pointX: 30, pointY: 38, pointHint: 'Overhead key spotlight' },
                                 { id: 'sv2', label: 'Prism Lens Clip', votes: 82, logo: SHATTER_IMAGES.crystal, cueTime: 6.5, pointX: 66, pointY: 50, pointHint: 'Amber crystal flare' },
                                 { id: 'sv3', label: 'Wide Studio Pan', votes: 46, logo: SHATTER_IMAGES.arena, cueTime: 9.0, pointX: 50, pointY: 44, pointHint: 'Full stage depth' }
                             ]
                         },
                         tags: ['SHORTS', 'STUDIO', 'TICKET'],
                         timestamp: Date.now() - 5200000
                     },
                     {
                         id: 'pointer_ticket_2',
                         type: 'POLL',
                         user: { username: "david_taylor", displayName: "David Taylor", avatar: getShatterAvatar(5), isVerified: true },
                         pollData: {
                             question: "Arena Spot & Prop Selection (Single Pick)",
                             subtitle: "Single-selection image pointer ticket across numbered zones",
                             type: 'pointer_ticket',
                             mode: 'interactive',
                             selectionMode: 'single',
                             ticketPrice: '0',
                             image: SHATTER_IMAGES.arena,
                             sections: [
                                 { id: 'zone_1', title: 'Stage Lighting', selectionMode: 'single' },
                                 { id: 'zone_2', title: 'Camera Angles', selectionMode: 'single' }
                             ],
                             markers: [
                                 { id: 'z_1', x: 24, y: 30, label: 'Amber Spotlight', votes: 49, sectionId: 'zone_1' },
                                 { id: 'z_2', x: 48, y: 45, label: 'Cyan Rim', votes: 73, sectionId: 'zone_1' },
                                 { id: 'z_3', x: 75, y: 35, label: 'Overhead Crane', votes: 62, sectionId: 'zone_2' },
                                 { id: 'z_4', x: 68, y: 72, label: 'Low Wide Shot', votes: 38, sectionId: 'zone_2' }
                             ],
                             endsAt: "6H"
                         },
                         tags: ['POINTER', 'STUDIO', 'FREE'],
                         timestamp: Date.now() - 14400000
                     }
                 ];
                 items.push(...ticketMocks);
                 demoMix.length = 0;
                 demoMix.push(...ticketMocks);
             }

             return { items: demoMix, nextCursor: response.nextCursor };
        }
        
        return { items, nextCursor: response.nextCursor };
    }, [activeTab, selectedCircle]);

    const { data: feedItems, loading, refresh } = useInfiniteScroll(fetchFeed);

    useEffect(() => {
        refresh();
    }, [activeTab, selectedCircle, user.contentPreference]);

    const handlePostClick = (item: any) => {
        if (item.type === 'POLL') navigate(`/poll/${item.id}`);
        else if (item.type === 'COLLECTION' || item.type === 'PRODUCT') navigate(`/collection/view/${item.id}`);
        else if (item.type === 'COMIC') navigate(`/comic/${item.id}`);
        else if (item.type === 'RESOURCE') navigate(`/knowledge/${item.id}`);
        else if (item.type === 'VIDEO') navigate(`/video/${item.id}`);
        else if (item.type === 'SHORT') navigate(`/videos`);
        else if (item.type === 'PHOTO') navigate(`/photo/${item.id}`);
        else navigate(`/post/${item.id}`);
    };

    const mainFeedItems = feedItems;
    const currentCircleName = JOINED_CIRCLES.find(c => c.id === selectedCircle)?.name || 'Intimacies';

    return (
        <div className="flex flex-col min-h-full">
            <TipModal isOpen={tipModalOpen} onClose={() => setTipModalOpen(false)} creatorName={`Creator ${selectedPostId}`} />
            <CommentsModal isOpen={commentsModalOpen} onClose={() => setCommentsModalOpen(false)} postId={selectedPostId || 0} />
            <PromoteModal isOpen={promoteModalOpen} onClose={() => setPromoteModalOpen(false)} mode="hashtag" />
            
            {/* Centered Content Container optimized for PC & mobile inside site gutters */}
            <div className="w-full min-h-screen bg-[#151820] flex flex-col relative shadow-2xl">
                {/* Filters & Navigation - Sticky bar */}
                <StickyContainer className="px-4 md:px-6 relative z-40 overflow-visible bg-[#1a1e28]/95">
                    {/* Sorting Filters */}
                    <div className="flex items-start gap-4 relative w-full max-w-[1160px] mx-auto overflow-visible">
                        <div className="flex flex-wrap items-center gap-2 flex-1 overflow-visible">
                            {FILTER_TAGS.map(filter => {
                                if (filter === 'Intimacies') {
                                    return (
                                        <div key={filter} className="relative z-50" ref={intimacyDropdownRef}>
                                            <button
                                                onClick={() => {
                                                    setActiveTab('Intimacies');
                                                    setIntimacyDropdownOpen(prev => !prev);
                                                }}
                                                className={`px-4 py-2 text-[10px] font-black uppercase tracking-[0.2em] whitespace-nowrap transition-all flex items-center gap-2 rounded-[5px] relative z-50 ${
                                                    activeTab === 'Intimacies' 
                                                    ? 'text-pink-400 bg-pink-500/15' 
                                                    : 'text-pink-300/80 hover:text-pink-300 hover:bg-pink-500/10'
                                                }`}
                                            >
                                                <Heart size={18} className={activeTab === 'Intimacies' ? 'text-pink-400' : 'text-pink-400/75'} fill={activeTab === 'Intimacies' ? 'currentColor' : 'none'} />
                                                <span>{selectedCircle !== 'all' ? currentCircleName : 'Intimacies'}</span>
                                                <ChevronDown size={12} className={`transition-transform duration-200 ${intimacyDropdownOpen ? 'rotate-180 text-pink-400' : 'text-pink-300/70'}`} />
                                            </button>

                                            {/* Dropdown Menu showing Joined Circles with Y-Overlay */}
                                            {intimacyDropdownOpen && (
                                                <>
                                                    {/* Full viewport Y-Overlay */}
                                                    <div 
                                                        className="fixed inset-0 z-40 bg-black/40 backdrop-blur-[1px]" 
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            setIntimacyDropdownOpen(false);
                                                        }} 
                                                    />

                                                    {/* Floating Menu overlay */}
                                                    <div className="absolute top-full left-0 mt-2 w-72 sm:w-80 bg-[#1a1e28] rounded-[12px] shadow-[0_25px_50px_rgba(0,0,0,0.65)] p-2 z-50 animate-in fade-in zoom-in-95 duration-150">
                                                        <div className="px-3 py-2 border-b border-white/10 flex items-center justify-between">
                                                            <span className="text-[9px] font-bold uppercase tracking-wider text-gray-400">Your Joined Circles</span>
                                                            <span className="text-[8px] bg-pink-500/20 px-2 py-0.5 rounded-[3px] text-pink-300 font-bold">{JOINED_CIRCLES.length - 1} Joined</span>
                                                        </div>

                                                        <div className="max-h-64 overflow-y-auto no-scrollbar py-1.5 space-y-1">
                                                            {JOINED_CIRCLES.map((circle) => {
                                                                const isSelected = selectedCircle === circle.id;
                                                                return (
                                                                    <button
                                                                        key={circle.id}
                                                                        onClick={() => {
                                                                            setSelectedCircle(circle.id);
                                                                            setActiveTab('Intimacies');
                                                                            setIntimacyDropdownOpen(false);
                                                                        }}
                                                                        className={`group/circ w-full text-left p-2 flex items-center gap-2.5 transition-all duration-200 cursor-pointer ${
                                                                            isSelected 
                                                                                ? 'rounded-[12px] bg-pink-500/20 text-white' 
                                                                                : 'rounded-full text-gray-300 hover:rounded-[12px] hover:bg-pink-500/15 hover:text-white'
                                                                        }`}
                                                                    >
                                                                        <img 
                                                                            src={circle.avatar} 
                                                                            alt=""
                                                                            referrerPolicy="no-referrer"
                                                                            className={`w-7 h-7 object-cover shrink-0 transition-all duration-200 ${
                                                                              isSelected ? 'rounded-[8px]' : 'rounded-full group-hover/circ:rounded-[8px]'
                                                                            }`} 
                                                                        />
                                                                        <div className="flex-1 min-w-0">
                                                                            <div className="flex items-center justify-between">
                                                                                <span className="text-xs font-bold truncate block">{circle.name}</span>
                                                                                {isSelected && <Check size={12} className="text-pink-400 shrink-0 ml-1" />}
                                                                            </div>
                                                                            <span className="text-[9px] text-gray-500 font-normal block truncate">{circle.count}</span>
                                                                        </div>
                                                                    </button>
                                                                );
                                                            })}
                                                        </div>

                                                        <div className="pt-1.5 mt-1 border-t border-white/10">
                                                            <button
                                                                onClick={() => {
                                                                    setIntimacyDropdownOpen(false);
                                                                    navigate('/intimacy');
                                                                }}
                                                                className="w-full text-center py-1.5 px-2 text-[10px] font-bold uppercase tracking-wider text-pink-300 hover:text-white hover:bg-pink-500/15 rounded-[8px] transition-all flex items-center justify-center gap-1.5"
                                                            >
                                                                <Users size={12} />
                                                                <span>Manage Circles</span>
                                                            </button>
                                                        </div>
                                                    </div>
                                                </>
                                            )}
                                        </div>
                                    );
                                }

                                return (
                                    <button
                                        key={filter}
                                        onClick={() => setActiveTab(filter)}
                                        className={`px-4 py-2 text-[10px] font-black uppercase tracking-[0.2em] whitespace-nowrap transition-all flex items-center gap-2 rounded-[5px] ${
                                            activeTab === filter 
                                            ? 'text-[#fb8a55] bg-[#232836]' 
                                            : 'text-gray-400 hover:text-white hover:bg-white/5'
                                        }`}
                                    >
                                        {filter === 'Trending' && <Flame size={18} className={activeTab === 'Trending' ? 'text-[#fb8a55]' : 'opacity-50'} />}
                                        {filter === 'Newest' && <Sparkles size={18} className={activeTab === 'Newest' ? 'text-[#fb8a55]' : 'opacity-50'} />}
                                        {filter === 'Tickets' && <Vote size={18} className={activeTab === 'Tickets' ? 'text-[#fb8a55]' : 'opacity-50'} />}
                                        {filter}
                                    </button>
                                );
                            })}
                        </div>
                        
                        <button 
                            onClick={() => refresh()}
                            className="p-2 bg-[#232836] rounded-[5px] text-gray-400 hover:text-[#fb8a55] transition-all shadow-lg shrink-0"
                            title="Refresh Feed"
                        >
                            <RotateCcw size={16} className={loading ? "animate-spin" : ""} />
                        </button>
                    </div>
                </StickyContainer>

                <div className="w-full max-w-[1160px] mx-auto pb-20 mt-6 px-4 md:px-6">
                    {/* Main Feed Column - Centered PC Layout */}
                    <div className="space-y-8 min-w-0">
                        {mainFeedItems.map((item: any, index) => (
                            <React.Fragment key={`${item.id}-${index}`}>
                                <div className={item.isNew ? "animate-in fade-in slide-in-from-top-4 duration-1000" : ""}>
                                    <div onClick={() => handlePostClick(item)} className="cursor-pointer transition-transform duration-300 h-auto mb-8">
                                        <PostCard 
                                            id={item.id} 
                                            type={item.type || 'photo'} 
                                            category={item.category || item.type}
                                            date={formatDate(item.timestamp)}
                                            content={item.content || item.title}
                                            imageUrl={item.thumbnailUrl || item.url}
                                            pollData={item.pollData}
                                            isPaid={item.privacy === 'paid' || (item.price && parseFloat(item.price) > 0)}
                                            price={item.price}
                                            ownerId={item.userId}
                                            privacy={item.privacy}
                                            author={item.user}
                                            tags={item.tags}
                                            isPromoted={false} 
                                            onTip={(id) => { setSelectedPostId(id); setTipModalOpen(true); }} 
                                            onCommentClick={(id) => { setSelectedPostId(id); setCommentsModalOpen(true); }} 
                                        />
                                    </div>
                                </div>

                                {/* Inbetween 1: Recommended Creator Spotlight Card */}
                                {index === 2 && (
                                    <div className="mb-8">
                                        <InlineSponsoredCreatorCard creator={{
                                            id: 'inline_sp_1',
                                            name: 'Aria Thorne',
                                            username: 'ariathorne',
                                            avatar: getShatterAvatar(3),
                                            category: 'Visual Design & 3D',
                                            followers: 42300,
                                            bio: 'Specializing in hyper-realistic cyberpunk architecture and high-end digital aesthetics.'
                                        }} />
                                    </div>
                                )}

                                {/* Inbetween 2: Recommended Creators Showcase Row */}
                                {index === 5 && (
                                    <div className="mb-8">
                                        <RecommendedCreatorsFeedRow />
                                    </div>
                                )}
                            </React.Fragment>
                        ))}
                        
                        {mainFeedItems.length === 0 && !loading && (
                            <div className="py-20 text-center opacity-40 text-xs font-black uppercase tracking-widest text-gray-500">
                                No content found for these filters.
                            </div>
                        )}
                        
                        {loading && <div className="py-10 flex justify-center"><Loader2 className="animate-spin text-[#fb8a55]" size={32} /></div>}
                    </div>
                </div>
            </div>
        </div>
    );
}
