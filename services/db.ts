
import { db as firestore, auth } from '../firebase';
import { authService } from './authService';
import { User, SauceQuestion, SauceVoteType, SauceFlavor, SauceCharacterization } from '../types';
import { getShatterAvatar } from '../utils/shatterMedia';
import { 
  collection, 
  doc, 
  getDoc, 
  getDocs, 
  setDoc, 
  updateDoc, 
  query, 
  where, 
  orderBy, 
  limit, 
  addDoc, 
  serverTimestamp,
  onSnapshot,
  Timestamp,
  deleteDoc
} from 'firebase/firestore';

// Helper to handle Firestore errors as per guidelines
const handleFirestoreError = (error: any, operation: string, path: string) => {
  const errInfo = {
    error: error instanceof Error ? error.message : String(error),
    operationType: operation,
    path,
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
    }
  };
  console.error('Firestore Error:', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
};

export const db = {
    // User Methods
    getUsers: async (context?: 'dating' | 'adult'): Promise<User[]> => {
        try {
            const usersRef = collection(firestore, 'users');
            let q = query(usersRef, orderBy('role', 'desc'));
            
            if (context) {
                q = query(usersRef, where('contentPreference', '==', context), orderBy('role', 'desc'));
            }
            
            const snapshot = await getDocs(q);
            return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as User));
        } catch (error) {
            handleFirestoreError(error, 'list', 'users');
            return [];
        }
    },

    getUser: async (id: string): Promise<User | null> => {
        try {
            const userDoc = await getDoc(doc(firestore, 'users', id));
            if (userDoc.exists()) {
                return { id: userDoc.id, ...userDoc.data() } as User;
            }
            return null;
        } catch (error) {
            handleFirestoreError(error, 'get', `users/${id}`);
            return null;
        }
    },

    getUserByUsername: async (username: string): Promise<User | null> => {
        try {
            const usersRef = collection(firestore, 'users');
            const q = query(usersRef, where('username', '==', username), limit(1));
            const snapshot = await getDocs(q);
            if (!snapshot.empty) {
                const doc = snapshot.docs[0];
                return { id: doc.id, ...doc.data() } as User;
            }
            return null;
        } catch (error) {
            handleFirestoreError(error, 'get', `users/username/${username}`);
            return null;
        }
    },

    createUser: async (id: string, userData: any) => {
        try {
            await setDoc(doc(firestore, 'users', id), {
                ...userData,
                joinedAt: serverTimestamp(),
                status: 'active',
                walletBalance: 0,
                role: userData.role || 'user'
            });
        } catch (error) {
            handleFirestoreError(error, 'create', `users/${id}`);
        }
    },

    updateUser: async (id: string, updates: any) => {
        try {
            await updateDoc(doc(firestore, 'users', id), updates);
        } catch (error) {
            handleFirestoreError(error, 'update', `users/${id}`);
        }
    },

    isFollowing: async (followerId: string, followingId: string) => {
        try {
            const q = query(
                collection(firestore, 'follows'),
                where('followerId', '==', followerId),
                where('followingId', '==', followingId)
            );
            const snapshot = await getDocs(q);
            return !snapshot.empty;
        } catch (error) {
            return false;
        }
    },

    followUser: async (followerId: string, followingId: string) => {
        try {
            const q = query(
                collection(firestore, 'follows'),
                where('followerId', '==', followerId),
                where('followingId', '==', followingId)
            );
            const snapshot = await getDocs(q);
            if (!snapshot.empty) {
                // Unfollow
                const followDoc = snapshot.docs[0];
                await deleteDoc(doc(firestore, 'follows', followDoc.id));
                return false;
            } else {
                // Follow
                await addDoc(collection(firestore, 'follows'), {
                    followerId,
                    followingId,
                    timestamp: serverTimestamp()
                });
                return true;
            }
        } catch (error) {
            handleFirestoreError(error, 'write', 'follows');
            return false;
        }
    },

    updateWallet: async (userId: string, amount: number) => {
        try {
            const userRef = doc(firestore, 'users', userId);
            const userDoc = await getDoc(userRef);
            if (userDoc.exists()) {
                const currentBalance = userDoc.data().walletBalance || 0;
                await updateDoc(userRef, { walletBalance: currentBalance + amount });
            }
        } catch (error) {
            handleFirestoreError(error, 'update', `users/${userId}/wallet`);
        }
    },

    // Content Methods
    getPosts: async (type?: string, category?: string) => {
        try {
            const postsRef = collection(firestore, 'posts');
            let q = query(postsRef, orderBy('timestamp', 'desc'), limit(50));
            
            if (type && type !== 'All') {
                q = query(postsRef, where('type', '==', type), orderBy('timestamp', 'desc'), limit(50));
            }
            
            if (category) {
                q = query(postsRef, where('category', '==', category), orderBy('timestamp', 'desc'), limit(50));
            }

            const snapshot = await getDocs(q);
            return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        } catch (error) {
            handleFirestoreError(error, 'list', 'posts');
            return [];
        }
    },

    getPost: async (id: string) => {
        try {
            const postDoc = await getDoc(doc(firestore, 'posts', id));
            if (postDoc.exists()) {
                return { id: postDoc.id, ...postDoc.data() };
            }
            return null;
        } catch (error) {
            handleFirestoreError(error, 'get', `posts/${id}`);
            return null;
        }
    },

    getUserPosts: async (userId: string) => {
        try {
            const q = query(collection(firestore, 'posts'), where('userId', '==', userId), orderBy('timestamp', 'desc'));
            const snapshot = await getDocs(q);
            return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        } catch (error) {
            return [];
        }
    },

    createPost: async (postData: any) => {
        try {
            const docRef = await addDoc(collection(firestore, 'posts'), {
                ...postData,
                timestamp: serverTimestamp(),
                heat: 0,
                comments: 0,
                views: 0
            });
            return docRef.id;
        } catch (error) {
            handleFirestoreError(error, 'create', 'posts');
        }
    },

    updatePost: async (id: string, updates: any) => {
        try {
            await updateDoc(doc(firestore, 'posts', id), updates);
        } catch (error) {
            handleFirestoreError(error, 'update', `posts/${id}`);
        }
    },

    deletePost: async (id: string) => {
        try {
            await deleteDoc(doc(firestore, 'posts', id));
        } catch (error) {
            handleFirestoreError(error, 'delete', `posts/${id}`);
        }
    },

    injectContent: async (content: any, type?: string) => {
        // This was likely used for mock data injection, we can just return it or save it
        return content;
    },

    // Leaderboard
    getLeaderboard: async (mode: string, time: string) => {
        await new Promise(r => setTimeout(r, 220));

        const normalizedTime = time === 'monthly' ? '30d' : (time || '30d');
        const timeMultiplier = normalizedTime === '7d' ? 0.34 : normalizedTime === 'all-time' ? 4.6 : 1;
        const timeVarianceShift = normalizedTime === '7d' ? 3 : normalizedTime === 'all-time' ? 11 : 7;

        const usersRoster = [
            { name: 'Felix', handle: '@felix_v' },
            { name: 'Eleanor', handle: '@eleanor_art' },
            { name: 'Darlene', handle: '@darlene_lux' },
            { name: 'Kyle', handle: '@kyle_studio' },
            { name: 'Jerome', handle: '@jerome_wave' },
            { name: 'Alex Vance', handle: '@alexvance' },
            { name: 'Sarah Noir', handle: '@sarahnoir' },
            { name: 'Maya Lin', handle: '@mayalin_art' },
            { name: 'Kenji Sato', handle: '@kenjiverse' },
            { name: 'Elena Rostova', handle: '@elena_sound' },
            { name: 'Luna Wave', handle: '@lunawave' },
            { name: 'Aubrey', handle: '@aubrey_ray' },
        ];

        const tagsRoster = [
            'cyberpunk', 'photography', 'intimacy', 'lucistyle', 'conceptart', 'arcade',
            'neon', 'comics', 'cosplay', 'portrait', 'scifi', 'synthwave',
        ];

        const intimacyRoster = [
            { name: 'Velvet Midnight Circle', handle: '@velvetcircle' },
            { name: 'Neon Afterhours Club', handle: '@afterhours' },
            { name: 'Crimson Muse Inner Room', handle: '@crimsonmuse' },
            { name: 'Cyber Lounge VIP', handle: '@cyberlounge' },
            { name: 'Starlight Confessions', handle: '@starlightclub' },
            { name: 'Obsidian Bond Sanctuary', handle: '@obsidianbond' },
            { name: 'Noir Sketchbook Guild', handle: '@noirguild' },
            { name: 'Solaris Intimacy Circle', handle: '@solarisvip' },
            { name: 'Amber Pulse Circle', handle: '@amberpulse' },
            { name: 'Silk & Synth Room', handle: '@silksynth' },
        ];

        const personaRoster = [
            { name: 'Kitsune V9 · Wild Hunt', handle: '@kitsune_v9' },
            { name: 'Aether Wyrm · Spire Guard', handle: '@aether_wyrm' },
            { name: 'Chrono Lynx · Neon Drift', handle: '@chrono_lynx' },
            { name: 'Neon Owl · Night Recon', handle: '@neon_owl' },
            { name: 'Volt Crab · Vault Breaker', handle: '@volt_crab' },
            { name: 'Rusty Byte · Relic Miner', handle: '@rusty_byte' },
            { name: 'Aonik 2077 · Cyber Deck', handle: '@aonik_tcg' },
            { name: 'Selin · Prism Tactician', handle: '@selin_deck' },
            { name: 'Solaris · Legend Pilot', handle: '@solaris_pilot' },
            { name: 'Merry · Spark Striker', handle: '@merry_foil' },
        ];

        const arcadeRoster = [
            { name: 'Wild Hunt Dice', handle: 'wild-hunt' },
            { name: 'Bonus Wheel', handle: 'bonus-wheel' },
            { name: 'Mines Grid', handle: 'mines' },
            { name: 'Plinko Drop', handle: 'plinko' },
            { name: 'Ace Hunter', handle: 'ace-hunter' },
            { name: 'Dice Duel', handle: 'dice' },
            { name: 'Hi-Lo Streak', handle: 'hi-lo' },
            { name: 'Cyber Crash', handle: 'cyber-crash' },
        ];

        const sourceList =
            mode === 'tags'
                ? tagsRoster.map((t) => ({ name: `#${t}`, handle: `#${t}` }))
                : mode === 'intimacy'
                    ? intimacyRoster
                    : mode === 'persona'
                        ? personaRoster
                        : mode === 'arcade'
                            ? arcadeRoster
                            : usersRoster;

        const modeSeed = mode.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0);

        const items = sourceList.map((entry, idx) => {
            const wave = ((idx * timeVarianceShift + modeSeed) % 7) * 420;
            const baseScore = Math.max(1200, (sourceList.length - idx) * 1450 + wave);
            const scaledScore = Math.round(baseScore * timeMultiplier);
            const cleanSeed = entry.handle.replace(/^[@#]/, '');
            return {
                id: `${mode}-${normalizedTime}-${idx + 1}`,
                rank: idx + 1,
                name: entry.name,
                handle: entry.handle,
                score: scaledScore,
                highScore: Math.round(scaledScore * 1.15),
                avatar: getShatterAvatar(cleanSeed || `${mode}_${idx}`),
                isVerified: idx < 6 || idx % 3 === 0,
                type: (mode === 'tags'
                    ? 'TAG'
                    : mode === 'intimacy'
                        ? 'CIRCLE'
                        : mode === 'arcade'
                            ? 'GAME'
                            : 'USER') as 'USER' | 'TAG' | 'CIRCLE' | 'GAME',
            };
        });

        const sorted = items
            .sort((a, b) => b.score - a.score)
            .map((item, idx) => ({ ...item, rank: idx + 1 }));

        const currentUser = authService.getCurrentUser();
        if (currentUser && mode === 'users') {
            sorted.push({
                id: currentUser.id,
                rank: sorted.length + 1,
                name: currentUser.displayName || 'You',
                handle: `@${currentUser.username}`,
                score: Math.round(4152 * timeMultiplier),
                highScore: Math.round(4800 * timeMultiplier),
                avatar: getShatterAvatar(currentUser.username || 'me'),
                isVerified: Boolean(currentUser.isVerified),
                type: 'USER',
            });
        }

        return sorted;
    },

    // Comments
    getComments: async (postId: string) => {
        try {
            const q = query(
                collection(firestore, 'comments'), 
                where('postId', '==', postId), 
                orderBy('timestamp', 'asc')
            );
            const snapshot = await getDocs(q);
            return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        } catch (error) {
            handleFirestoreError(error, 'list', 'comments');
            return [];
        }
    },

    addComment: async (commentData: any) => {
        try {
            await addDoc(collection(firestore, 'comments'), {
                ...commentData,
                timestamp: serverTimestamp()
            });
        } catch (error) {
            handleFirestoreError(error, 'create', 'comments');
        }
    },

    // Chat
    getChatRooms: (userId: string, callback: (rooms: any[]) => void) => {
        const q = query(
            collection(firestore, 'chatRooms'),
            where('participants', 'array-contains', userId),
            orderBy('lastMessageAt', 'desc')
        );
        return onSnapshot(q, (snapshot) => {
            callback(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
        }, (error) => handleFirestoreError(error, 'list', 'chatRooms'));
    },

    getOrCreateChatRoom: async (participants: string[]) => {
        try {
            const roomsRef = collection(firestore, 'chatRooms');
            const q = query(roomsRef, where('participants', 'array-contains-any', participants));
            const snapshot = await getDocs(q);
            
            const existingRoom = snapshot.docs.find(doc => {
                const data = doc.data();
                return data.participants.length === participants.length && 
                       participants.every(p => data.participants.includes(p));
            });

            if (existingRoom) {
                return existingRoom.id;
            }

            const newRoom = await addDoc(roomsRef, {
                participants,
                createdAt: serverTimestamp(),
                lastMessage: '',
                lastMessageAt: serverTimestamp()
            });
            return newRoom.id;
        } catch (error) {
            handleFirestoreError(error, 'create', 'chatRooms');
        }
    },

    getMessages: (roomId: string, callback: (messages: any[]) => void) => {
        const q = query(
            collection(firestore, `chatRooms/${roomId}/messages`),
            orderBy('timestamp', 'asc')
        );
        return onSnapshot(q, (snapshot) => {
            callback(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
        }, (error) => handleFirestoreError(error, 'list', `chatRooms/${roomId}/messages`));
    },

    sendMessage: async (roomId: string, messageData: any) => {
        try {
            await addDoc(collection(firestore, `chatRooms/${roomId}/messages`), {
                ...messageData,
                timestamp: serverTimestamp()
            });
            await updateDoc(doc(firestore, 'chatRooms', roomId), {
                lastMessage: messageData.text,
                lastMessageAt: serverTimestamp()
            });
        } catch (error) {
            handleFirestoreError(error, 'create', `chatRooms/${roomId}/messages`);
        }
    },

    // Trends
    getTrends: async (category: string = 'general') => {
        try {
            const q = query(
                collection(firestore, 'trends'),
                where('category', '==', category),
                orderBy('count', 'desc'),
                limit(10)
            );
            const snapshot = await getDocs(q);
            return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        } catch (error) {
            handleFirestoreError(error, 'list', 'trends');
            return [];
        }
    },

    // Admin & Settings
    getRoles: async () => {
        try {
            const snapshot = await getDocs(collection(firestore, 'roles'));
            return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        } catch (error) {
            return [];
        }
    },

    getVerificationRequests: async () => {
        try {
            const snapshot = await getDocs(collection(firestore, 'verificationRequests'));
            return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        } catch (error) {
            return [];
        }
    },

    getLogs: async () => {
        try {
            const q = query(collection(firestore, 'logs'), orderBy('timestamp', 'desc'), limit(100));
            const snapshot = await getDocs(q);
            return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        } catch (error) {
            return [];
        }
    },

    logAction: async (actionData: any) => {
        try {
            await addDoc(collection(firestore, 'logs'), {
                ...actionData,
                timestamp: serverTimestamp()
            });
        } catch (error) {
            console.error('Failed to log action:', error);
        }
    },

    getPendingApprovals: async () => {
        try {
            const snapshot = await getDocs(collection(firestore, 'pendingApprovals'));
            return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        } catch (error) {
            return [];
        }
    },

    addPendingApproval: async (data: any) => {
        try {
            await addDoc(collection(firestore, 'pendingApprovals'), {
                ...data,
                timestamp: serverTimestamp()
            });
        } catch (error) {
            handleFirestoreError(error, 'create', 'pendingApprovals');
        }
    },

    removePendingApproval: async (id: string) => {
        try {
            await deleteDoc(doc(firestore, 'pendingApprovals', id));
        } catch (error) {
            handleFirestoreError(error, 'delete', `pendingApprovals/${id}`);
        }
    },

    addSuggestion: async (suggestion: any) => {
        try {
            await addDoc(collection(firestore, 'suggestions'), {
                ...suggestion,
                timestamp: serverTimestamp()
            });
        } catch (error) {
            handleFirestoreError(error, 'create', 'suggestions');
        }
    },

    getBlogCategories: async () => {
        try {
            const snapshot = await getDocs(collection(firestore, 'blogCategories'));
            return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        } catch (error) {
            return [];
        }
    },

    addBlogCategory: async (category: any) => {
        try {
            await addDoc(collection(firestore, 'blogCategories'), category);
        } catch (error) {
            handleFirestoreError(error, 'create', 'blogCategories');
        }
    },

    removeBlogCategory: async (id: string) => {
        try {
            await deleteDoc(doc(firestore, 'blogCategories', id));
        } catch (error) {
            handleFirestoreError(error, 'delete', `blogCategories/${id}`);
        }
    },

    getArcadeConfig: async () => {
        try {
            const docSnap = await getDoc(doc(firestore, 'settings', 'arcade'));
            return docSnap.exists() ? docSnap.data() : {};
        } catch (error) {
            return {};
        }
    },

    addGameResult: async (result: any) => {
        try {
            await addDoc(collection(firestore, 'gameResults'), {
                ...result,
                timestamp: serverTimestamp()
            });
        } catch (error) {
            console.warn('Game result sync skipped:', error);
        }
    },

    togglePrideTag: async (tag: string) => {
        // Logic for toggling pride tags
    },

    warnUser: async (userId: string, warning: any) => {
        try {
            await addDoc(collection(firestore, `users/${userId}/warnings`), {
                ...warning,
                timestamp: serverTimestamp()
            });
        } catch (error) {
            handleFirestoreError(error, 'create', `users/${userId}/warnings`);
        }
    },

    saveSiteSettings: async (settings: any) => {
        try {
            await setDoc(doc(firestore, 'settings', 'site'), settings, { merge: true });
        } catch (error) {
            handleFirestoreError(error, 'update', 'settings/site');
        }
    },

    savePointsSettings: async (settings: any) => {
        try {
            await setDoc(doc(firestore, 'settings', 'points'), settings, { merge: true });
        } catch (error) {
            handleFirestoreError(error, 'update', 'settings/points');
        }
    },

    saveApiSettings: async (settings: any) => {
        try {
            await setDoc(doc(firestore, 'settings', 'api'), settings, { merge: true });
        } catch (error) {
            handleFirestoreError(error, 'update', 'settings/api');
        }
    },

    saveCommunitySettings: async (settings: any) => {
        try {
            await setDoc(doc(firestore, 'settings', 'community'), settings, { merge: true });
        } catch (error) {
            handleFirestoreError(error, 'update', 'settings/community');
        }
    },

    getStreams: async () => {
        try {
            const snapshot = await getDocs(collection(firestore, 'streams'));
            return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        } catch (error) {
            return [];
        }
    },

    createChallenge: async (challenge: any) => {
        try {
            await addDoc(collection(firestore, 'challenges'), {
                ...challenge,
                createdAt: serverTimestamp()
            });
        } catch (error) {
            handleFirestoreError(error, 'create', 'challenges');
        }
    },

    removeVerificationRequest: async (id: string) => {
        try {
            await deleteDoc(doc(firestore, 'verificationRequests', id));
        } catch (error) {
            handleFirestoreError(error, 'delete', `verificationRequests/${id}`);
        }
    },

    createPromotion: async (promotion: any) => {
        try {
            await addDoc(collection(firestore, 'promotions'), {
                ...promotion,
                createdAt: serverTimestamp()
            });
        } catch (error) {
            handleFirestoreError(error, 'create', 'promotions');
        }
    },

    getSuggestions: async () => {
        try {
            const snapshot = await getDocs(collection(firestore, 'suggestions'));
            return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        } catch (error) {
            return [];
        }
    },

    getReports: async (context?: string) => {
        try {
            const snapshot = await getDocs(collection(firestore, 'reports'));
            return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        } catch (error) {
            return [];
        }
    },

    // Legacy/Mock fallbacks for non-critical features
    getCommunitySettings: () => ({ squooshLink: 'https://squoosh.app/' }),
    getPointsSettings: () => ({}),
    getSiteSettings: () => ({}),
    getApiSettings: () => ({}),
    getNotifications: () => [],
    getWallet: (userId: string) => ({ balance: 0 }),
    getWalletHistory: (userId: string) => [],
    getEarningsStats: (userId: string) => ({ totalEarnings: 0, pendingBalance: 0, availableBalance: 0, chartData: [] }),
    getGameHistory: () => [],
    getPromotions: () => [],
    getChallenges: () => [],
    getPrideTags: () => [],
    getUserLayout: (userId: string, containerId: string) => null,
    saveUserLayout: (userId: string, containerId: string, layout: any) => {},

    // Sauce & Secret Q&A System (Saucy vs Sassy voting)
    characterizeSauceQuestion: (q: Pick<SauceQuestion, 'saucyVotes' | 'sassyVotes' | 'flavor'>): SauceCharacterization => {
        const saucyVotes = Math.max(0, q.saucyVotes || 0);
        const sassyVotes = Math.max(0, q.sassyVotes || 0);
        const totalVotes = saucyVotes + sassyVotes;

        const saucyPercent = totalVotes > 0
            ? Math.round((saucyVotes / totalVotes) * 100)
            : (q.flavor === 'sauce' ? 60 : 40);
        const sassyPercent = 100 - saucyPercent;

        if (totalVotes < 5) {
            return {
                label: 'Fresh Whisper',
                tier: 'fresh_whisper',
                dominant: q.flavor === 'sauce' ? 'saucy' : 'sassy',
                saucyPercent,
                sassyPercent,
                totalVotes
            };
        }

        if (saucyPercent >= 62) {
            return {
                label: totalVotes >= 30 ? 'Certified Saucy' : 'Saucy',
                tier: totalVotes >= 30 ? 'certified_saucy' : 'saucy',
                dominant: 'saucy',
                saucyPercent,
                sassyPercent,
                totalVotes
            };
        }

        if (sassyPercent >= 62) {
            return {
                label: totalVotes >= 30 ? 'Certified Sassy' : 'Sassy',
                tier: totalVotes >= 30 ? 'certified_sassy' : 'sassy',
                dominant: 'sassy',
                saucyPercent,
                sassyPercent,
                totalVotes
            };
        }

        return {
            label: 'Saucy & Sassy',
            tier: 'balanced',
            dominant: 'balanced',
            saucyPercent,
            sassyPercent,
            totalVotes
        };
    },

    getSauceQuestions: async (
        targetUserId: string,
        targetUsername: string,
        isOwnProfile: boolean,
        voterId?: string
    ): Promise<SauceQuestion[]> => {
        const storageKey = `cv_sauce_secret_v2_${targetUserId}`;
        const voteStorageKey = `cv_sauce_votes_v2_${voterId || 'guest'}`;

        const loadLocalVotes = (): Record<string, SauceVoteType> => {
            try {
                const raw = localStorage.getItem(voteStorageKey);
                return raw ? JSON.parse(raw) : {};
            } catch {
                return {};
            }
        };

        const seedQuestionsIfNeeded = (): SauceQuestion[] => {
            try {
                const raw = localStorage.getItem(storageKey);
                if (raw) {
                    const parsed = JSON.parse(raw);
                    if (Array.isArray(parsed) && parsed.length > 0) return parsed;
                }
            } catch {
                // ignore parse errors
            }

            const now = Date.now();
            const seeded: SauceQuestion[] = [
                {
                    id: `sq_seed_${targetUserId}_1`,
                    targetUserId,
                    targetUsername,
                    askerId: 'u_community_1',
                    askerName: 'neon_velvet',
                    askerAvatar: getShatterAvatar(`${targetUserId}_1`),
                    isAnonymous: false,
                    question: 'What is the boldest behind-the-scenes story from your favorite shoot that almost never got released?',
                    answer: 'We filmed an entire rooftop sequence during a sudden midnight storm with zero backup lights — the raw reflections ended up being my favorite drop of the year.',
                    status: 'approved',
                    flavor: 'sauce',
                    saucyVotes: 54,
                    sassyVotes: 14,
                    createdAt: now - 86400000 * 3,
                    approvedAt: now - 86400000 * 2.8,
                },
                {
                    id: `sq_seed_${targetUserId}_2`,
                    targetUserId,
                    targetUsername,
                    askerId: 'u_community_2',
                    askerName: 'Anonymous',
                    isAnonymous: true,
                    question: 'Is there an upcoming persona alter-ego or secret collab you have been hiding from your public feed?',
                    answer: 'Locked in the vault until next month, but the aesthetic shifts completely to chrome noir and voice-only lore.',
                    status: 'approved',
                    flavor: 'secret',
                    saucyVotes: 12,
                    sassyVotes: 49,
                    createdAt: now - 86400000 * 2,
                    approvedAt: now - 86400000 * 1.9,
                },
                {
                    id: `sq_seed_${targetUserId}_3`,
                    targetUserId,
                    targetUsername,
                    askerId: 'u_community_3',
                    askerName: 'prism_k',
                    askerAvatar: getShatterAvatar(`${targetUserId}_3`),
                    isAnonymous: false,
                    question: 'What is your unfiltered rule for keeping your creative circle exclusive without killing the vibe?',
                    answer: 'Always match energy privately first. If someone brings attitude without respecting boundaries, they never get past the outer circle.',
                    status: 'approved',
                    flavor: 'sauce',
                    saucyVotes: 24,
                    sassyVotes: 21,
                    createdAt: now - 86400000 * 1.2,
                    approvedAt: now - 86400000 * 1.1,
                },
                {
                    id: `sq_seed_${targetUserId}_4`,
                    targetUserId,
                    targetUsername,
                    askerId: 'u_community_4',
                    askerName: 'Anonymous',
                    isAnonymous: true,
                    question: 'Have you ever turned down a massive brand deal because it clashed with your real personality?',
                    answer: 'Twice. Both tried to rewrite my bio into corporate copy. Never trading authenticity for quick LSC.',
                    status: 'approved',
                    flavor: 'secret',
                    saucyVotes: 2,
                    sassyVotes: 1,
                    createdAt: now - 3600000 * 8,
                    approvedAt: now - 3600000 * 6,
                },
            ];

            if (isOwnProfile) {
                seeded.push({
                    id: `sq_seed_${targetUserId}_pending_1`,
                    targetUserId,
                    targetUsername,
                    askerId: 'u_community_5',
                    askerName: 'Anonymous',
                    isAnonymous: true,
                    question: 'What is one confession about your late-night creative routine nobody would guess from your profile?',
                    status: 'pending',
                    flavor: 'secret',
                    saucyVotes: 0,
                    sassyVotes: 0,
                    createdAt: now - 3600000 * 2,
                });
            }

            try {
                localStorage.setItem(storageKey, JSON.stringify(seeded));
            } catch {
                // ignore storage quota
            }
            return seeded;
        };

        const localVotes = loadLocalVotes();
        const localQuestions = seedQuestionsIfNeeded();

        if (!auth.currentUser) {
            return localQuestions
                .filter(q => q.status === 'approved' || (isOwnProfile && q.status === 'pending'))
                .map(q => ({
                    ...q,
                    saucyVotes: Number(q.saucyVotes || 0),
                    sassyVotes: Number(q.sassyVotes || 0),
                    userVote: localVotes[q.id] || null,
                }));
        }

        try {
            const approvedQuery = query(
                collection(firestore, 'sauceQuestions'),
                where('targetUserId', '==', targetUserId),
                where('status', '==', 'approved')
            );
            const approvedSnap = await getDocs(approvedQuery);
            let remoteQuestions: SauceQuestion[] = approvedSnap.docs.map(d => ({
                id: d.id,
                ...(d.data() as Omit<SauceQuestion, 'id'>),
            }));

            if (isOwnProfile && auth.currentUser.uid === targetUserId) {
                const pendingQuery = query(
                    collection(firestore, 'sauceQuestions'),
                    where('targetUserId', '==', targetUserId),
                    where('status', '==', 'pending')
                );
                const pendingSnap = await getDocs(pendingQuery);
                const pendingList = pendingSnap.docs.map(d => ({
                    id: d.id,
                    ...(d.data() as Omit<SauceQuestion, 'id'>),
                }));
                remoteQuestions = [...pendingList, ...remoteQuestions];
            }

            const mergedMap = new Map<string, SauceQuestion>();
            localQuestions
                .filter(q => q.status === 'approved' || (isOwnProfile && q.status === 'pending'))
                .forEach(q => mergedMap.set(q.id, q));
            remoteQuestions.forEach(q => mergedMap.set(q.id, q));

            const results = Array.from(mergedMap.values());

            await Promise.all(
                remoteQuestions
                    .filter(q => q.status === 'approved')
                    .map(async (q) => {
                        try {
                            const voteSnap = await getDoc(doc(firestore, 'sauceQuestions', q.id, 'votes', auth.currentUser!.uid));
                            if (voteSnap.exists()) {
                                const data = voteSnap.data();
                                if (data.voteType === 'saucy' || data.voteType === 'sassy') {
                                    localVotes[q.id] = data.voteType;
                                }
                            }
                        } catch {
                            // keep local vote fallback
                        }
                    })
            );

            return results.map(q => ({
                ...q,
                saucyVotes: Number(q.saucyVotes || 0),
                sassyVotes: Number(q.sassyVotes || 0),
                userVote: localVotes[q.id] || null,
            }));
        } catch (error) {
            handleFirestoreError(error, 'list', 'sauceQuestions');
            return localQuestions.map(q => ({
                ...q,
                saucyVotes: Number(q.saucyVotes || 0),
                sassyVotes: Number(q.sassyVotes || 0),
                userVote: localVotes[q.id] || null,
            }));
        }
    },

    askSauceQuestion: async (payload: {
        targetUserId: string;
        targetUsername: string;
        askerId: string;
        askerName: string;
        askerAvatar?: string;
        isAnonymous: boolean;
        question: string;
        flavor: SauceFlavor;
    }): Promise<SauceQuestion> => {
        const cleanQuestion = payload.question.trim().slice(0, 500);
        const now = Date.now();
        const questionId = `sq_${now}_${Math.random().toString(36).slice(2, 8)}`;
        const storageKey = `cv_sauce_secret_v2_${payload.targetUserId}`;

        const docData: Omit<SauceQuestion, 'id'> = {
            targetUserId: payload.targetUserId,
            targetUsername: payload.targetUsername.slice(0, 60),
            askerId: auth.currentUser?.uid || payload.askerId || 'guest',
            askerName: (payload.isAnonymous ? 'Anonymous' : payload.askerName || 'Member').slice(0, 60),
            ...(payload.isAnonymous || !payload.askerAvatar ? {} : { askerAvatar: payload.askerAvatar.slice(0, 500) }),
            isAnonymous: payload.isAnonymous,
            question: cleanQuestion,
            status: 'pending',
            flavor: payload.flavor,
            saucyVotes: 0,
            sassyVotes: 0,
            createdAt: now,
        };

        const fullItem: SauceQuestion = { id: questionId, ...docData };

        try {
            const existingRaw = localStorage.getItem(storageKey);
            const existing: SauceQuestion[] = existingRaw ? JSON.parse(existingRaw) : [];
            localStorage.setItem(storageKey, JSON.stringify([fullItem, ...existing]));
        } catch {
            // ignore storage errors
        }

        if (auth.currentUser) {
            try {
                await setDoc(doc(firestore, 'sauceQuestions', questionId), docData);
            } catch (error) {
                handleFirestoreError(error, 'create', `sauceQuestions/${questionId}`);
            }
        }

        return fullItem;
    },

    approveSauceQuestion: async (
        targetUserId: string,
        questionId: string,
        answer: string,
        flavor: SauceFlavor
    ): Promise<void> => {
        const cleanAnswer = answer.trim().slice(0, 1000);
        const approvedAt = Date.now();
        const storageKey = `cv_sauce_secret_v2_${targetUserId}`;

        try {
            const raw = localStorage.getItem(storageKey);
            if (raw) {
                const items: SauceQuestion[] = JSON.parse(raw);
                const updated = items.map(item =>
                    item.id === questionId
                        ? { ...item, status: 'approved' as const, answer: cleanAnswer, flavor, approvedAt }
                        : item
                );
                localStorage.setItem(storageKey, JSON.stringify(updated));
            }
        } catch {
            // ignore storage errors
        }

        if (auth.currentUser && !questionId.startsWith('sq_seed_')) {
            try {
                await updateDoc(doc(firestore, 'sauceQuestions', questionId), {
                    status: 'approved',
                    answer: cleanAnswer,
                    flavor,
                    approvedAt,
                });
            } catch (error) {
                handleFirestoreError(error, 'update', `sauceQuestions/${questionId}`);
            }
        }
    },

    rejectSauceQuestion: async (targetUserId: string, questionId: string): Promise<void> => {
        const storageKey = `cv_sauce_secret_v2_${targetUserId}`;

        try {
            const raw = localStorage.getItem(storageKey);
            if (raw) {
                const items: SauceQuestion[] = JSON.parse(raw);
                const updated = items.filter(item => item.id !== questionId);
                localStorage.setItem(storageKey, JSON.stringify(updated));
            }
        } catch {
            // ignore storage errors
        }

        if (auth.currentUser && !questionId.startsWith('sq_seed_')) {
            try {
                await deleteDoc(doc(firestore, 'sauceQuestions', questionId));
            } catch (error) {
                handleFirestoreError(error, 'delete', `sauceQuestions/${questionId}`);
            }
        }
    },

    voteSauceQuestion: async (
        targetUserId: string,
        questionId: string,
        voteType: SauceVoteType,
        voterId?: string
    ): Promise<{ saucyVotes: number; sassyVotes: number; userVote: SauceVoteType | null }> => {
        const storageKey = `cv_sauce_secret_v2_${targetUserId}`;
        const effectiveVoter = auth.currentUser?.uid || voterId || 'guest';
        const voteStorageKey = `cv_sauce_votes_v2_${effectiveVoter}`;

        let votesMap: Record<string, SauceVoteType> = {};
        try {
            const rawVotes = localStorage.getItem(voteStorageKey);
            votesMap = rawVotes ? JSON.parse(rawVotes) : {};
        } catch {
            votesMap = {};
        }

        const prevVote = votesMap[questionId] || null;
        const nextVote: SauceVoteType | null = prevVote === voteType ? null : voteType;

        if (nextVote) votesMap[questionId] = nextVote;
        else delete votesMap[questionId];

        try {
            localStorage.setItem(voteStorageKey, JSON.stringify(votesMap));
        } catch {
            // ignore
        }

        let updatedCounts = { saucyVotes: 0, sassyVotes: 0 };

        try {
            const raw = localStorage.getItem(storageKey);
            if (raw) {
                const items: SauceQuestion[] = JSON.parse(raw);
                const updatedItems = items.map(item => {
                    if (item.id !== questionId) return item;
                    let saucy = item.saucyVotes || 0;
                    let sassy = item.sassyVotes || 0;
                    if (prevVote === 'saucy') saucy = Math.max(0, saucy - 1);
                    if (prevVote === 'sassy') sassy = Math.max(0, sassy - 1);
                    if (nextVote === 'saucy') saucy += 1;
                    if (nextVote === 'sassy') sassy += 1;
                    updatedCounts = { saucyVotes: saucy, sassyVotes: sassy };
                    return { ...item, ...updatedCounts };
                });
                localStorage.setItem(storageKey, JSON.stringify(updatedItems));
            }
        } catch {
            // ignore
        }

        if (auth.currentUser && !questionId.startsWith('sq_seed_')) {
            try {
                const qRef = doc(firestore, 'sauceQuestions', questionId);
                const qSnap = await getDoc(qRef);
                if (qSnap.exists()) {
                    const data = qSnap.data();
                    let saucy = Number(data.saucyVotes || 0);
                    let sassy = Number(data.sassyVotes || 0);
                    if (prevVote === 'saucy') saucy = Math.max(0, saucy - 1);
                    if (prevVote === 'sassy') sassy = Math.max(0, sassy - 1);
                    if (nextVote === 'saucy') saucy += 1;
                    if (nextVote === 'sassy') sassy += 1;
                    updatedCounts = { saucyVotes: saucy, sassyVotes: sassy };

                    await updateDoc(qRef, updatedCounts);

                    const voteRef = doc(firestore, 'sauceQuestions', questionId, 'votes', auth.currentUser.uid);
                    if (nextVote) {
                        await setDoc(voteRef, {
                            voterId: auth.currentUser.uid,
                            voteType: nextVote,
                            updatedAt: Date.now()
                        });
                    } else {
                        await deleteDoc(voteRef);
                    }
                }
            } catch (error) {
                handleFirestoreError(error, 'update', `sauceQuestions/${questionId}`);
            }
        }

        return { ...updatedCounts, userVote: nextVote };
    },
};
