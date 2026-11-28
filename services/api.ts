
import { db } from './db';
import { authService } from './authService';
import liveGamingStudio from '@/src/assets/images/live_gaming_studio_1794622805126.jpg';
import liveDjMusic from '@/src/assets/images/live_dj_music_1794622804295.jpg';
import liveJustChatting from '@/src/assets/images/live_just_chatting_1794622805668.jpg';
import liveCreativeArt from '@/src/assets/images/live_creative_art_1794622805949.jpg';
import liveIrlNightwalk from '@/src/assets/images/live_irl_nightwalk_1794622806589.jpg';
import liveEsportsArena from '@/src/assets/images/live_esports_arena_1794622805806.jpg';

export interface ApiResponse<T> {
    data: T;
    message?: string;
    success: boolean;
}

interface PaginatedResponse<T> {
    items: T[];
    nextCursor?: string;
}

export const api = {
    get: async <T>(endpoint: string): Promise<T> => {
        const [pathString, queryString] = endpoint.split('?');
        const params = new URLSearchParams(queryString);
        const limit = parseInt(params.get('limit') || '10'); 
        const cursor = params.get('cursor') || undefined;
        const type = params.get('type') || 'All';
        const category = params.get('category') || undefined;
        
        const user = authService.getCurrentUser();
        const preference = user?.contentPreference || 'dating';

        if (pathString === '/trends/hashtags') {
            return (await db.getTrends('general')) as unknown as T;
        }
        
        if (pathString === '/trends/tags') {
            const section = params.get('section') || 'general';
            return (await db.getTrends(section)) as unknown as T;
        }

        if (pathString === '/feed') {
            const items = await db.getPosts(type === 'All' ? undefined : type, category);
            return { items, nextCursor: undefined } as unknown as T;
        }

        if (pathString === '/notifications') {
            return db.getNotifications() as unknown as T;
        }

        if (pathString === '/wallet') {
            const dbWallet = db.getWallet(user?.id || '');
            const storedRaw = localStorage.getItem('lucisin_wallet_balance_v1');
            const storedBalance = storedRaw !== null ? Number(storedRaw) : NaN;
            const liveBalance =
                user?.walletBalance ??
                user?.coins ??
                (!Number.isNaN(storedBalance) ? storedBalance : (dbWallet?.balance || 2500));
            return { ...dbWallet, balance: liveBalance } as unknown as T;
        }

        if (pathString === '/wallet/history') {
            return db.getWalletHistory(user?.id || '') as unknown as T;
        }

        if (pathString === '/earnings/stats') {
            return db.getEarningsStats(user?.id || '') as unknown as T;
        }

        if (pathString.match(/\/users\/([^/]+)\/posts/)) {
            const userMatch = pathString.match(/\/users\/([^/]+)\/posts/);
            const userId = userMatch ? userMatch[1] : '';
            // For now, getPosts doesn't filter by user, but we could add it
            const items = await db.getPosts(); 
            return (Array.isArray(items) ? items.filter((p: any) => p.userId === userId) : []) as unknown as T;
        }

        if (pathString.match(/\/users\/([^/?]+)/)) {
            const userMatch = pathString.match(/\/users\/([^/?]+)/);
            const userIdOrUsername = userMatch ? userMatch[1] : '';
            
            // Try to get by ID first
            let user = await db.getUser(userIdOrUsername);
            
            // If not found, try to get by username
            if (!user) {
                user = await db.getUserByUsername(userIdOrUsername);
            }
            
            return user as unknown as T;
        }

        if (pathString.match(/\/posts\/([^/]+)\/comments/)) {
            const match = pathString.match(/\/posts\/([^/]+)\/comments/);
            const postId = match ? match[1] : '';
            return (await db.getComments(postId)) as unknown as T;
        }

        if (pathString.match(/\/posts\/([^/]+)/)) {
            const match = pathString.match(/\/posts\/([^/]+)/);
            const postId = match ? match[1] : '';
            return (await db.getPost(postId)) as unknown as T;
        }

        if (pathString === '/leaderboard') {
            const mode = params.get('mode') || 'users';
            const time = params.get('time') || 'monthly';
            return (await db.getLeaderboard(mode, time)) as unknown as T;
        }

        if (pathString === '/live') {
            const liveStreams = [
                {
                    id: 101,
                    title: 'Ranked Scrims & Pro Strat Breakdown',
                    streamer: 'OrangePeak_Alex',
                    viewers: 4820,
                    thumbnail: liveGamingStudio,
                    avatar: liveGamingStudio,
                    category: 'Gaming',
                    tags: ['Gaming', 'Esports', 'Ranked'],
                    isLive: true,
                    hlsUrl: '',
                    isPaid: false,
                    isAdult: false,
                },
                {
                    id: 102,
                    title: 'Midnight Analog Synth & Vinyl Session',
                    streamer: 'MayaSol_DJ',
                    viewers: 3190,
                    thumbnail: liveDjMusic,
                    avatar: liveDjMusic,
                    category: 'Music',
                    tags: ['Music', 'DJ', 'Analog'],
                    isLive: true,
                    hlsUrl: '',
                    isPaid: false,
                    isAdult: false,
                },
                {
                    id: 103,
                    title: 'Late Night Creator Q&A & Community Hangout',
                    streamer: 'LiamMercer',
                    viewers: 2640,
                    thumbnail: liveJustChatting,
                    avatar: liveJustChatting,
                    category: 'Just Chatting',
                    tags: ['Chat', 'Podcast', 'Community'],
                    isLive: true,
                    hlsUrl: '',
                    isPaid: false,
                    isAdult: false,
                },
                {
                    id: 104,
                    title: 'Live Character Concept Painting & Ink Study',
                    streamer: 'ElenaV_Studio',
                    viewers: 1875,
                    thumbnail: liveCreativeArt,
                    avatar: liveCreativeArt,
                    category: 'Creative',
                    tags: ['Art', 'Illustration', 'Design'],
                    isLive: true,
                    hlsUrl: '',
                    isPaid: false,
                    isAdult: false,
                },
                {
                    id: 105,
                    title: 'Rainy Downtown Night Walk · District 4',
                    streamer: 'StreetLens_Kai',
                    viewers: 5410,
                    thumbnail: liveIrlNightwalk,
                    avatar: liveIrlNightwalk,
                    category: 'IRL',
                    tags: ['IRL', 'Travel', 'Street'],
                    isLive: true,
                    hlsUrl: '',
                    isPaid: true,
                    price: '50.00',
                    isAdult: false,
                },
                {
                    id: 106,
                    title: 'Masters London Main Stage Pre-Show',
                    streamer: 'ArenaBroadcast',
                    viewers: 12400,
                    thumbnail: liveEsportsArena,
                    avatar: liveEsportsArena,
                    category: 'Esports',
                    tags: ['Esports', 'Tournament', 'Stage'],
                    isLive: true,
                    hlsUrl: '',
                    isPaid: false,
                    isAdult: false,
                },
                {
                    id: 107,
                    title: 'Dual-Monitor Coaching: Macro Decisions',
                    streamer: 'TacticianPro',
                    viewers: 1490,
                    thumbnail: liveGamingStudio,
                    avatar: liveGamingStudio,
                    category: 'Education',
                    tags: ['Coaching', 'Gaming', 'Guide'],
                    isLive: true,
                    hlsUrl: '',
                    isPaid: false,
                    isAdult: false,
                },
                {
                    id: 108,
                    title: 'Studio Modular Patching & Beat Making',
                    streamer: 'SynthForge',
                    viewers: 2150,
                    thumbnail: liveDjMusic,
                    avatar: liveDjMusic,
                    category: 'Music',
                    tags: ['Production', 'Synth', 'LiveSet'],
                    isLive: true,
                    hlsUrl: '',
                    isPaid: true,
                    price: '35.00',
                    isAdult: false,
                },
                {
                    id: 109,
                    title: 'Portfolio Reviews & Coffee Chat',
                    streamer: 'StudioNoir',
                    viewers: 980,
                    thumbnail: liveJustChatting,
                    avatar: liveJustChatting,
                    category: 'Just Chatting',
                    tags: ['Reviews', 'Talk', 'Design'],
                    isLive: true,
                    hlsUrl: '',
                    isPaid: false,
                    isAdult: false,
                },
                {
                    id: 110,
                    title: 'Commission Queue: Fantasy Portraits',
                    streamer: 'InkAndAmber',
                    viewers: 1630,
                    thumbnail: liveCreativeArt,
                    avatar: liveCreativeArt,
                    category: 'Creative',
                    tags: ['Commissions', 'DigitalArt'],
                    isLive: true,
                    hlsUrl: '',
                    isPaid: true,
                    price: '75.00',
                    isAdult: false,
                },
                {
                    id: 111,
                    title: 'Midnight Cafe Hopping Broadcast',
                    streamer: 'LumiereWalks',
                    viewers: 3040,
                    thumbnail: liveIrlNightwalk,
                    avatar: liveIrlNightwalk,
                    category: 'IRL',
                    tags: ['NightWalk', 'Vlog', 'City'],
                    isLive: true,
                    hlsUrl: '',
                    isPaid: false,
                    isAdult: false,
                },
                {
                    id: 112,
                    title: 'Championship Finals Opening Ceremony',
                    streamer: 'MastersLeague',
                    viewers: 18900,
                    thumbnail: liveEsportsArena,
                    avatar: liveEsportsArena,
                    category: 'Special Events',
                    tags: ['Finals', 'Championship', 'Live'],
                    isLive: true,
                    hlsUrl: '',
                    isPaid: true,
                    price: '100.00',
                    isAdult: false,
                },
            ];
            return liveStreams as unknown as T;
        }

        return null as unknown as T;
    },

    post: async <T>(endpoint: string, body: any): Promise<T> => {
        if (endpoint === '/posts') {
            return (await db.createPost(body)) as unknown as T;
        }
        if (endpoint === '/wallet/update') {
            const delta = Number(body?.delta ?? body?.amount ?? 0);
            const currentUser = authService.getCurrentUser();
            if (currentUser) {
                const updated = authService.updateWalletBalance(delta);
                localStorage.setItem('lucisin_wallet_balance_v1', String(updated));
                return { balance: updated } as unknown as T;
            }
            const raw = localStorage.getItem('lucisin_wallet_balance_v1');
            const prev = raw !== null && !Number.isNaN(Number(raw)) ? Number(raw) : 2500;
            const next = Math.max(0, prev + delta);
            localStorage.setItem('lucisin_wallet_balance_v1', String(next));
            window.dispatchEvent(new CustomEvent('balance_updated', { detail: { newBalance: next } }));
            return { balance: next } as unknown as T;
        }
        if (endpoint.match(/\/posts\/(\d+)\/comments/)) {
            const match = endpoint.match(/\/posts\/(\d+)\/comments/);
            const postId = match ? match[1] : '';
            return (await db.addComment({ ...body, postId })) as unknown as T;
        }
        return null as unknown as T;
    },

    patch: async <T>(endpoint: string, body: any): Promise<T> => {
        if (endpoint.match(/\/users\/([^/]+)/)) {
            const match = endpoint.match(/\/users\/([^/]+)/);
            const userId = match ? match[1] : '';
            return (await db.updateUser(userId, body)) as unknown as T;
        }
        return null as unknown as T;
    },

    delete: async <T>(endpoint: string): Promise<T> => {
        if (endpoint.match(/\/posts\/([^/]+)/)) {
            const match = endpoint.match(/\/posts\/([^/]+)/);
            const postId = match ? match[1] : '';
            return (await db.deletePost(postId)) as unknown as T;
        }
        return null as unknown as T;
    }
};
