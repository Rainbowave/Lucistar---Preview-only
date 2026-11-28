import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Crown,
  Flame,
  MessageCircle,
  Sparkles,
  Star,
  Trophy,
  Zap,
  ArrowUpRight,
  ShoppingBag,
  Palette,
  Heart,
} from 'lucide-react';
import { getShatterAvatar, resolveSafeAvatarUrl, SHATTER_IMAGES } from '../utils/shatterMedia';
import { useEquippedLuciStyle } from '../services/lucistyleService';
import { RARITY_STYLES } from '../utils/lucistyleData';
import { ChatIconBadge, ShapedAvatar } from './ShapedAvatar';
import { getUserBannerImageUrl } from './UserBannerStrip';
import { useCategoryReviewStats } from '../services/reviewRatingService';

export interface HoverUserProfile {
  id?: string;
  username: string;
  displayName?: string;
  avatar?: string | null;
  bio?: string;
  pronouns?: string;
  isVerified?: boolean;
  isLuciStar?: boolean;
  isLuciStarPremium?: boolean;
  followers?: number;
  following?: number;
  heat?: number;
  level?: number;
  isOnline?: boolean;
  accentColor?: string;
  bannerId?: string;
}

interface UserHoverCardProps {
  user: HoverUserProfile | null;
  anchorRect: DOMRect | null;
  placement?: 'top' | 'bottom';
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
  onViewProfile: (username: string) => void;
  onMessage?: (user: HoverUserProfile) => void;
  onFollowToggle?: (user: HoverUserProfile) => void;
  isFollowing?: boolean;
}

const HOVER_CARD_PATTERNS = [
  {
    pattern: 'radial-gradient(rgba(45,212,191,0.28) 1.2px, transparent 1.2px)',
    patternSize: '11px 11px',
    glowA: 'rgba(20,184,166,0.25)',
    glowB: 'rgba(56,189,248,0.2)',
    topGrad: 'from-teal-400/85 via-sky-400/90 to-emerald-400/85',
    borderColor: 'rgba(45,212,191,0.55)',
  },
  {
    pattern: 'repeating-linear-gradient(45deg, rgba(244,114,182,0.16) 0 4px, transparent 4px 11px)',
    patternSize: '14px 14px',
    glowA: 'rgba(236,72,153,0.25)',
    glowB: 'rgba(139,92,246,0.2)',
    topGrad: 'from-pink-400/85 via-violet-400/90 to-rose-400/85',
    borderColor: 'rgba(244,114,182,0.55)',
  },
  {
    pattern:
      'linear-gradient(90deg, rgba(251, 138, 85,0.16) 1px, transparent 1px), linear-gradient(rgba(251, 138, 85,0.16) 1px, transparent 1px)',
    patternSize: '12px 12px',
    glowA: 'rgba(251, 138, 85,0.26)',
    glowB: 'rgba(251,191,36,0.2)',
    topGrad: 'from-amber-400/85 via-[#fb8a55]/90 to-red-400/85',
    borderColor: 'rgba(251, 138, 85,0.55)',
  },
  {
    pattern: 'repeating-linear-gradient(-45deg, rgba(168,85,247,0.18) 0 3px, transparent 3px 10px)',
    patternSize: '12px 12px',
    glowA: 'rgba(168,85,247,0.25)',
    glowB: 'rgba(56,189,248,0.2)',
    topGrad: 'from-purple-400/85 via-fuchsia-400/90 to-sky-400/85',
    borderColor: 'rgba(192,132,252,0.55)',
  },
];

function getPatternTheme(seed: string) {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return HOVER_CARD_PATTERNS[hash % HOVER_CARD_PATTERNS.length];
}

