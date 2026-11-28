import React, { useState, useRef, useEffect } from 'react';
import { User } from '../types';
import {
  Crown,
  Trophy,
  MessageCircle,
  ChevronDown,
  Palette,
  Star,
  ShoppingBag,
  Camera,
  Flame,
  TrendingUp,
  Pencil,
  Sparkles,
  Zap,
  Heart,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { resolveSafeAvatarUrl, SHATTER_IMAGES } from '../utils/shatterMedia';
import { getUserPersonaCharacter } from '../utils/personaCharacters';
import { useEquippedLuciStyle } from '../services/lucistyleService';
import { useCreatorStreak } from '../services/creatorStreakService';
import { useCategoryReviewStats } from '../services/reviewRatingService';
import { PRIDE_RAINBOW_GRADIENT, RARITY_STYLES } from '../utils/lucistyleData';
import { ChatIconBadge, ShapedAvatar } from './ShapedAvatar';
import { getUserBannerImageUrl, getUserBannerTheme, UserBannerStrip } from './UserBannerStrip';
import { ProfilePartnerCard } from './ProfilePartnerCard';

interface ProfileHeaderProps {
  user: User;
  isOwnProfile: boolean;
  isFollowing: boolean;
  onFollow: () => void;
  onSubscribe: (tier: string) => void;
  onMessage: () => void;
  activeTab: string;
  onTabChange: (tabId: string) => void;
  tabs: { id: string; icon: any; label: string }[];
  children?: React.ReactNode;
}

export const ProfileHeader: React.FC<ProfileHeaderProps> = ({
  user,
  isOwnProfile,
  isFollowing,
  onFollow,
  onSubscribe,
  onMessage,
  activeTab,
  onTabChange,
  tabs,
  children,
}) => {
  const navigate = useNavigate();
  const [showFollowingMenu, setShowFollowingMenu] = useState(false);
  const followingDropdownRef = useRef<HTMLDivElement>(null);

  const userLevel = user.level || 42;
  const levelProgress =
    user.totalPoints !== undefined && user.neededPoints && user.neededPoints > 0 && user.totalPoints > 0
      ? Math.max(4, Math.min(100, Math.round((user.totalPoints / user.neededPoints) * 100)))
      : 82;

  const prevLevelRef = useRef<number>(userLevel);
  const [levelJustReached, setLevelJustReached] = useState(false);

  useEffect(() => {
    if (userLevel > prevLevelRef.current) {
      setLevelJustReached(true);
      const timer = setTimeout(() => setLevelJustReached(false), 3200);
      prevLevelRef.current = userLevel;
      return () => clearTimeout(timer);
    }
    prevLevelRef.current = userLevel;
  }, [userLevel]);

  const showLevelPulse = levelJustReached || levelProgress >= 100;

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        followingDropdownRef.current &&
        !followingDropdownRef.current.contains(event.target as Node)
      ) {
        setShowFollowingMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const getNameClass = () => {
    if (user.isLuciStarPremium || user.isLuciStar) {
      return 'text-[#fb8a55]';
    }
    return 'text-white';
  };

  const pronounsText =
    !user.pronouns || user.pronouns.toLowerCase().trim() === 'she / they'
      ? 'they / she'
      : user.pronouns;

  const persona = getUserPersonaCharacter(user.username || user.id || 'user', user.level || 24);
  const safeAvatar = resolveSafeAvatarUrl(user.avatarUrl, user.username || user.id);
  const rawFollowers = user.followers || 12500;
  const rawHeat = (user as any).heat || 1200;
  const prideCount = `${(rawFollowers / 1000).toFixed(1)}K`;
  const followingCount = '450';
  const heatCount = `${(rawHeat / 1000).toFixed(1)}K`;

  const { getSlotItem } = useEquippedLuciStyle();
  const equippedShapeItem = getSlotItem('Profile Picture Shape');
  const equippedEffectItem = getSlotItem('Profile Picture Effect');
  const equippedMetricItem = getSlotItem('Level Metrics');
  const equippedBannerItem = getSlotItem('Profile Banner');
  const equippedCardBannerItem = getSlotItem('Profile Card Banner');
  const equippedChatIconItem = getSlotItem('Chat Icons');

  const activeShape = equippedShapeItem?.shapeKind || 'circle';
  const activeEffect = equippedEffectItem?.effectKind || null;
  const activeMetric = equippedMetricItem?.metricPreset || 'star-spectrum';
  const cardRarity = equippedCardBannerItem
    ? RARITY_STYLES[equippedCardBannerItem.rarity]
    : null;
  const metricRarity = equippedMetricItem ? RARITY_STYLES[equippedMetricItem.rarity] : null;
  const cardBannerUrl = equippedCardBannerItem
    ? getUserBannerImageUrl(equippedCardBannerItem.id, equippedCardBannerItem.bannerId)
    : SHATTER_IMAGES.profileCardPattern;
  const bannerTheme = getUserBannerTheme(
    equippedBannerItem?.id || user.username || 'user',
    equippedBannerItem?.bannerId
  );
  const { streakState } = useCreatorStreak(
    user.username || user.id || 'creator',
    user.streakDays
  );
  const { collectionRating, randomCamRating, commissionRating, overallRating } =
    useCategoryReviewStats();

  return (
    <div className="w-full min-w-0">
      <div className="flex flex-col md:flex-row items-stretch w-full min-w-0">
        {/* Framed Profile Information Card Container — Styled by Equipped Profile Card Banner */}
        <aside
          className="relative w-[calc(100%-1.5rem)] md:w-[236px] lg:w-[260px] shrink-0 m-3 md:sticky md:top-3 self-start flex flex-col overflow-visible rounded-[8px] border bg-transparent"
          style={{
            borderColor: cardRarity ? cardRarity.border : 'rgba(45,212,191,0.45)',
            boxShadow: cardRarity
              ? cardRarity.glow
              : '0 14px 38px rgba(20,184,166,0.16)',
          }}
        >
          {/* Persistent Profile Card Banner Pattern + Ambient Glow */}
          <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden rounded-[8px]">
            <div
              className="absolute inset-0 opacity-55"
              style={{
                backgroundImage: `url(${cardBannerUrl})`,
                backgroundSize: equippedCardBannerItem ? 'cover' : '240px 240px',
                backgroundPosition: 'center top',
                backgroundRepeat: equippedCardBannerItem ? 'no-repeat' : 'repeat',
              }}
            />
            {cardRarity?.fiberOverlay && (
              <div
                className="absolute inset-0 opacity-85"
                style={{ backgroundImage: cardRarity.fiberOverlay }}
              />
            )}
          </div>

          <div className="relative z-20 p-3.5 pt-4 space-y-3 flex flex-col bg-black/60 backdrop-blur-[2px] rounded-[8px]">
            {/* 1. Centered Shaped Avatar (Circle / Heart / Luckleaf / Hex) with Equipped Effect & Level Metric Loop */}
            <div className="relative z-20 pb-1 flex justify-center">
              <div className="relative w-40 h-40 md:w-[176px] md:h-[176px] shrink-0 group">
                <ShapedAvatar
                  src={safeAvatar}
                  alt={user.displayName || user.username}
                  shape={activeShape}
                  effect={activeEffect}
                  metricPreset={activeMetric}
                  progress={levelProgress}
                  borderColor={metricRarity?.color || '#38bdf8'}
                  showEffect={Boolean(activeEffect)}
                  showMetricLoop={true}
                  fallbackSeed={user.username || user.id}
                  className="w-full h-full"
                />

                {isOwnProfile && (
                  <button
                    type="button"
                    onClick={() => navigate(`/profile/${user.username}/settings`)}
                    className="absolute inset-3 z-[25] rounded-full flex items-center justify-center bg-black/65 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                  >
                    <span className="text-white text-[10px] font-black uppercase tracking-widest">
                      Update Photo
                    </span>
                  </button>
                )}

                {/* Faceted Primitive Shield-Crest Gradient Level Badge + Hover Insights Metrics */}
                <div className="absolute -bottom-2.5 left-4 z-30 group/insights">
                  <div
                    className={`relative w-12 h-12 flex items-center justify-center cursor-pointer select-none ${
                      showLevelPulse ? 'animate-pulse motion-reduce:animate-none' : ''
                    }`}
                    title={`Level ${userLevel} (${levelProgress}% to next level)`}
                  >
                    <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-xl" aria-hidden="true">
                      <defs>
                        <linearGradient id="crest-level-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                          <stop offset="0%" stopColor="#22d3ee" />
                          <stop offset="45%" stopColor="#a855f7" />
                          <stop offset="100%" stopColor="#fb8a55" />
                        </linearGradient>
                        <linearGradient id="crest-level-fill" x1="0%" y1="0%" x2="100%" y2="100%">
                          <stop offset="0%" stopColor="rgba(34,211,238,0.22)" />
                          <stop offset="50%" stopColor="rgba(168,85,247,0.18)" />
                          <stop offset="100%" stopColor="rgba(251, 138, 85,0.24)" />
                        </linearGradient>
                      </defs>
                      <polygon
                        points="24,8 76,8 94,28 84,74 50,95 16,74 6,28"
                        fill="#090a0f"
                        stroke="url(#crest-level-gradient)"
                        strokeWidth="4.5"
                        strokeLinejoin="miter"
                      />
                      <polygon
                        points="30,17 70,17 83,31 75,68 50,84 25,68 17,31"
                        fill="url(#crest-level-fill)"
                        stroke="rgba(255,255,255,0.22)"
                        strokeWidth="1.5"
                      />
                      <polygon points="50,2 56,10 50,15 44,10" fill="url(#crest-level-gradient)" />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center leading-none pt-0.5">
                      <span className="text-[7px] font-black uppercase tracking-widest bg-gradient-to-r from-cyan-300 via-purple-300 to-[#fb8a55] bg-clip-text text-transparent">
                        LVL
                      </span>
                      <span className="text-xs font-black tabular-nums mt-0.5 bg-gradient-to-r from-white via-cyan-100 to-amber-200 bg-clip-text text-transparent">
                        {userLevel}
                      </span>
                    </div>
                  </div>

                  {/* Hover Performance Insights Metrics Popover */}
                  <div className="absolute left-0 top-full mt-2 w-52 bg-[#14151a] border border-cyan-400/40 rounded-[4px] p-3.5 shadow-2xl z-50 opacity-0 group-hover/insights:opacity-100 transition-all pointer-events-none group-hover/insights:pointer-events-auto">
                    <div className="flex items-center justify-between border-b border-white/10 pb-2 mb-2.5">
                      <div className="flex items-center gap-1.5 text-[11px] font-black text-white uppercase tracking-wider">
                        <TrendingUp size={13} className="text-cyan-400" />
                        <span>Insights</span>
                      </div>
                      <span className="text-[9px] font-black tabular-nums bg-gradient-to-r from-cyan-400 via-purple-400 to-[#fb8a55] bg-clip-text text-transparent">
                        {levelProgress}% XP
                      </span>
                    </div>
                    <div className="space-y-1.5 mb-2.5 text-[11px]">
                      <div className="flex items-center justify-between">
                        <span className="text-gray-400">Recent Reach</span>
                        <span className="text-white font-bold tabular-nums">48.2K</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-gray-400">Engagement</span>
                        <span className="font-bold tabular-nums bg-gradient-to-r from-cyan-400 to-[#fb8a55] bg-clip-text text-transparent">14.8%</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-gray-400">LSC Farmed</span>
                        <span className="text-yellow-400 font-bold tabular-nums">1,250 LSC</span>
                      </div>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden mb-2">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-purple-500 to-[#fb8a55]"
                        style={{ width: `${levelProgress}%` }}
                      />
                    </div>
                    <svg viewBox="0 0 200 44" className="w-full h-10 fill-none">
                      <defs>
                        <linearGradient id="insights-line-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                          <stop offset="0%" stopColor="#22d3ee" />
                          <stop offset="50%" stopColor="#a855f7" />
                          <stop offset="100%" stopColor="#fb8a55" />
                        </linearGradient>
                        <linearGradient id="insights-area-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                          <stop offset="0%" stopColor="rgba(34,211,238,0.18)" />
                          <stop offset="50%" stopColor="rgba(168,85,247,0.16)" />
                          <stop offset="100%" stopColor="rgba(251, 138, 85,0.18)" />
                        </linearGradient>
                      </defs>
                      <path
                        d="M0 36 Q 30 22, 60 28 T 120 14 T 180 5 T 200 2"
                        stroke="url(#insights-line-gradient)"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                      />
                      <path
                        d="M0 36 Q 30 22, 60 28 T 120 14 T 180 5 T 200 2 L 200 44 L 0 44 Z"
                        fill="url(#insights-area-gradient)"
                        stroke="none"
                      />
                    </svg>
                  </div>
                </div>
              </div>
            </div>

            {/* 2. Centered Username Row (Pride Flag + Name + Condensed Rating Badge w/ Hover Breakdown + Pronouns) */}
            <div className="relative z-30 pt-1">
              <div className="relative flex items-center justify-center px-6">
                <div className="flex flex-wrap items-center justify-center gap-x-1.5 gap-y-0.5 min-w-0 leading-tight text-center">
                  <span
                    className="inline-flex flex-col w-4 h-3 rounded-[1px] overflow-hidden border border-white/20 shrink-0"
                    title="Pride"
                  >
                    <span className="h-1/3 w-full bg-[#ff218c]" />
                    <span className="h-1/3 w-full bg-[#ffd800]" />
                    <span className="h-1/3 w-full bg-[#21b1ff]" />
                  </span>
                  <span className={`text-sm font-black tracking-tight truncate ${getNameClass()}`}>
                    {user.displayName || user.username}
                  </span>
                  {equippedChatIconItem?.chatIconKind && (
                    <ChatIconBadge kind={equippedChatIconItem.chatIconKind} size={10} />
                  )}
                  <span className="text-[10px] font-bold text-[#fb8a55] whitespace-nowrap">
                    {pronounsText}
                  </span>
                  <div className="relative inline-flex items-center group/rating shrink-0">
                    <button
                      type="button"
                      className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-[3px] bg-black/80 border border-yellow-400/45 text-[10px] font-black text-white tabular-nums hover:border-yellow-400 transition-colors cursor-pointer"
                      aria-label={`User Rating ${overallRating} out of 5`}
                    >
                      <Star size={9} fill="currentColor" className="text-yellow-400 shrink-0" />
                      <span>{overallRating}</span>
                    </button>

                    {/* Hover Breakdown of Collection (Stars), Random Cam (Hearts) & Commissions (Art) Ratings */}
                    <div className="absolute left-1/2 -translate-x-1/2 top-full mt-2 w-48 rounded-[6px] ui-kit-surface border border-white/15 bg-[#0a0c13]/95 backdrop-blur-xl p-2 shadow-2xl z-50 opacity-0 scale-95 pointer-events-none group-hover/rating:opacity-100 group-hover/rating:scale-100 group-hover/rating:pointer-events-auto transition-all duration-150 divide-y divide-white/10 text-left">
                      {[
                        {
                          label: 'Collection',
                          icon: Star,
                          scoreIcon: Star,
                          scoreColor: 'text-yellow-400',
                          fillScore: true,
                          rating: collectionRating,
                          onClick: () => navigate(`/profile/${user.username}/collection`),
                        },
                        {
                          label: 'Random Cam',
                          icon: Heart,
                          scoreIcon: Heart,
                          scoreColor: 'text-pink-400',
                          fillScore: true,
                          rating: randomCamRating,
                          onClick: () => navigate(`/profile/${user.username}/cam`),
                        },
                        {
                          label: 'Commissions',
                          icon: Palette,
                          scoreIcon: Palette,
                          scoreColor: 'text-[#fb8a55]',
                          fillScore: false,
                          rating: commissionRating,
                          onClick: () => navigate(`/profile/${user.username}/commissions`),
                        },
                      ].map((item) => (
                        <button
                          key={item.label}
                          type="button"
                          onClick={item.onClick}
                          className="w-full flex items-center justify-between px-2 py-1.5 hover:bg-white/[0.06] transition-colors cursor-pointer first:rounded-t-[4px] last:rounded-b-[4px]"
                        >
                          <span className="flex items-center gap-1.5 text-[10px] font-bold text-gray-200">
                            <item.icon size={11} className={`${item.scoreColor} shrink-0`} />
                            <span>{item.label}</span>
                          </span>
                          <span className="flex items-center gap-1 text-[10px] font-black text-white tabular-nums">
                            <item.scoreIcon
                              size={9}
                              fill={item.fillScore ? 'currentColor' : 'none'}
                              className={`${item.scoreColor} shrink-0`}
                            />
                            {item.rating}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
                {isOwnProfile && (
                  <button
                    type="button"
                    onClick={() => navigate(`/profile/${user.username}/settings`)}
                    title="Edit Profile"
                    className="absolute right-0 p-1 text-gray-300 hover:text-[#fb8a55] transition-colors shrink-0"
                  >
                    <Pencil size={12} />
                  </button>
                )}
              </div>
            </div>

            {/* 3. Collectables (80% Opacity Container, 6 Icons Centered) before Pride Container */}
            <div className="relative z-10">
              <div className="bg-black/80 backdrop-blur-[2px] border border-white/20 rounded-[4px] flex items-center justify-center gap-1.5 lg:gap-2 px-2 py-2.5">
                {[
                  { name: 'Celestial', icon: Sparkles, color: 'text-cyan-400' },
                  { name: 'Apex', icon: Crown, color: 'text-yellow-400' },
                  { name: 'Luminary', icon: Star, color: 'text-[#fb8a55]' },
                  { name: 'Inferno', icon: Flame, color: 'text-orange-500' },
                  { name: 'Vanguard', icon: Trophy, color: 'text-purple-400' },
                  { name: 'Pulse', icon: Zap, color: 'text-emerald-400' },
                ].map((badge) => (
                  <button
                    type="button"
                    key={badge.name}
                    onClick={() => navigate('/arcade/collectables')}
                    title={badge.name}
                    aria-label={badge.name}
                    className="group w-6 h-6 lg:w-7 lg:h-7 rounded-[2px] bg-[#181b24]/85 hover:bg-[#232836] flex items-center justify-center transition-all cursor-pointer shrink-0"
                  >
                    <badge.icon
                      size={12}
                      className={`${badge.color} group-hover:scale-110 transition-transform shrink-0`}
                    />
                  </button>
                ))}
              </div>
            </div>

            {/* 4. Profile Description (No Extra Inner Background Box) */}
            <div className="relative z-10 px-0.5 py-0.5">
              <p className="text-gray-200 text-[11px] leading-relaxed break-words">
                {user.description ||
                  'Sharing high-fidelity content within the network. Building digital intimacy and creative expression across photography, comics, shorts, and live sessions.'}
              </p>
            </div>

            {/* 5. Pride Container (Moved After Description, 60% Opacity Container) */}
            <div className="relative z-10">
              <div className="grid grid-cols-3 divide-x divide-white/10 w-full bg-[#151820]/60 backdrop-blur-[2px] border border-white/15 rounded-[4px]">
                <button
                  type="button"
                  onClick={() => navigate(`/profile/${user.username}/network/pride`)}
                  className="flex flex-col items-center justify-center py-2 px-1 hover:bg-white/[0.04] transition-colors cursor-pointer min-w-0"
                >
                  <span className="text-xs font-black text-white tabular-nums">{prideCount}</span>
                  <span className="text-[8px] font-black uppercase tracking-widest text-gray-400 mt-0.5">
                    Pride
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => navigate(`/profile/${user.username}/network/following`)}
                  className="flex flex-col items-center justify-center py-2 px-1 hover:bg-white/[0.04] transition-colors cursor-pointer min-w-0"
                >
                  <span className="text-xs font-black text-white tabular-nums">{followingCount}</span>
                  <span className="text-[8px] font-black uppercase tracking-widest text-gray-400 mt-0.5">
                    Following
                  </span>
                </button>
                <div className="flex flex-col items-center justify-center py-2 px-1 min-w-0">
                  <span className="text-xs font-black text-[#fb8a55] tabular-nums flex items-center gap-0.5">
                    <Flame size={10} fill="currentColor" /> {heatCount}
                  </span>
                  <span className="text-[8px] font-black uppercase tracking-widest text-gray-400 mt-0.5">
                    Heat
                  </span>
                </div>
              </div>
            </div>

            {/* 6. Pride Up Button (Last Container of Profile Card, borderless) */}
            <div className="relative z-20" ref={followingDropdownRef}>
              {isOwnProfile ? (
                <button
                  type="button"
                  onClick={() => navigate(`/profile/${user.username}/network/pride`)}
                  className="w-full h-9 px-3 rounded-[3px] bg-[#1b1f29]/85 hover:bg-[#fb8a55] text-white hover:text-[#14161e] text-[10px] font-black uppercase tracking-wider transition-colors whitespace-nowrap cursor-pointer"
                >
                  Pride Up
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={
                      isFollowing ? () => setShowFollowingMenu(!showFollowingMenu) : onFollow
                    }
                    className={`w-full h-9 px-3 rounded-[3px] text-[10px] font-black uppercase tracking-wider transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer ${
                      isFollowing
                        ? 'bg-[#1b1f29]/85 text-white hover:bg-[#fb8a55] hover:text-[#14161e]'
                        : 'bg-white text-[#14161e] hover:bg-[#fb8a55]'
                    }`}
                  >
                    <span>{isFollowing ? 'Prided Up' : 'Pride Up'}</span>
                    {isFollowing && (
                      <ChevronDown
                        size={12}
                        className={`transition-transform duration-200 ${
                          showFollowingMenu ? 'rotate-180' : ''
                        }`}
                      />
                    )}
                  </button>

                  {isFollowing && showFollowingMenu && (
                    <div className="absolute bottom-full left-0 right-0 mb-1.5 bg-[#14151a] border border-white/15 rounded-[4px] shadow-2xl z-50 overflow-hidden divide-y divide-white/10">
                      <button
                        type="button"
                        onClick={() => {
                          onSubscribe('1');
                          setShowFollowingMenu(false);
                        }}
                        className="btn-pride-glow w-full text-left px-3 py-2 text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-2"
                      >
                        <Crown size={12} fill="currentColor" /> Subscribe
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onMessage();
                          setShowFollowingMenu(false);
                        }}
                        className="w-full text-left px-3 py-2 text-[10px] font-black uppercase tracking-widest text-gray-200 hover:bg-white/5 transition-colors flex items-center gap-2"
                      >
                        <MessageCircle size={12} className="text-[#fb8a55]" /> Message
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onFollow();
                          setShowFollowingMenu(false);
                        }}
                        className="w-full text-left px-3 py-2 text-[10px] font-black uppercase tracking-widest text-red-400 hover:bg-red-500/10 transition-colors"
                      >
                        Leave Pride
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>

            {/* 7. Character Persona Card (Clean Image Artwork + Footer with Name, Rarity beside Name, & Gradient Level) */}
            <div className="relative z-10 pt-1">
              <div
                onClick={() => navigate('/arcade')}
                className="ui-kit-surface rounded-[8px] overflow-hidden cursor-pointer group/persona transition-all duration-300 border border-white/15 hover:border-teal-400/60"
                style={{ boxShadow: `0 8px 26px ${persona.accent}22` }}
                title={`View ${persona.name} in Arcade`}
              >
                <div className="relative h-28 w-full overflow-hidden bg-black">
                  <img
                    src={persona.image}
                    alt={`${persona.name} Character Design`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover/persona:scale-105 transition-transform duration-300"
                  />
                </div>

                {/* Persona Info Row: Name + Rarity on Right Side of Name + Gradient Level Badge */}
                <div className="flex items-center justify-between gap-2 px-2.5 py-2 bg-black/55 border-t border-white/10">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="text-[11px] font-black uppercase tracking-tight text-white truncate">
                      {persona.name}
                    </span>
                    <span
                      className="px-1.5 py-0.5 rounded-[3px] border text-[8px] font-black uppercase tracking-wider shrink-0"
                      style={{
                        color: persona.accent,
                        borderColor: `${persona.accent}55`,
                        backgroundColor: `${persona.accent}18`,
                      }}
                    >
                      {persona.rarity}
                    </span>
                  </div>
                  <span className="px-2 py-0.5 rounded-[3px] text-[9px] font-black uppercase tabular-nums text-black shadow-md shrink-0 bg-gradient-to-r from-cyan-400 via-purple-400 to-[#fb8a55]">
                    LVL {persona.level}
                  </span>
                </div>
              </div>
            </div>
            </div>
          </aside>

        {/* Right Main Content Column */}
        <div className="flex-1 min-w-0 w-full flex flex-col">
          {/* Top Profile Banner + Integrated LSC + Description (60% Transparency) + Dual Profile Partner Component */}
          <div className="relative overflow-hidden">
            <UserBannerStrip
              seed={equippedBannerItem?.id || user.username || 'user'}
              bannerId={equippedBannerItem?.bannerId}
              heightClass="h-full !absolute inset-0 opacity-45"
            />
            {/* Thin Accent Line Matched to Background Banner Color */}
            <div
              className="absolute inset-x-0 bottom-0 h-[1.5px] z-20 pointer-events-none"
              style={{
                backgroundColor: bannerTheme.accent,
                boxShadow: `0 0 10px ${bannerTheme.accent}66`,
              }}
            />
            <div
              className="relative z-10 px-4 md:px-5 pt-5 pb-4 bg-[#151820]/60 backdrop-blur-[2px] flex flex-col gap-3.5"
            >
              {/* Description directly over Banner Background (No LSC, No Inner Box Background) */}
              <div className="space-y-2 max-w-3xl">
                {(user.isLuciStarPremium || user.isLuciStar) && (
                  <div className="flex flex-wrap items-center gap-3">
                    {user.isLuciStarPremium && (
                      <span className="text-[11px] font-bold text-yellow-400 flex items-center gap-1 whitespace-nowrap">
                        <Crown size={11} fill="currentColor" /> LuciStar VIP
                      </span>
                    )}
                    {user.isLuciStar && (
                      <span className="text-[11px] font-bold text-gray-300 flex items-center gap-1 whitespace-nowrap">
                        <Star size={11} fill="currentColor" /> LuciStar
                      </span>
                    )}
                  </div>
                )}
                <p className="text-gray-200 text-xs md:text-sm leading-relaxed break-words ml-0 !mt-[5px]">
                  {user.description ||
                    'Sharing high-fidelity content within the network. Building digital intimacy and creative expression across photography, comics, shorts, and live sessions.'}
                </p>
              </div>

              {/* Bottom Row: Collectables + Compact Streak on Left, Inline with Relationship Container on Right */}
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex flex-wrap items-center gap-3 min-w-0 min-h-[44px]">
                  <div className="inline-flex items-center gap-1.5">
                    {[
                      { name: 'Celestial', icon: Sparkles, color: 'text-cyan-400' },
                      { name: 'Apex', icon: Crown, color: 'text-yellow-400' },
                      { name: 'Luminary', icon: Star, color: 'text-[#fb8a55]' },
                      { name: 'Inferno', icon: Flame, color: 'text-orange-500' },
                      { name: 'Vanguard', icon: Trophy, color: 'text-purple-400' },
                      { name: 'Pulse', icon: Zap, color: 'text-emerald-400' },
                    ].map((badge) => (
                      <button
                        type="button"
                        key={badge.name}
                        onClick={() => navigate('/arcade/collectables')}
                        title={badge.name}
                        aria-label={badge.name}
                        className="group w-6 h-6 rounded-[3px] bg-white/5 hover:bg-white/15 flex items-center justify-center transition-all cursor-pointer shrink-0"
                      >
                        <badge.icon
                          size={12}
                          className={`${badge.color} group-hover:scale-110 transition-transform shrink-0`}
                        />
                      </button>
                    ))}
                  </div>

                  {/* Simplified Streak: Icon + Number Only */}
                  <span
                    className="inline-flex items-center gap-1 text-xs font-black tabular-nums whitespace-nowrap shrink-0"
                    style={{ color: streakState.tier.color }}
                    title={`${streakState.currentStreak}-Day Creator Streak`}
                  >
                    <Flame size={14} fill="currentColor" className="shrink-0" />
                    <span>{streakState.currentStreak}</span>
                  </span>
                </div>

                {/* Inline Relationship Container (Folded Profile Pictures + Middle Tag, Unfolds User Profile on Hover) */}
                <div className="shrink-0 ml-auto">
                  <ProfilePartnerCard
                    user={user}
                    primaryShape={activeShape}
                    accentColor={cardRarity?.color || PRIDE_RAINBOW_GRADIENT}
                    isCompact={true}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Animated Foldable Category Tabs + Separated Right-Side Showcase Link */}
          <div className="px-4 md:px-5 py-2 border-b border-white/10 bg-[#151820]/60 backdrop-blur-[2px] flex flex-wrap items-center justify-between gap-2.5">
            <div
              className="inline-flex flex-wrap items-center gap-1 p-1 rounded-[6px] bg-[#101118]/90 border border-white/10"
              role="tablist"
              aria-label="Profile Categories"
            >
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    key={tab.id}
                    onClick={() => onTabChange(tab.id)}
                    title={tab.label}
                    aria-label={tab.label}
                    className={`group/tab relative inline-flex items-center justify-center h-7 px-2 rounded-[4px] overflow-hidden transition-all duration-300 ease-out cursor-pointer shrink-0 ${
                      isActive
                        ? 'bg-[#fb8a55] text-black shadow-sm shadow-[#fb8a55]/30'
                        : 'text-gray-400 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    <Icon size={13} strokeWidth={isActive ? 2.5 : 2} className="shrink-0" />
                    <span
                      className={`inline-block whitespace-nowrap text-[10px] font-black uppercase tracking-wider overflow-hidden transition-all duration-300 ease-out ${
                        isActive
                          ? 'max-w-[140px] opacity-100 ml-1.5'
                          : 'max-w-0 opacity-0 group-hover/tab:max-w-[140px] group-hover/tab:opacity-100 group-hover/tab:ml-1.5'
                      }`}
                    >
                      {tab.label}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Separated Side Link: Showcase (Owned & Equipped User Items) */}
            <div className="flex items-center gap-2.5 shrink-0 pl-2 sm:border-l sm:border-white/15">
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'Showcase'}
                onClick={() => onTabChange('Showcase')}
                className={`inline-flex items-center gap-1.5 h-8 px-3.5 rounded-[6px] text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer shrink-0 ${
                  activeTab === 'Showcase'
                    ? 'text-white shadow-lg'
                    : 'bg-[#1a1e28]/90 text-gray-200 hover:bg-[#242936] hover:text-white'
                }`}
                style={
                  activeTab === 'Showcase'
                    ? {
                        background: PRIDE_RAINBOW_GRADIENT,
                        textShadow: '0 1px 3px rgba(0,0,0,0.75)',
                      }
                    : undefined
                }
              >
                <Sparkles size={12} className={activeTab === 'Showcase' ? 'text-white' : 'text-[#fb8a55]'} />
                <span>Showcase</span>
              </button>
            </div>
          </div>

          {/* 3-Column Content Area (60% Transparency) */}
          <div className="p-4 md:p-5 w-full min-w-0 bg-[#151820]/60 backdrop-blur-[2px] flex-1">{children}</div>
        </div>
      </div>
    </div>
  );
};
