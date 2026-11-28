
import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { User } from '../types';
import {
  Grid,
  Loader2,
  AlertCircle,
  ImageIcon,
  FileText,
  Video,
  BookOpen,
  ShoppingBag,
  Heart,
  Info,
  MapPin,
  Languages,
  CheckCircle,
  Palette,
  Plus,
  Link as LinkIcon,
  Sparkles,
  Radio,
  User as UserIcon,
  Calendar,
  Flame,
  ChevronRight,
  Bot,
  Gamepad2,
  ArrowUpRight,
  Zap,
} from 'lucide-react';
import { api } from '../services/api';
import { db } from '../services/db';
import { ProfileHeader } from '../components/ProfileHeader';
import { PostCard } from '../components/PostCard';
import { SubscriptionModal } from '../components/SubscriptionModal';
import { CommentsModal } from '../components/comments/CommentsModal';
import { SauceSecretSection } from '../components/SauceSecretSection';
import { LuciStyleLiveContainer } from '../components/LuciStyleLiveContainer';
import { getShatterAvatar, getShatterImage, resolveSafeMediaUrl, resolveSafeAvatarUrl } from '../utils/shatterMedia';
import { useEquippedLuciStyle } from '../services/lucistyleService';
import { LUCISTYLE_UTILITIES, PRIDE_RAINBOW_GRADIENT, RARITY_STYLES } from '../utils/lucistyleData';
import {
  ARCADE_GAMES_CATALOG,
  ARCADE_PETS_CATALOG,
  EXCLUSIVE_POWERUPS_CATALOG,
  getArcadePetState,
} from '../services/arcadePetService';
import petFoxImg from '../src/assets/images/pet_cyber_fox_1795358500118.jpg';
import petDragonImg from '../src/assets/images/pet_quantum_dragon_1795358500234.jpg';
import petLynxImg from '../src/assets/images/pet_chrono_lynx_1795358500431.jpg';
import petOwlImg from '../src/assets/images/pet_neon_owl_1795358499737.jpg';
import petCrabImg from '../src/assets/images/pet_volt_crab_1795358500179.jpg';
import petByteImg from '../src/assets/images/pet_rusty_byte_1795358500233.jpg';
import exclusiveSolarImg from '../src/assets/images/exclusive_solar_core_1795363324104.jpg';
import exclusiveChronoImg from '../src/assets/images/exclusive_chrono_shield_1795363325053.jpg';
import exclusiveCompassImg from '../src/assets/images/exclusive_golden_compass_1795363325678.jpg';
import powerupDoubleLuckImg from '../src/assets/images/powerup_double_luck_1795362822508.jpg';
import powerupTurboImg from '../src/assets/images/powerup_turbo_surge_1795362821294.jpg';
import liveDjMusicImg from '../src/assets/images/live_dj_music_1794622804295.jpg';
import liveCreativeImg from '../src/assets/images/live_creative_art_1794622805949.jpg';
import liveEsportsImg from '../src/assets/images/live_esports_arena_1794622805806.jpg';
import shatterComicImg from '../src/assets/images/shatter_comic_art_1794631442332.jpg';
import shatterPortraitImg from '../src/assets/images/shatter_portrait_neon_1794631441239.jpg';
import shatterStudioImg from '../src/assets/images/shatter_studio_mirror_1794631442140.jpg';
import shatterTechImg from '../src/assets/images/shatter_tech_collectible_1794631442040.jpg';

interface ProfileProps {
  currentUser: User | null;
}