export const UserHoverCard: React.FC<UserHoverCardProps> = ({
  user,
  anchorRect,
  placement = 'bottom',
  onMouseEnter,
  onMouseLeave,
  onViewProfile,
  onMessage,
  onFollowToggle,
  isFollowing = false,
}) => {
  const [imgError, setImgError] = useState(false);
  const { getSlotItem } = useEquippedLuciStyle();
  const { overallRating, collectionRating, randomCamRating, commissionRating } = useCategoryReviewStats();
  const equippedHoverBanner = getSlotItem('Profile Hover Banner');
  const equippedShape = getSlotItem('Profile Picture Shape');
  const equippedEffect = getSlotItem('Profile Picture Effect');
  const equippedMetric = getSlotItem('Level Metrics');
  const equippedChatIcon = getSlotItem('Chat Icons');
  const hoverRarity = equippedHoverBanner ? RARITY_STYLES[equippedHoverBanner.rarity] : null;

  useEffect(() => {
    setImgError(false);
  }, [user?.username, user?.avatar]);

  if (!user || !anchorRect || typeof document === 'undefined') return null;

  const cardWidth = 284;
  const approxHeight = 472;
  const margin = 12;

  const rawLeft = anchorRect.left + anchorRect.width / 2 - cardWidth / 2;
  const clampedLeft = Math.max(margin, Math.min(rawLeft, window.innerWidth - cardWidth - margin));

  const fitsTop = anchorRect.top - approxHeight - 10 > margin;
  const fitsBottom = anchorRect.bottom + approxHeight + 10 < window.innerHeight - margin;
  const resolvedPlacement =
    placement === 'top'
      ? fitsTop || !fitsBottom
        ? 'top'
        : 'bottom'
      : fitsBottom || !fitsTop
        ? 'bottom'
        : 'top';

  const style: React.CSSProperties =
    resolvedPlacement === 'top'
      ? {
          position: 'fixed',
          left: clampedLeft,
          bottom: Math.max(margin, window.innerHeight - anchorRect.top + 8),
          width: cardWidth,
          zIndex: 9999,
        }
      : {
          position: 'fixed',
          left: clampedLeft,
          top: Math.max(margin, Math.min(anchorRect.bottom + 8, window.innerHeight - approxHeight - margin)),
          width: cardWidth,
          zIndex: 9999,
        };

  const cleanUsername = user.username.replace(/^@/, '');
  const safeAvatar = imgError
    ? getShatterAvatar(cleanUsername || user.id || 'user')
    : resolveSafeAvatarUrl(user.avatar || undefined, cleanUsername || user.id || 'user');

  const rawFollowers = user.followers ?? 1850 + cleanUsername.length * 430;
  const rawFollowing = user.following ?? 320 + ((cleanUsername.length * 41) % 300);
  const rawHeat = user.heat ?? 340 + cleanUsername.length * 65;
  const userLevel = user.level ?? 18 + (cleanUsername.length % 30);
  const levelProgress = Math.max(18, Math.min(100, 45 + ((cleanUsername.length * 13) % 52)));
  const progressOffset = 100 - levelProgress;
  const pronounsText =
    !user.pronouns || user.pronouns.toLowerCase().trim() === 'she / they'
      ? 'they / she'
      : user.pronouns;

  const patternTheme = getPatternTheme(cleanUsername || 'user');
  const hoverBannerUrl = equippedHoverBanner
    ? getUserBannerImageUrl(equippedHoverBanner.id, equippedHoverBanner.bannerId)
    : SHATTER_IMAGES.profileCardPattern;
  const formatCompact = (n: number) =>
    n >= 1000 ? `${(n / 1000).toFixed(1).replace(/\.0$/, '')}K` : String(n);

  return createPortal(
    <aside
      style={{
        ...style,
        borderColor: hoverRarity ? hoverRarity.border : patternTheme.borderColor,
        boxShadow: hoverRarity ? hoverRarity.glow : undefined,
      }}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      onClick={(e) => e.stopPropagation()}
      className="relative flex flex-col rounded-[6px] border bg-[#17191d] shadow-[0_22px_54px_rgba(0,0,0,0.92)] overflow-visible text-white animate-in fade-in duration-150 select-none"
    >
      {/* Equipped Profile Hover Banner Backdrop + Dim Overlay */}
      <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden rounded-[6px]">
        <div
          className="absolute inset-0 opacity-65"
          style={{
            backgroundImage: `url(${hoverBannerUrl})`,
            backgroundSize: equippedHoverBanner ? 'cover' : '220px 220px',
            backgroundPosition: 'center top',
            backgroundRepeat: equippedHoverBanner ? 'no-repeat' : 'repeat',
          }}
        />
        {hoverRarity?.fiberOverlay && (
          <div
            className="absolute inset-0 opacity-85"
            style={{ backgroundImage: hoverRarity.fiberOverlay }}
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-black/70 to-black/60" />
      </div>

      {/* Body matching exact layout of sticky Profile Information Card */}
      <div className="relative z-10 p-3 pt-3.5 space-y-2.5">
        {/* 1. Centered Shaped Portrait with Equipped Effect & Level Metric Loop */}
        <div className="flex justify-center">
          <div
            onClick={() => onViewProfile(cleanUsername)}
            className="relative w-20 h-20 shrink-0 cursor-pointer group/portrait"
          >
            <ShapedAvatar
              src={safeAvatar}
              alt={user.displayName || cleanUsername}
              shape={equippedShape?.shapeKind || 'circle'}
              effect={equippedEffect?.effectKind || null}
              metricPreset={equippedMetric?.metricPreset || 'star-spectrum'}
              progress={levelProgress}
              borderColor={hoverRarity?.color || '#38bdf8'}
              showEffect={Boolean(equippedEffect)}
              showMetricLoop={true}
              fallbackSeed={cleanUsername || user.id || 'user'}
              className="w-full h-full group-hover/portrait:scale-105 transition-transform duration-200"
            />

            {/* Chamfered Prism Gradient Shield-Crest Level Badge */}
            <div className="absolute -bottom-2 left-1.5 z-30 w-8 h-8 flex items-center justify-center select-none">
              <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-xl" aria-hidden="true">
                <defs>
                  <linearGradient id="hover-crest-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#22d3ee" />
                    <stop offset="50%" stopColor="#a855f7" />
                    <stop offset="100%" stopColor="#fb8a55" />
                  </linearGradient>
                </defs>
                <polygon
                  points="24,8 76,8 94,28 84,74 50,95 16,74 6,28"
                  fill="#121316"
                  stroke="url(#hover-crest-gradient)"
                  strokeWidth="5"
                  strokeLinejoin="miter"
                />
                <polygon
                  points="30,17 70,17 83,31 75,68 50,84 25,68 17,31"
                  fill="rgba(168,85,247,0.16)"
                  stroke="rgba(255,255,255,0.22)"
                  strokeWidth="1.5"
                />
                <polygon points="50,2 56,10 50,15 44,10" fill="url(#hover-crest-gradient)" />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center leading-none pt-0.5">
                <span className="text-[5px] font-black uppercase tracking-wider bg-gradient-to-r from-cyan-300 via-purple-300 to-[#fb8a55] bg-clip-text text-transparent">
                  LVL
                </span>
                <span className="text-[9px] font-black tabular-nums bg-gradient-to-r from-white via-cyan-100 to-amber-200 bg-clip-text text-transparent">
                  {userLevel}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* 2. Centered Username Row (Pride Flag + Name + Condensed Rating Badge w/ Hover Breakdown + Pronouns) */}
        <div className="pt-1 flex flex-wrap items-center justify-center gap-x-1.5 gap-y-0.5 leading-tight text-center relative z-30">
          <span
            className="inline-flex flex-col w-3.5 h-2.5 rounded-[1px] overflow-hidden border border-white/20 shrink-0"
            title="Pride"
          >
            <span className="h-1/3 w-full bg-[#ff218c]" />
            <span className="h-1/3 w-full bg-[#ffd800]" />
            <span className="h-1/3 w-full bg-[#21b1ff]" />
          </span>
          <button
            type="button"
            onClick={() => onViewProfile(cleanUsername)}
            className={`text-xs font-black tracking-tight truncate hover:underline cursor-pointer ${
              user.isLuciStarPremium || user.isLuciStar ? 'text-[#fb8a55]' : 'text-white'
            }`}
          >
            {user.displayName || cleanUsername}
          </button>
          {equippedChatIcon?.chatIconKind && (
            <ChatIconBadge kind={equippedChatIcon.chatIconKind} size={9} />
          )}
          <span className="text-[9px] font-bold text-[#fb8a55] whitespace-nowrap">{pronounsText}</span>
          <div className="relative inline-flex items-center group/rating shrink-0">
            <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-[3px] bg-[#21232a]/90 border border-yellow-400/45 text-[9px] font-black text-white tabular-nums cursor-pointer">
              <Star size={8} fill="currentColor" className="text-yellow-400 shrink-0" />
              <span>{overallRating}</span>
            </span>
            <div className="absolute left-1/2 -translate-x-1/2 top-full mt-1.5 w-44 rounded-[6px] border border-white/15 bg-[#17191d]/95 backdrop-blur-xl p-1.5 shadow-2xl z-50 opacity-0 scale-95 pointer-events-none group-hover/rating:opacity-100 group-hover/rating:scale-100 transition-all duration-150 divide-y divide-white/10 text-left">
              {[
                { label: 'Collection', icon: Star, iconColor: 'text-yellow-400', fillIcon: true, rating: collectionRating },
                { label: 'Random Cam', icon: Heart, iconColor: 'text-pink-400', fillIcon: true, rating: randomCamRating },
                { label: 'Commissions', icon: Palette, iconColor: 'text-[#fb8a55]', fillIcon: false, rating: commissionRating },
              ].map((item) => (
                <div key={item.label} className="flex items-center justify-between px-2 py-1">
                  <span className="flex items-center gap-1.5 text-[9px] font-bold text-gray-200">
                    <item.icon
                      size={10}
                      className={item.iconColor}
                      fill={item.fillIcon ? 'currentColor' : 'none'}
                    />
                    <span>{item.label}</span>
                  </span>
                  <span className="flex items-center gap-0.5 text-[9px] font-black text-white tabular-nums">
                    <item.icon
                      size={8}
                      fill={item.fillIcon ? 'currentColor' : 'none'}
                      className={item.iconColor}
                    />
                    {item.rating}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 3. Collectables Strip (6 Icons Centered) */}
        <div className="bg-[#21232a]/85 backdrop-blur-[2px] border border-white/15 rounded-[4px] flex items-center justify-center gap-1.5 px-2 py-1.5">
          {[
            { name: 'Celestial', icon: Sparkles, color: 'text-cyan-400' },
            { name: 'Apex', icon: Crown, color: 'text-yellow-400' },
            { name: 'Luminary', icon: Star, color: 'text-[#fb8a55]' },
            { name: 'Inferno', icon: Flame, color: 'text-orange-500' },
            { name: 'Vanguard', icon: Trophy, color: 'text-purple-400' },
            { name: 'Pulse', icon: Zap, color: 'text-emerald-400' },
          ].map((badge) => (
            <span
              key={badge.name}
              title={badge.name}
              className="w-5 h-5 rounded-[2px] bg-[#121316]/85 border border-white/15 flex items-center justify-center shrink-0"
            >
              <badge.icon size={10} className={badge.color} />
            </span>
          ))}
        </div>

        {/* 4. Description / Bio (No Background Box) */}
        <div className="px-0.5 py-0.5">
          <p className="text-gray-200 text-[10px] leading-relaxed line-clamp-2 break-words">
            {user.bio ||
              'Sharing high-fidelity content within the network across photography, comics, shorts, and live rooms.'}
          </p>
        </div>

        {/* 5. 3-Column Pride | Following | Heat Container */}
        <div className="grid grid-cols-3 divide-x divide-white/10 w-full bg-[#21232a]/85 backdrop-blur-[2px] border border-white/15 rounded-[4px]">
          <div className="flex flex-col items-center justify-center py-1.5 px-1 min-w-0">
            <span className="text-[11px] font-black text-white tabular-nums">{formatCompact(rawFollowers)}</span>
            <span className="text-[7px] font-black uppercase tracking-widest text-gray-400 mt-0.5">Pride</span>
          </div>
          <div className="flex flex-col items-center justify-center py-1.5 px-1 min-w-0">
            <span className="text-[11px] font-black text-white tabular-nums">{formatCompact(rawFollowing)}</span>
            <span className="text-[7px] font-black uppercase tracking-widest text-gray-400 mt-0.5">Following</span>
          </div>
          <div className="flex flex-col items-center justify-center py-1.5 px-1 min-w-0">
            <span className="text-[11px] font-black text-[#fb8a55] tabular-nums flex items-center gap-0.5">
              <Flame size={9} fill="currentColor" /> {formatCompact(rawHeat)}
            </span>
            <span className="text-[7px] font-black uppercase tracking-widest text-gray-400 mt-0.5">Heat</span>
          </div>
        </div>

        {/* 6. Pride Up + Message + Profile Actions */}
        <div className="flex items-center gap-1.5">
          {onFollowToggle && (
            <button
              type="button"
              onClick={() => onFollowToggle(user)}
              className={`flex-1 h-8 px-2.5 rounded-[3px] text-[9px] font-black uppercase tracking-wider transition-colors flex items-center justify-center gap-1 whitespace-nowrap cursor-pointer ${
                isFollowing
                  ? 'bg-[#212531]/90 text-white hover:bg-[#fb8a55] hover:text-[#14161e]'
                  : 'bg-white text-[#14161e] hover:bg-[#fb8a55]'
              }`}
            >
              {isFollowing ? 'Prided Up' : 'Pride Up'}
            </button>
          )}
          <button
            type="button"
            onClick={() => onViewProfile(cleanUsername)}
            className="flex-1 h-8 px-2.5 rounded-[3px] bg-[#212531]/90 hover:bg-[#fb8a55] text-white hover:text-[#14161e] text-[9px] font-black uppercase tracking-wider transition-colors flex items-center justify-center gap-1 whitespace-nowrap cursor-pointer"
          >
            Profile <ArrowUpRight size={10} />
          </button>
          {onMessage && (
            <button
              type="button"
              onClick={() => onMessage(user)}
              title={`Message ${user.displayName || cleanUsername}`}
              className="h-8 px-2.5 rounded-[3px] bg-[#212531]/90 hover:bg-[#fb8a55]/25 text-gray-200 hover:text-[#fb8a55] transition-colors flex items-center justify-center cursor-pointer shrink-0"
            >
              <MessageCircle size={12} />
            </button>
          )}
        </div>
      </div>
    </aside>,
    document.body
  );
};