export default function Profile({ currentUser }: ProfileProps) {
  const navigate = useNavigate();
  const { username, '*': subpath } = useParams();
  const [activeUser, setActiveUser] = useState<User | null>(null);
  const [posts, setPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [postsLoading, setPostsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState('All');
  const [isFollowing, setIsFollowing] = useState(false);
  const { getSlotItem, equippedMapById, toggleEquip } = useEquippedLuciStyle();
  const equippedProfileBg = getSlotItem('Profile Background');
  const profileBgRarity = equippedProfileBg ? RARITY_STYLES[equippedProfileBg.rarity] : null;

  // Sync filter with subpath
  useEffect(() => {
    if (subpath) {
      const tab = subpath.split('/')[0].toLowerCase();
      if (tab === 'collection') setFilter('Collection');
      else if (tab === 'commissions') setFilter('Commissions');
      else if (tab === 'photos') setFilter('Photos');
      else if (tab === 'videos' || tab === 'shorts') setFilter('VideosShorts');
      else if (tab === 'comics') setFilter('Comics');
      else if (tab === 'knowledge' || tab === 'knowledge-book') setFilter('KnowledgeBook');
      else if (tab === 'live') setFilter('Live');
      else if (tab === 'info') setFilter('Info');
      else if (tab === 'sauce-secret' || tab === 'sauce' || tab === 'secret') setFilter('SauceSecret');
      else if (tab === 'showcase') setFilter('Showcase');
      else setFilter('All');
    } else {
      setFilter('All');
    }
  }, [subpath]);

  // Modals (Tipping removed from profile)
  const [subModalOpen, setSubModalOpen] = useState(false);
  const [commentsModalOpen, setCommentsModalOpen] = useState(false);
  const [selectedPostId, setSelectedPostId] = useState<number | string | null>(null);
  const [expandedInfoKeys, setExpandedInfoKeys] = useState<Record<string, boolean>>({});

  const currentMode = currentUser?.contentPreference || 'dating';
  const isNaughtyMode = currentMode === 'adult';

  useEffect(() => {
    const fetchProfile = async () => {
      setLoading(true);
      setError(null);
      try {
        await new Promise(r => setTimeout(r, 400));

        let user: User | null = null;

        if (username === 'me' || (currentUser && username === currentUser.username)) {
          if (currentUser) {
            user = currentUser;
          } else {
            setError('Please login to view your profile');
            setLoading(false);
            return;
          }
        } else {
          user = await api.get<User>(`/users/${username || ''}`);

          if (!user && username) {
            user = {
              id: `u_${username}`,
              username: username || 'unknown',
              displayName: (username || 'User').charAt(0).toUpperCase() + (username || 'User').slice(1),
              avatarUrl: getShatterAvatar(username),
              isVerified: true,
              followers: 12500,
              role: 'creator',
              isPremium: true,
              coins: 0,
              contentPreference: 'dating',
              pronunciation: 'lu-ci-sin',
              pronouns: 'they / she',
            };
          }
        }

        if (user) {
          if (!user.pronunciation) user.pronunciation = 'lu-ci-sin';
          if (!user.pronouns || user.pronouns.toLowerCase().trim() === 'she / they') {
            user.pronouns = 'they / she';
          }
          setActiveUser(user);
          if (currentUser) {
            const following = await db.isFollowing(currentUser.id, user.id);
            setIsFollowing(following);
          }
        } else {
          setError('User not found');
        }
      } catch (e) {
        setError('Failed to load profile');
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [username, currentUser]);

  useEffect(() => {
    if (activeUser) {
      const fetchPosts = async () => {
        setPostsLoading(true);
        try {
          let userPosts = await api.get<any[]>(`/users/${activeUser.id}/posts`);

          const basePosts = Array.isArray(userPosts) ? userPosts : [];
          const requiredTypes = ['PHOTO', 'VIDEO', 'SHORT', 'LIVE', 'COMIC', 'COLLECTION', 'COMMISSION', 'RESOURCE'];
          const missingFillers: any[] = [];
          requiredTypes.forEach((reqType, typeIdx) => {
            const existingCount = basePosts.filter((p: any) => p.type === reqType).length;
            const needed = Math.max(0, 3 - existingCount);
            for (let k = 0; k < needed; k++) {
              const idx = typeIdx * 3 + k;
              missingFillers.push({
                id: `fill_${activeUser.id}_${reqType}_${k}`,
                type: reqType,
                title: `Shatter Archive #${idx + 1}`,
                content: 'Studio fracture & light refraction series on LuciSin.',
                thumbnailUrl: getShatterImage(idx),
                userId: activeUser.id,
                user: {
                  username: activeUser.username,
                  displayName: activeUser.displayName,
                  avatar: resolveSafeMediaUrl(activeUser.avatarUrl, activeUser.username),
                },
                heat: 120 + idx * 25,
                comments: 5,
                timestamp: Date.now() - idx * 100000,
                isAdult: false,
              });
            }
          });
          userPosts = [...basePosts, ...missingFillers];

          setPosts(userPosts);
        } catch (e) {
          console.error(e);
        } finally {
          setPostsLoading(false);
        }
      };
      fetchPosts();
    }
  }, [activeUser]);

  const handleFollow = async () => {
    if (!activeUser) return;
    const nextState = !isFollowing;
    if (currentUser) {
      if (nextState) {
        await db.followUser(currentUser.id, activeUser.id);
      } else if (typeof (db as any).unfollowUser === 'function') {
        await (db as any).unfollowUser(currentUser.id, activeUser.id);
      }
    }
    setIsFollowing(nextState);
  };

  // Reassigned section names matching platform sections (Videos includes Shorts)
  const availableTabs = [
    { id: 'All', icon: Grid, label: 'All' },
    { id: 'Info', icon: Info, label: 'Info' },
    { id: 'Photos', icon: ImageIcon, label: 'Photos' },
    { id: 'VideosShorts', icon: Video, label: 'Videos & Shorts' },
    { id: 'Live', icon: Radio, label: 'Live' },
    { id: 'Comics', icon: BookOpen, label: 'Comics' },
    { id: 'Collection', icon: ShoppingBag, label: 'Collection' },
    { id: 'Commissions', icon: Palette, label: 'Commissions' },
    { id: 'KnowledgeBook', icon: FileText, label: 'Knowledge Book' },
    { id: 'SauceSecret', icon: Sparkles, label: 'Sauce & Secret' },
  ];

  const filteredDisplayPosts = useMemo(() => {
    let results = posts;

    if (!isNaughtyMode) {
      results = results.filter(p => !p.isAdult);
    }

    if (filter === 'Photos') {
      results = results.filter(p => p.type === 'PHOTO');
    } else if (filter === 'Comics') {
      results = results.filter(p => p.type === 'COMIC');
    } else if (filter === 'VideosShorts') {
      results = results.filter(p => p.type === 'VIDEO' || p.type === 'SHORT');
    } else if (filter === 'Live') {
      results = results.filter(p => p.type === 'LIVE');
    } else if (filter === 'Collection') {
      results = results.filter(p => p.type === 'COLLECTION' || p.type === 'PRODUCT');
    } else if (filter === 'Commissions') {
      results = results.filter(p => p.type === 'COMMISSION');
    } else if (filter === 'KnowledgeBook') {
      results = results.filter(p => p.type === 'RESOURCE');
    }

    return results;
  }, [posts, filter, isNaughtyMode]);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen bg-background">
        <Loader2 className="animate-spin text-brand-500" size={48} />
      </div>
    );
  }

  if (error || !activeUser) {
    return (
      <div className="flex flex-col justify-center items-center h-screen bg-background text-center p-6">
        <AlertCircle className="text-red-500 mb-4" size={48} />
        <h2 className="text-2xl font-bold text-white mb-2">Profile Unavailable</h2>
        <p className="text-gray-500">{error || 'The user you are looking for does not exist.'}</p>
        <div className="flex flex-col sm:flex-row gap-4 mt-6">
          <button
            onClick={() => {
              setLoading(true);
              setError(null);
              window.location.reload();
            }}
            className="bg-brand-600 text-white px-6 py-2 rounded-[5px] font-bold hover:bg-brand-500 transition-all shadow-lg shadow-brand-500/20"
          >
            Reconnect Profile
          </button>
          <button
            onClick={() => navigate('/home')}
            className="bg-card text-gray-400 px-6 py-2 rounded-[5px] font-bold hover:bg-dark-700 transition-all"
          >
            Go Home
          </button>
        </div>
      </div>
    );
  }

  const isOwnProfile = currentUser?.id === activeUser.id;
  const gridClasses = 'grid grid-cols-2 sm:grid-cols-3 gap-3';

  const renderInfoTab = () => {
    if (!activeUser) return null;

    const infoCards = [
      { label: 'Location', value: activeUser.location || 'Unknown Location', icon: MapPin, color: 'text-brand-500' },
      { label: 'URL', value: `lucisin.com/${activeUser.username}`, icon: LinkIcon, color: 'text-brand-second' },
      { label: 'Language', value: activeUser.language || 'English', icon: Languages, color: 'text-green-500' },
      { label: 'Gender', value: activeUser.gender || 'Not Specified', icon: UserIcon, color: 'text-purple-500' },
      { label: 'Orientation', value: activeUser.sexuality || 'Private', icon: Heart, color: 'text-red-500' },
      { label: 'Pronouns', value: activeUser.pronouns || 'they / she', icon: Info, color: 'text-yellow-500' },
      { label: 'Joined', value: new Date(activeUser.joinedAt || Date.now()).toLocaleDateString(), icon: Calendar, color: 'text-gray-400' },
      { label: 'Status', value: 'Online · Creative', icon: CheckCircle, color: 'text-emerald-400' },
    ];

    const gamifiedInfoContainers: Array<{
      key: string;
      titleTop: string;
      titleGold: string;
      subtitle: string;
      footerLabel: string;
      icon: any;
      accent: string;
      glow: string;
      assets: Array<{ src: string; label: string }>;
      items: string[];
      kinks?: string[];
      dislikes?: string[];
    }> = [
      {
        key: 'kinks_dislikes',
        titleTop: 'KINKS &',
        titleGold: 'DISLIKES',
        subtitle: 'Clear creative boundaries, turn-ons, and studio dealbreakers.',
        footerLabel: 'Boundaries',
        icon: Heart,
        accent: '#fb8a55',
        glow: 'rgba(251, 138, 85, 0.28)',
        assets: [],
        items: [],
        kinks: ['Cyber Noir Aesthetics', 'Live Voice RP', 'Mood Lighting', 'Cosplay Prompts', 'Velvet Textures'],
        dislikes: ['Corporate Bureaucracy', 'Delayed Renders', 'Static Interfaces', 'Unsalted Fries'],
      },
      {
        key: 'traits',
        titleTop: 'USER',
        titleGold: 'TRAITS',
        subtitle: 'Core personality & creative tempo across live rooms and drops.',
        footerLabel: '5 Active Traits',
        icon: Sparkles,
        accent: '#fb8a55',
        glow: 'rgba(251, 138, 85, 0.28)',
        assets: [
          { src: petFoxImg, label: 'Kitsune Tempo' },
          { src: shatterPortraitImg, label: 'Neon Portrait' },
          { src: powerupTurboImg, label: 'Turbo Focus' },
        ],
        items: ['High Energy', 'Cyberpunk Enthusiast', 'Tactical Thinker', 'Visual Storyteller', 'Night Owl'],
      },
      {
        key: 'characteristics',
        titleTop: 'SIGNATURE',
        titleGold: 'CHARACTERISTICS',
        subtitle: 'Precision habits driving every arcade & editorial release.',
        footerLabel: 'Verified Habits',
        icon: CheckCircle,
        accent: '#22d3ee',
        glow: 'rgba(34, 211, 238, 0.28)',
        assets: [
          { src: petLynxImg, label: 'Chrono Precision' },
          { src: shatterStudioImg, label: 'Studio Grid' },
          { src: exclusiveCompassImg, label: 'True North' },
        ],
        items: ['Detail Oriented', 'Fast Reflexes', 'Symmetrical Layout Purist', 'Experimental Artist'],
      },
      {
        key: 'mood',
        titleTop: 'MOOD &',
        titleGold: 'VIBE',
        subtitle: 'Atmospheric energy when creating after-hours visual sets.',
        footerLabel: 'Current Aura',
        icon: Flame,
        accent: '#fb8a55',
        glow: 'rgba(251, 138, 85, 0.3)',
        assets: [
          { src: exclusiveSolarImg, label: 'Solar Core' },
          { src: liveDjMusicImg, label: 'Midnight Pulse' },
          { src: petByteImg, label: 'Ambient Byte' },
        ],
        items: ['Neon Pulse', 'Velvet Noir', 'Ambient Drift', 'Arcade Hyperfocus'],
      },
      {
        key: 'movies',
        titleTop: 'FAVORITE',
        titleGold: 'MOVIES',
        subtitle: 'Cinema & anime visual inspirations shaping the palette.',
        footerLabel: 'Cinema Vault',
        icon: BookOpen,
        accent: '#c084fc',
        glow: 'rgba(192, 132, 252, 0.28)',
        assets: [
          { src: shatterComicImg, label: 'Comic Frames' },
          { src: shatterPortraitImg, label: 'Cyber Noir' },
          { src: liveCreativeImg, label: 'Visual Reel' },
        ],
        items: ['Blade Runner 2049', 'Akira', 'Ghost in the Shell', 'Spider-Verse'],
      },
      {
        key: 'games',
        titleTop: 'ARCADE &',
        titleGold: 'GAMES',
        subtitle: 'Top competitive titles & Wild Hunt leaderboards.',
        footerLabel: 'Arena Playlist',
        icon: Grid,
        accent: '#34d399',
        glow: 'rgba(52, 211, 153, 0.28)',
        assets: [
          { src: petDragonImg, label: 'Dragon Spire' },
          { src: liveEsportsImg, label: 'Esports Floor' },
          { src: powerupDoubleLuckImg, label: 'Arena Odds' },
        ],
        items: ['Cyberpunk 2077', 'Wild Hunt Arcade', 'Hades', 'Shatter Roulette', 'Elden Ring'],
      },
      {
        key: 'music',
        titleTop: 'SOUND &',
        titleGold: 'MUSIC',
        subtitle: 'High-BPM synthwave and late-night mixes on rotation.',
        footerLabel: 'Live Audio',
        icon: Radio,
        accent: '#f472b6',
        glow: 'rgba(244, 114, 182, 0.28)',
        assets: [
          { src: liveDjMusicImg, label: 'DJ Booth' },
          { src: petOwlImg, label: 'Night Acoustics' },
          { src: powerupTurboImg, label: 'Bass Surge' },
        ],
        items: ['Synthwave', 'Dark Techno', 'Lo-Fi Chill', 'Cyberpunk Industrial'],
      },
      {
        key: 'hobbies',
        titleTop: 'CREATIVE',
        titleGold: 'HOBBIES',
        subtitle: 'Off-stream crafts, 3D modeling, and graffiti banner design.',
        footerLabel: 'Studio Crafts',
        icon: Palette,
        accent: '#38bdf8',
        glow: 'rgba(56, 189, 248, 0.28)',
        assets: [],
        items: ['3D Modeling', 'Arcade Bot Farming', 'Cosplay Design', 'Splatoon Graffiti'],
      },
      {
        key: 'style',
        titleTop: 'PERSONAL',
        titleGold: 'STYLE',
        subtitle: 'Lookbook fusion blending gothic glam with sharp cyberware.',
        footerLabel: 'Visual Identity',
        icon: ShoppingBag,
        accent: '#fb8a55',
        glow: 'rgba(251, 138, 85, 0.28)',
        assets: [
          { src: powerupDoubleLuckImg, label: 'Glam Aura' },
          { src: shatterStudioImg, label: 'Techwear Mirror' },
          { src: petFoxImg, label: 'Neon Street' },
        ],
        items: ['Dark Gothic Glam', 'Techwear', 'Neon Street', 'Minimalist Glassmorphism'],
      },
    ];

    return (
      <div className="space-y-4">
        {/* Core Identity Telemetry Strip (Inline) */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5">
          {infoCards.map(item => (
            <div key={item.label} className="flex items-center gap-2.5 px-3 py-2.5 rounded-[7px] bg-[#17191d] border border-white/10">
              <div className={`p-1.5 rounded-[5px] bg-[#21232a] border border-white/10 ${item.color} shrink-0`}>
                <item.icon size={14} />
              </div>
              <div className="min-w-0">
                <span className="block text-[8px] font-black text-gray-400 uppercase tracking-widest leading-none">
                  {item.label}
                </span>
                <span className="block text-xs font-bold text-white truncate mt-1">
                  {item.value}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Info Containers: Inline single-line rows unless the container has 3 visual choices */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {gamifiedInfoContainers.map((card) => {
            const Icon = card.icon;
            const isExpanded = Boolean(expandedInfoKeys[card.key]);
            const hasThreeChoices = card.assets.length === 3;

            if (!hasThreeChoices) {
              return (
                <div
                  key={card.key}
                  className="col-span-full relative flex flex-col md:flex-row md:items-center justify-between gap-3 overflow-hidden rounded-[10px] border bg-[#17191d] p-3.5 transition-all"
                  style={{
                    borderColor: `${card.accent}45`,
                  }}
                >
                  {/* Subtle c92af Artwork Backdrop */}
                  <div className="absolute inset-0 pointer-events-none">
                    <img
                      src="/assets/aistudio/c92af79248618f204c1e05f9d6ffd936_10376339.jpg"
                      alt=""
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover opacity-20"
                    />
                    <div
                      className="absolute inset-0"
                      style={{
                        background: 'linear-gradient(90deg, rgba(23,25,29,0.92) 0%, rgba(23,25,29,0.96) 100%)',
                      }}
                    />
                  </div>

                  {/* Left Inline Header */}
                  <div className="relative z-10 flex items-center gap-2.5 shrink-0 min-w-[200px]">
                    <span
                      className="w-8 h-8 rounded-[6px] flex items-center justify-center shrink-0 border"
                      style={{
                        backgroundColor: `${card.accent}1f`,
                        borderColor: `${card.accent}55`,
                        color: card.accent,
                      }}
                    >
                      <Icon size={15} />
                    </span>
                    <div className="min-w-0">
                      <h3 className="text-xs md:text-sm font-black uppercase tracking-tight text-white flex items-center gap-1">
                        <span>{card.titleTop}</span>
                        <span style={{ color: card.accent }}>{card.titleGold}</span>
                      </h3>
                      <p className="text-[10px] text-gray-400 truncate max-w-[240px]">
                        {card.subtitle}
                      </p>
                    </div>
                  </div>

                  {/* Middle/Right Inline Content */}
                  <div className="relative z-10 flex-1 flex flex-wrap items-center gap-2 md:justify-end">
                    {card.key === 'kinks_dislikes' ? (
                      <div className="flex flex-wrap items-center gap-2">
                        <div className="flex flex-wrap items-center gap-1.5 bg-[#21232a] border border-[#fb8a55]/30 rounded-[6px] px-2.5 py-1.5">
                          <span className="text-[9px] font-black uppercase tracking-wider text-[#fb8a55] mr-1">
                            Kinks:
                          </span>
                          {(card.kinks || []).map((k) => (
                            <span
                              key={k}
                              className="px-2 py-0.5 rounded-[4px] bg-[#17191d] border border-white/10 text-[10px] font-bold text-gray-200"
                            >
                              {k}
                            </span>
                          ))}
                        </div>
                        <div className="flex flex-wrap items-center gap-1.5 bg-[#21232a] border border-rose-500/30 rounded-[6px] px-2.5 py-1.5">
                          <span className="text-[9px] font-black uppercase tracking-wider text-rose-400 mr-1">
                            Dislikes:
                          </span>
                          {(card.dislikes || []).map((d) => (
                            <span
                              key={d}
                              className="px-2 py-0.5 rounded-[4px] bg-[#17191d] border border-white/10 text-[10px] font-bold text-gray-300"
                            >
                              {d}
                            </span>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-wrap items-center gap-1.5">
                        {card.items.map((tag) => (
                          <span
                            key={tag}
                            className="px-2.5 py-1 rounded-[5px] bg-[#21232a] border border-white/10 text-[10px] font-bold text-gray-200"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              );
            }

            // 3-Choice Container Card: Shows clean Image first, Title cleanly beneath each image
            return (
              <div
                key={card.key}
                onClick={() =>
                  setExpandedInfoKeys((prev) => ({ ...prev, [card.key]: !prev[card.key] }))
                }
                className="group relative flex flex-col overflow-hidden rounded-[10px] border bg-[#17191d] transition-all duration-300 cursor-pointer"
                style={{
                  borderColor: `${card.accent}45`,
                  boxShadow: `0 10px 26px rgba(0,0,0,0.45)`,
                }}
              >
                {/* c92af Background Artwork + Scrim */}
                <div className="absolute inset-0 pointer-events-none">
                  <img
                    src="/assets/aistudio/c92af79248618f204c1e05f9d6ffd936_10376339.jpg"
                    alt="Info Page Container Background"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover opacity-25 group-hover:scale-105 transition-transform duration-700"
                  />
                  <div
                    className="absolute inset-0"
                    style={{
                      background:
                        'linear-gradient(135deg, rgba(23,25,29,0.9) 0%, rgba(18,19,22,0.96) 100%)',
                    }}
                  />
                </div>

                {/* Card Content Body */}
                <div className="relative z-10 p-3.5 md:p-4 space-y-3">
                  {/* Heading + Subtitle + Badge */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-2.5 min-w-0">
                      <span
                        className="w-8 h-8 rounded-[6px] flex items-center justify-center shrink-0 border"
                        style={{
                          backgroundColor: `${card.accent}1f`,
                          borderColor: `${card.accent}55`,
                          color: card.accent,
                        }}
                      >
                        <Icon size={15} />
                      </span>
                      <div className="min-w-0 space-y-0.5">
                        <h3 className="text-xs md:text-sm font-black uppercase tracking-tight leading-none text-white flex flex-wrap items-center gap-1">
                          <span>{card.titleTop}</span>
                          <span style={{ color: card.accent }}>{card.titleGold}</span>
                        </h3>
                        <p className="text-[11px] text-gray-300 leading-snug line-clamp-1">
                          {card.subtitle}
                        </p>
                      </div>
                    </div>

                    <span
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[4px] bg-[#21232a] border text-[9px] font-black uppercase tracking-wider shrink-0"
                      style={{ color: card.accent, borderColor: `${card.accent}44` }}
                    >
                      {card.footerLabel}
                    </span>
                  </div>

                  {/* 3-Choice Showcase Grid: Clean Image First, Title Beneath */}
                  <div className="grid grid-cols-3 gap-2.5">
                    {card.assets.map((asset) => (
                      <div
                        key={asset.label}
                        className="flex flex-col rounded-[7px] overflow-hidden bg-[#21232a] border transition-colors"
                        style={{ borderColor: `${card.accent}38` }}
                      >
                        <div className="aspect-[16/10] w-full overflow-hidden bg-[#121316]">
                          <img
                            src={asset.src}
                            alt={asset.label}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                        </div>
                        <span className="px-2 py-1.5 text-[10px] font-black uppercase tracking-wider text-white truncate text-center">
                          {asset.label}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Tag Chips Matrix */}
                  <div className="flex flex-wrap gap-1">
                    {(isExpanded ? card.items : card.items.slice(0, 3)).map((tag) => (
                      <span
                        key={tag}
                        className="px-2 py-0.5 rounded-[4px] bg-[#21232a] border border-white/10 text-[10px] font-bold text-gray-200"
                      >
                        {tag}
                      </span>
                    ))}
                    {!isExpanded && card.items.length > 3 && (
                      <span
                        className="px-2 py-0.5 rounded-[4px] text-[10px] font-black"
                        style={{ color: card.accent }}
                      >
                        +{card.items.length - 3}
                      </span>
                    )}
                  </div>
                </div>

                {/* Footer Strip */}
                <div className="relative z-10 flex items-center justify-between gap-2 px-3.5 py-2 bg-[#121316]/75 border-t border-white/10">
                  <span className="text-[10px] font-bold text-gray-300 truncate">
                    {card.items.length} verified attributes
                  </span>
                  <span className="inline-flex items-center gap-0.5 text-[9px] font-bold text-gray-300 group-hover:text-white transition-colors shrink-0">
                    {isExpanded ? 'Less' : 'More'}
                    <ChevronRight
                      size={11}
                      className={`transition-transform duration-200 ${isExpanded ? 'rotate-90' : ''}`}
                    />
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const otherUserBackgroundUrl = '/assets/aistudio/dc459d86c5ad2d7dc6deb884f856af76_3_3f91d46a.jpg';
  const activeProfileBgUrl = isOwnProfile
    ? equippedProfileBg && profileBgRarity
      ? equippedProfileBg.previewImage
      : null
    : otherUserBackgroundUrl;

  return (
    <div
      className="relative w-full min-h-full bg-[#151820]/60 border-x border-white/10 flex flex-col pb-24 overflow-x-clip"
      style={
        activeProfileBgUrl
          ? {
              backgroundImage: `linear-gradient(180deg, rgba(21, 24, 32, 0.58) 0%, rgba(21, 24, 32, 0.72) 100%), url(${activeProfileBgUrl})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center top',
              backgroundRepeat: 'no-repeat',
            }
          : undefined
      }
    >
      <ProfileHeader
        user={activeUser}
        isOwnProfile={isOwnProfile}
        isFollowing={isFollowing}
        onFollow={handleFollow}
        onSubscribe={() => setSubModalOpen(true)}
        onMessage={() => {
          window.dispatchEvent(new CustomEvent('openChat', { detail: { user: activeUser } }));
        }}
        activeTab={filter}
        onTabChange={tabId => {
          setFilter(tabId);
          if (tabId === 'All') navigate(`/profile/${username}`);
          else if (tabId === 'VideosShorts') navigate(`/profile/${username}/videos`);
          else if (tabId === 'KnowledgeBook') navigate(`/profile/${username}/knowledge`);
          else if (tabId === 'SauceSecret') navigate(`/profile/${username}/sauce-secret`);
          else if (tabId === 'Showcase') navigate(`/profile/${username}/showcase`);
          else navigate(`/profile/${username}/${tabId.toLowerCase()}`);
        }}
        tabs={availableTabs}
      >
        <div className="relative min-h-[500px] flex flex-col justify-between bg-transparent">
          {filter === 'Info' ? (
            renderInfoTab()
          ) : filter === 'SauceSecret' ? (
            <SauceSecretSection
              profileUser={activeUser}
              currentUser={currentUser}
              isOwnProfile={isOwnProfile}
            />
          ) : filter === 'Showcase' ? (
            (() => {
              const petState = getArcadePetState();
              const petThumbMap: Record<string, string> = {
                'pet-byte': petByteImg,
                'pet-owl': petOwlImg,
                'pet-crab': petCrabImg,
                'pet-fox': petFoxImg,
                'pet-lynx': petLynxImg,
                'pet-dragon': petDragonImg,
              };
              const ownedStyleItems = LUCISTYLE_UTILITIES.filter((item) => equippedMapById[item.id]);
              const ownedPets = ARCADE_PETS_CATALOG.filter((p) =>
                petState.acquiredPetIds.includes(p.id)
              );
              const unlockedGameEntries = Object.entries(petState.unlockedGames);
              const ownedExclusive = EXCLUSIVE_POWERUPS_CATALOG.filter(
                (e) => (petState.exclusivePowerUps?.[e.id] || 0) > 0
              );

              // Unified Arcade Pet Card Design used across all Showcase items (2-to-3 column responsive grid)
              const renderPetStyleShowcaseCard = (cfg: {
                key: string;
                categoryLabel: string;
                rarityLabel: string;
                isStar?: boolean;
                accent: string;
                borderColor: string;
                thumb: string;
                title: string;
                statusLine: string;
                subtitleLine: string;
                heroValue: string;
                heroUnit: string;
                heroSub: string;
                progressPct: number;
                progressCaption: string;
                statBoxes: [
                  { label: string; value: string; toneClass?: string },
                  { label: string; value: string; toneClass?: string },
                  { label: string; value: string; toneClass?: string }
                ];
                ctaLabel: string;
                onClick: () => void;
              }) => {
                const totalSegs = 14;
                const litSegs = Math.max(1, Math.min(totalSegs, Math.round((cfg.progressPct / 100) * totalSegs)));
                const starStops = ['#ff218c', '#fb8a55', '#ffd800', '#34d399', '#21b1ff', '#a855f7'];
                const inner = (
                  <div
                    onClick={cfg.onClick}
                    className="relative overflow-hidden bg-[#1a1e28] rounded-[11px] p-3.5 flex flex-col justify-between gap-3 h-full cursor-pointer transition-transform hover:-translate-y-0.5"
                    style={
                      !cfg.isStar
                        ? { boxShadow: `0 10px 26px ${cfg.accent}1f, inset 0 0 0 1px ${cfg.borderColor}` }
                        : undefined
                    }
                  >
                    {/* Preview Artwork Inside Card Frame */}
                    <div
                      className="relative w-full h-36 rounded-[8px] overflow-hidden bg-[#14161e] shrink-0 group/art"
                      style={{ boxShadow: `inset 0 0 0 1px ${cfg.accent}33` }}
                    >
                      <img
                        src={cfg.thumb}
                        alt={cfg.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover transition-transform duration-500 group-hover/art:scale-105"
                      />
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1a1e28]/90 via-black/15 to-transparent" />
                      <div className="absolute top-2 left-2 right-2 flex items-center justify-between gap-1.5">
                        <span className="px-2 py-0.5 rounded-[4px] bg-[#14161e]/85 backdrop-blur-sm text-[9px] font-black uppercase tracking-wider text-gray-200 truncate">
                          {cfg.categoryLabel}
                        </span>
                        <span
                          className="px-2 py-0.5 rounded-[4px] text-[8px] font-black uppercase tracking-wider shrink-0 text-white"
                          style={
                            cfg.isStar
                              ? { background: PRIDE_RAINBOW_GRADIENT }
                              : { color: cfg.accent, backgroundColor: '#14161e' }
                          }
                        >
                          {cfg.rarityLabel}
                        </span>
                      </div>
                      <div className="absolute bottom-2 left-2.5 right-2.5 flex items-end justify-between gap-2">
                        <div className="min-w-0">
                          <h4 className="text-sm font-black text-white uppercase tracking-tight truncate drop-shadow">
                            {cfg.title}
                          </h4>
                          <div className="text-[10px] font-bold truncate" style={{ color: cfg.accent }}>
                            ★ {cfg.statusLine}
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                          <div className="text-sm font-black text-white tracking-tight tabular-nums leading-none">
                            {cfg.heroValue}{' '}
                            <span className="text-[10px] font-black" style={{ color: cfg.accent }}>
                              {cfg.heroUnit}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Subtitle */}
                    <p className="text-[11px] text-gray-400 truncate leading-snug">
                      {cfg.subtitleLine}
                    </p>

                    {/* Segmented LED Progress Bar */}
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-1">
                        {Array.from({ length: totalSegs }).map((_, idx) => {
                          const isLit = idx < litSegs;
                          const stopColor = starStops[Math.min(starStops.length - 1, Math.floor((idx / totalSegs) * starStops.length))];
                          return (
                            <span
                              key={idx}
                              className="h-2 flex-1 rounded-[2px]"
                              style={{
                                backgroundColor: !isLit
                                  ? 'rgba(255,255,255,0.08)'
                                  : cfg.isStar
                                    ? stopColor
                                    : cfg.accent,
                              }}
                            />
                          );
                        })}
                      </div>
                      <div className="flex items-center justify-between gap-2 text-[10px]">
                        <span className="px-2 py-0.5 rounded-[4px] bg-[#232836] font-black text-white tabular-nums">
                          {cfg.progressPct}%
                        </span>
                        <span className="font-bold text-gray-400 tabular-nums truncate">
                          {cfg.progressCaption}
                        </span>
                      </div>
                    </div>

                    {/* 3 Recessed Charcoal Stat Boxes */}
                    <div className="grid grid-cols-3 gap-1.5">
                      {cfg.statBoxes.map((box) => (
                        <div
                          key={box.label}
                          className="rounded-[6px] bg-[#232836] px-2 py-1.5"
                        >
                          <span className="block text-[8px] font-bold text-gray-400 truncate">
                            {box.label}
                          </span>
                          <span
                            className={`block text-[11px] font-black tabular-nums mt-0.5 truncate ${
                              box.toneClass || 'text-white'
                            }`}
                          >
                            {box.value}
                          </span>
                        </div>
                      ))}
                    </div>

                    {/* Full-Width Borderless CTA */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        cfg.onClick();
                      }}
                      className="w-full py-2 px-3 rounded-[7px] text-[10px] font-black uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer shadow-md hover:opacity-95 transition-opacity whitespace-nowrap"
                      style={
                        cfg.isStar
                          ? { background: PRIDE_RAINBOW_GRADIENT, color: '#ffffff' }
                          : { background: cfg.accent, color: '#14161e' }
                      }
                    >
                      <span>{cfg.ctaLabel}</span>
                      <ArrowUpRight size={11} />
                    </button>
                  </div>
                );

                if (cfg.isStar) {
                  return (
                    <div
                      key={cfg.key}
                      className="rounded-[13px] p-[2px] shadow-lg"
                      style={{ background: PRIDE_RAINBOW_GRADIENT }}
                    >
                      {inner}
                    </div>
                  );
                }
                return <div key={cfg.key} className="h-full">{inner}</div>;
              };

              return (
                <div className="space-y-6">
                  {/* Showcase Header Summary */}
                  <div className="rounded-[10px] bg-[#1a1e28] border border-white/10 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        <span
                          className="w-6 h-6 rounded-[5px] flex items-center justify-center text-white"
                          style={{ background: PRIDE_RAINBOW_GRADIENT }}
                        >
                          <Sparkles size={12} />
                        </span>
                        <h2 className="text-xs md:text-sm font-black uppercase tracking-tight text-white">
                          {activeUser.displayName || activeUser.username} &middot; Showcase
                        </h2>
                      </div>
                      <p className="text-[11px] text-gray-400">
                        Showcase cards featuring preview artwork of equipped LuciStyle items, Arcade Pets, Arcade Items, and Power-Ups.
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                      <span className="px-2.5 py-1 rounded-[5px] bg-[#232836] text-[9px] font-black uppercase tracking-wider text-white tabular-nums">
                        {ownedStyleItems.length} Styles
                      </span>
                      <span className="px-2.5 py-1 rounded-[5px] bg-[#232836] text-[9px] font-black uppercase tracking-wider text-emerald-300 tabular-nums">
                        {ownedPets.length} Pets
                      </span>
                      <button
                        type="button"
                        onClick={() => navigate('/lucistyle')}
                        className="px-3 py-1 rounded-[5px] bg-[#fb8a55] hover:bg-[#ffa57a] text-[#14161e] text-[9px] font-black uppercase tracking-wider inline-flex items-center gap-1 cursor-pointer transition-colors whitespace-nowrap"
                      >
                        Browse LuciStyle <ArrowUpRight size={10} />
                      </button>
                    </div>
                  </div>

                  {/* 1. Equipped LuciStyle Items (2-to-3 column Pet Container Grid) */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-xs font-black uppercase tracking-widest text-gray-200 flex items-center gap-1.5">
                        <Palette size={13} className="text-[#fb8a55]" />
                        Equipped LuciStyle Items ({ownedStyleItems.length})
                      </h3>
                      <button
                        type="button"
                        onClick={() => navigate('/lucistyle')}
                        className="text-[10px] font-black uppercase tracking-wider text-[#fb8a55] hover:text-white transition-colors cursor-pointer whitespace-nowrap"
                      >
                        Manage &rarr;
                      </button>
                    </div>

                    {ownedStyleItems.length === 0 ? (
                      <div className="rounded-[8px] border border-dashed border-white/15 p-6 text-center bg-[#1a1e28]">
                        <p className="text-[11px] text-gray-400 font-bold uppercase tracking-wider">
                          No LuciStyle items equipped yet.
                        </p>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {ownedStyleItems.map((item) => {
                          const rStyle = RARITY_STYLES[item.rarity];
                          return renderPetStyleShowcaseCard({
                            key: item.id,
                            categoryLabel: item.slotTitle,
                            rarityLabel: item.rarity,
                            isStar: item.rarity === 'Star',
                            accent: rStyle.color,
                            borderColor: rStyle.border,
                            thumb: item.previewImage,
                            title: item.name,
                            statusLine: 'Equipped on Profile',
                            subtitleLine: item.utility || item.themeTag,
                            heroValue: `+${item.cost > 0 ? Math.round(item.cost / 10) : 25}`,
                            heroUnit: 'STYLE PTS',
                            heroSub: 'Active Profile Synergy',
                            progressPct: 100,
                            progressCaption: 'Slot Active',
                            statBoxes: [
                              { label: 'Slot', value: item.slotTitle.split(' ')[0] },
                              { label: 'Rarity', value: item.rarity, toneClass: 'text-[#fb8a55]' },
                              { label: 'Status', value: 'Active', toneClass: 'text-emerald-400' },
                            ],
                            ctaLabel: 'Inspect Item',
                            onClick: () => navigate(`/lucistyle/${item.id}`),
                          });
                        })}
                      </div>
                    )}
                  </div>

                  {/* 2. Owned Arcade Pets (2-to-3 column Pet Container Grid) */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-xs font-black uppercase tracking-widest text-gray-200 flex items-center gap-1.5">
                        <Bot size={13} className="text-emerald-400" />
                        Owned Arcade Pets ({ownedPets.length})
                      </h3>
                      <button
                        type="button"
                        onClick={() => navigate('/arcade')}
                        className="text-[10px] font-black uppercase tracking-wider text-emerald-400 hover:text-white transition-colors cursor-pointer"
                      >
                        Pet Manager &rarr;
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {ownedPets.map((pet) => {
                        const lvl = petState.petLevels?.[pet.id] ?? pet.baseLevel;
                        const hp = Math.round(petState.petHealth?.[pet.id] ?? 100);
                        const food = Math.round(petState.petSatiety?.[pet.id] ?? 80);
                        const assignedId = petState.petAssignments?.[pet.id];
                        const assignedGame = ARCADE_GAMES_CATALOG.find((g) => g.id === assignedId);
                        const rarityMap: Record<string, { label: string; accent: string; border: string }> = {
                          Common: { label: 'Blue', accent: '#38bdf8', border: 'rgba(56,189,248,0.55)' },
                          Rare: { label: 'Pink', accent: '#f472b6', border: 'rgba(244,114,182,0.58)' },
                          Epic: { label: 'Purple', accent: '#c084fc', border: 'rgba(192,132,252,0.6)' },
                          Legendary: { label: 'Gold', accent: '#fb8a55', border: 'rgba(251, 138, 85,0.7)' },
                          Star: { label: 'Star', accent: '#ffd60a', border: 'rgba(255,214,10,0.7)' },
                        };
                        const rMeta = rarityMap[pet.rarity] || rarityMap.Common;

                        return renderPetStyleShowcaseCard({
                          key: pet.id,
                          categoryLabel: pet.variety,
                          rarityLabel: rMeta.label,
                          isStar: pet.rarity === 'Star',
                          accent: rMeta.accent,
                          borderColor: rMeta.border,
                          thumb: petThumbMap[pet.id] || petFoxImg,
                          title: pet.name,
                          statusLine: assignedGame ? `Active · ${assignedGame.title}` : `Synergy Ready · +${pet.synergyBonusPct}%`,
                          subtitleLine: `Best Games: ${pet.preferredGameIds.join(', ')}`,
                          heroValue: `+${pet.onlineIncomePerMin}`,
                          heroUnit: 'LSC/MIN',
                          heroSub: 'Passive Pet Farm Rate',
                          progressPct: Math.min(100, Math.max(15, hp)),
                          progressCaption: `${pet.durationLabel} shift`,
                          statBoxes: [
                            { label: 'Level', value: `LVL ${lvl}` },
                            { label: 'Health', value: `${hp}%`, toneClass: 'text-emerald-400' },
                            { label: 'Food', value: `${food}%`, toneClass: 'text-[#fb8a55]' },
                          ],
                          ctaLabel: 'Open in Arcade',
                          onClick: () => navigate('/arcade'),
                        });
                      })}
                    </div>
                  </div>

                  {/* 3. Arcade Items & Exclusive Power-Ups (Unified 2-to-3 column Pet Container Grid) */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-xs font-black uppercase tracking-widest text-gray-200 flex items-center gap-1.5">
                        <Zap size={13} className="text-[#fb8a55]" />
                        Arcade Items & Power-Ups ({unlockedGameEntries.length + ownedExclusive.length})
                      </h3>
                      <button
                        type="button"
                        onClick={() => navigate('/arcade')}
                        className="text-[10px] font-black uppercase tracking-wider text-[#fb8a55] hover:text-white transition-colors cursor-pointer"
                      >
                        Play Arcade &rarr;
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {unlockedGameEntries.map(([gId, src]) => {
                        const game = ARCADE_GAMES_CATALOG.find((g) => g.id === gId);
                        return renderPetStyleShowcaseCard({
                          key: `pass_${gId}`,
                          categoryLabel: 'Arcade Item',
                          rarityLabel: src === 'dropped' ? 'Drop' : 'Unlocked',
                          isStar: src === 'dropped',
                          accent: src === 'dropped' ? '#c084fc' : '#22d3ee',
                          borderColor: src === 'dropped' ? 'rgba(192,132,252,0.55)' : 'rgba(34,211,238,0.55)',
                          thumb: liveEsportsImg,
                          title: game?.title || gId,
                          statusLine: src === 'dropped' ? 'Lucky Drop Unlock' : 'Full Access Unlocked',
                          subtitleLine: game?.desc || 'Competitive LuciSin Arcade Arena',
                          heroValue: 'READY',
                          heroUnit: 'ARENA',
                          heroSub: 'Unlimited Ranked Runs',
                          progressPct: 100,
                          progressCaption: 'Arcade Item Active',
                          statBoxes: [
                            { label: 'Tier', value: src === 'dropped' ? 'Rare' : 'Standard' },
                            { label: 'Access', value: '100%', toneClass: 'text-emerald-400' },
                            { label: 'Yield', value: '+Boost', toneClass: 'text-[#fb8a55]' },
                          ],
                          ctaLabel: 'Launch Game',
                          onClick: () => navigate(`/arcade/${gId}`),
                        });
                      })}

                      {ownedExclusive.map((exp) => {
                        const count = petState.exclusivePowerUps?.[exp.id] || 0;
                        const expImg =
                          exp.id === 'exp-solar-core'
                            ? exclusiveSolarImg
                            : exp.id === 'exp-chrono-shield'
                              ? exclusiveChronoImg
                              : exclusiveCompassImg;
                        return renderPetStyleShowcaseCard({
                          key: exp.id,
                          categoryLabel: 'Exclusive Power-Up',
                          rarityLabel: 'Booster',
                          accent: '#fb8a55',
                          borderColor: 'rgba(251, 138, 85,0.65)',
                          thumb: expImg,
                          title: exp.name,
                          statusLine: `Stock Ready · x${count}`,
                          subtitleLine: exp.badgeText,
                          heroValue: `x${count}`,
                          heroUnit: 'CHARGES',
                          heroSub: 'Daily Pet Routine Reward',
                          progressPct: Math.min(100, count * 25),
                          progressCaption: 'Activatable in Arcade',
                          statBoxes: [
                            { label: 'Stock', value: `x${count}` },
                            { label: 'Effect', value: exp.badgeText, toneClass: 'text-[#fb8a55]' },
                            { label: 'Mode', value: 'Instant', toneClass: 'text-emerald-400' },
                          ],
                          ctaLabel: 'Activate in Arcade',
                          onClick: () => navigate('/arcade'),
                        });
                      })}
                    </div>
                  </div>
                </div>
              );
            })()
          ) : (
            <>
              {postsLoading ? (
                <div className="flex justify-center py-20">
                  <Loader2 className="animate-spin text-[#fb8a55]" />
                </div>
              ) : filteredDisplayPosts.length === 0 ? (
                <div className="text-center py-20 border-2 border-dashed border-white/5 rounded-[5px] relative group/empty">
                  <div className="w-16 h-16 bg-[#232836] rounded-full flex items-center justify-center mx-auto mb-4 text-gray-500">
                    <Grid size={32} />
                  </div>
                  <h3 className="text-xl font-bold text-white mb-2">No Content Yet</h3>
                  <p className="text-gray-500 text-xs font-bold uppercase tracking-widest">This Creator hasn't posted in this section.</p>
                  {isOwnProfile && (
                    <button
                      onClick={() => navigate('/content-studio')}
                      className="mt-6 bg-white text-[#14161e] px-6 py-2 rounded-[5px] font-bold text-xs uppercase tracking-widest hover:bg-[#fb8a55] hover:text-[#14161e] transition-all whitespace-nowrap"
                    >
                      Create Post
                    </button>
                  )}
                </div>
              ) : (
                <div className={`${gridClasses} relative group/grid`}>
                  {isOwnProfile && (
                    <div
                      className="aspect-square bg-[#1a1e28] border border-white/10 rounded-[5px] flex flex-col items-center justify-center text-gray-300 hover:border-[#fb8a55] hover:text-[#fb8a55] cursor-pointer transition-all"
                      onClick={() => navigate('/manage-content')}
                    >
                      <Plus size={26} />
                      <span className="text-[10px] font-black uppercase tracking-widest mt-2">Create Post</span>
                    </div>
                  )}
                  {filteredDisplayPosts.map((post: any) => (
                    <div key={post.id} className="aspect-square [&>div]:!mb-0 [&>div]:h-full [&>div>div]:h-full">
                      <PostCard
                        id={post.id}
                        type={post.type}
                        category={post.category}
                        date={new Date(post.timestamp).toLocaleDateString()}
                        content={post.title || post.content}
                        imageUrl={post.thumbnailUrl || post.url}
                        isPaid={post.price && parseFloat(post.price) > 0}
                        price={post.price}
                        ownerId={post.userId}
                        privacy={post.privacy}
                        isPromoted={post.isPromoted}
                        compact={true}
                        hideTags={true}
                        hideMoodBadge={true}
                        isAdult={post.isAdult}
                        hideUser={true}
                        hideTip={true}
                        isStudioMode={isOwnProfile}
                        onMonetize={id => console.log('Monetize', id)}
                        onAnalytics={id => navigate(`/content-performance/${id}`)}
                        onPromote={id => console.log('Promote', id)}
                        onTip={() => {}}
                        onCommentClick={id => {
                          setSelectedPostId(id);
                          setCommentsModalOpen(true);
                        }}
                        imageHeight="aspect-square"
                      />
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </ProfileHeader>

      <SubscriptionModal
        isOpen={subModalOpen}
        onClose={() => setSubModalOpen(false)}
        creatorName={activeUser.displayName}
        avatarUrl={resolveSafeAvatarUrl(activeUser.avatarUrl, activeUser.username)}
      />

      <CommentsModal
        isOpen={commentsModalOpen}
        onClose={() => setCommentsModalOpen(false)}
        postId={selectedPostId || 0}
      />
    </div>
  );
}
