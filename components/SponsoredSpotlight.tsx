import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, ShieldCheck, UserPlus, Check, ArrowUpRight, Layers, Gamepad2, Heart } from 'lucide-react';
import { SHATTER_IMAGES, getShatterAvatar } from '../utils/shatterMedia';
import {
  LUCISTYLE_UTILITIES,
  PRIDE_RAINBOW_GRADIENT,
  RARITY_STYLES,
  StyleRarity,
  AvatarShapeKind,
  AvatarEffectKind,
  LevelMetricPreset,
  ChatIconKind,
} from '../utils/lucistyleData';
import { ChatIconBadge, ShapedAvatar } from './ShapedAvatar';

export interface CreatorEquipmentLoadout {
  rarity: StyleRarity;
  level: number;
  backgroundId: string;
  backgroundImage: string;
  shape: AvatarShapeKind;
  effect: AvatarEffectKind;
  metricPreset: LevelMetricPreset;
  chatIcon: ChatIconKind;
  gearItemIds: [string, string, string]; // [background/shape, pet, arcade item]
}

export interface SponsoredCreator {
  id: string;
  name: string;
  username: string;
  avatar: string;
  category: string;
  followers: number;
  badge?: string;
  bio: string;
  loadout?: CreatorEquipmentLoadout;
}

export interface SponsoredPost {
  id: string;
  title: string;
  creator: string;
  creatorUsername: string;
  creatorAvatar: string;
  thumbnail: string;
  heat: number;
  category: string;
  summary: string;
  tags: string[];
}

export const MOCK_SPONSORED_CREATORS: SponsoredCreator[] = [
  {
    id: 'sp_1',
    name: 'Maya Lin',
    username: 'mayalin_art',
    avatar: getShatterAvatar('sp1'),
    category: 'Digital Illustration',
    followers: 28400,
    bio: 'Creating cyberpunk concept art and immersive 3D realms.',
    loadout: {
      rarity: 'Gold',
      level: 64,
      backgroundId: 'ls-bg-gold',
      backgroundImage: SHATTER_IMAGES.city,
      shape: 'luckleaf',
      effect: 'gold-orbit',
      metricPreset: 'royal-gold',
      chatIcon: 'gold-flame',
      gearItemIds: ['ls-shape-luckleaf', 'ls-pet-lynx', 'ls-arcade-twinarcana'],
    },
  },
  {
    id: 'sp_2',
    name: 'Kenji Sato',
    username: 'kenjiverse',
    avatar: getShatterAvatar('sp2'),
    category: 'Motion Design',
    followers: 19200,
    bio: 'Exploring algorithmic boundaries and audio-visual experiments.',
    loadout: {
      rarity: 'Star',
      level: 78,
      backgroundId: 'ls-banner-volt',
      backgroundImage: '/assets/banners/banner_4.jpg',
      shape: 'heart',
      effect: 'starlight-sparks',
      metricPreset: 'star-spectrum',
      chatIcon: 'star-clover',
      gearItemIds: ['ls-effect-prism', 'ls-pet-wyrm', 'ls-arcade-cyberdeck'],
    },
  },
  {
    id: 'sp_3',
    name: 'Elena Rostova',
    username: 'elena_sound',
    avatar: getShatterAvatar('sp3'),
    category: 'Soundscapes & Beats',
    followers: 34100,
    bio: 'Weekly live mixing sessions and sound architecture.',
    loadout: {
      rarity: 'Purple',
      level: 57,
      backgroundId: 'ls-cardbanner-muse',
      backgroundImage: SHATTER_IMAGES.studio,
      shape: 'hex',
      effect: 'sakura-pulse',
      metricPreset: 'sakura-prism',
      chatIcon: 'muse-crown',
      gearItemIds: ['ls-shape-hex', 'ls-pet-kitsune', 'ls-arcade-legendplate'],
    },
  },
];

export const MOCK_SPONSORED_POSTS: SponsoredPost[] = [
  {
    id: 'spp_1',
    title: 'Neon Odyssey: Volume 3 Drop',
    creator: 'Alex Vance',
    creatorUsername: 'alexvance',
    creatorAvatar: getShatterAvatar('cr1'),
    thumbnail: SHATTER_IMAGES.city,
    heat: 1420,
    category: 'Photography',
    summary: 'An exclusive collection exploring night architecture and neon reflections across district 9.',
    tags: ['cyberpunk', 'photography', 'architecture'],
  },
  {
    id: 'spp_2',
    title: 'Mastering Synthwave Grooves',
    creator: 'AudioLab',
    creatorUsername: 'audiolab',
    creatorAvatar: getShatterAvatar('cr2'),
    thumbnail: SHATTER_IMAGES.music,
    heat: 980,
    category: 'Tutorial',
    summary: 'Step-by-step masterclass on analog synthesizers and layered rhythm sound design.',
    tags: ['music', 'production', 'synthwave'],
  },
];

/**
 * In-between feed recommended creator boost card (transparent container, no sponsored label)
 */
export function InlineSponsoredCreatorCard({ creator }: { creator: SponsoredCreator }) {
  const navigate = useNavigate();
  const [isFollowing, setIsFollowing] = useState(false);

  return (
    <div className="my-6 bg-transparent border border-white/10 rounded-[5px] p-5 sm:p-6 overflow-hidden transition-all hover:border-white/20">
      <div className="flex items-center justify-between mb-4 pb-3 border-b border-white/5">
        <div className="flex items-center gap-2 text-xs font-bold text-gray-300 uppercase tracking-wider">
          <Sparkles size={14} className="text-[#fb8a55]" />
          <span>Recommended Creator</span>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
        <div className="flex items-start sm:items-center gap-4">
          <div
            className="relative cursor-pointer group/avatar shrink-0"
            onClick={() => navigate(`/profile/${creator.username}`)}
            title={`View @${creator.username} profile`}
          >
            <img
              src={creator.avatar}
              referrerPolicy="no-referrer"
              className="w-14 h-14 rounded-[5px] object-cover border border-white/10 group-hover/avatar:border-[#fb8a55] transition-colors"
              alt={creator.name}
            />
            <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-500 border-2 border-black rounded-[2px]" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h3
                onClick={() => navigate(`/profile/${creator.username}`)}
                className="text-base font-bold text-white hover:text-[#fb8a55] cursor-pointer transition-colors"
                title={`View @${creator.username} profile`}
              >
                {creator.name}
              </h3>
              <ShieldCheck size={14} className="text-[#fb8a55]" />
            </div>
            <p className="text-xs text-gray-400 font-normal mt-0.5">
              @{creator.username} · {creator.category} · <span className="font-mono tabular-nums">{creator.followers.toLocaleString()}</span> followers
            </p>
            <p className="text-xs text-gray-300 font-normal mt-1 leading-relaxed max-w-lg">
              {creator.bio}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 w-full sm:w-auto shrink-0 pt-2 sm:pt-0">
          <button
            type="button"
            onClick={() => setIsFollowing(!isFollowing)}
            className={`w-full sm:w-auto px-5 py-2.5 rounded-[5px] text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              isFollowing
                ? 'bg-white/10 text-white border border-white/20'
                : 'bg-white text-black hover:bg-[#fb8a55] hover:text-black'
            }`}
          >
            {isFollowing ? (
              <>
                <Check size={14} /> Following
              </>
            ) : (
              <>
                <UserPlus size={14} /> Follow
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

/**
 * In-between feed recommended creators 3-in-grid displaying each creator's
 * live Profile Background + Equipped LuciStyle & Arcade Equipment
 */
export function RecommendedCreatorsFeedRow({ creators = MOCK_SPONSORED_CREATORS }: { creators?: SponsoredCreator[] }) {
  const navigate = useNavigate();
  const [followedIds, setFollowedIds] = useState<string[]>([]);

  const toggleFollow = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setFollowedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  // Fit exactly 3 creators into the 3-grid container
  const displayCreators = creators.slice(0, 3);

  return (
    <div className="my-5 w-full bg-[#17191d] border border-white/10 rounded-[10px] p-3.5 sm:p-4">
      <div className="flex items-center justify-between mb-2.5 pb-2 border-b border-white/10">
        <div className="flex items-center gap-2">
          <Sparkles size={13} className="text-[#fb8a55]" />
          <h3 className="text-xs font-black text-white uppercase tracking-wider">Recommended Creators</h3>
        </div>
        <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">
          Profile Spotlight
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 w-full">
        {displayCreators.map((creator, idx) => {
          const isFollowing = followedIds.includes(creator.id);
          const fallbackLoadout = MOCK_SPONSORED_CREATORS[idx % MOCK_SPONSORED_CREATORS.length].loadout!;
          const loadout = creator.loadout || fallbackLoadout;
          const rarityStyle = RARITY_STYLES[loadout.rarity];
          const isStar = loadout.rarity === 'Star';

          const bgUtility = LUCISTYLE_UTILITIES.find((u) => u.id === loadout.backgroundId);

          const cardInner = (
            <div
              onClick={() => navigate(`/profile/${creator.username}`)}
              className={`relative overflow-hidden rounded-[8px] p-2.5 transition-all cursor-pointer flex flex-col justify-between group min-w-0 h-full bg-[#21232a] ${
                isStar ? '' : 'border hover:-translate-y-0.5'
              }`}
              style={
                !isStar
                  ? {
                      borderColor: rarityStyle.border,
                      boxShadow: rarityStyle.glow,
                    }
                  : undefined
              }
            >
              {/* Equipped Profile Background Artwork + Scrim */}
              <div className="absolute inset-0 pointer-events-none">
                <img
                  src={loadout.backgroundImage}
                  alt={`${creator.name} profile background`}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover opacity-40 group-hover:scale-105 transition-transform duration-500"
                />
                {rarityStyle.fiberOverlay && (
                  <div
                    className="absolute inset-0 opacity-70"
                    style={{ backgroundImage: rarityStyle.fiberOverlay }}
                  />
                )}
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      'linear-gradient(180deg, rgba(18,19,22,0.5) 0%, rgba(18,19,22,0.88) 58%, rgba(18,19,22,0.97) 100%)',
                  }}
                />
              </div>

              {/* Compact Top Row: Avatar + Name + Level */}
              <div className="relative z-10 min-w-0 space-y-1.5">
                <div className="flex items-center justify-between gap-1.5">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (bgUtility) navigate(`/lucistyle/${bgUtility.id}`);
                    }}
                    className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-[4px] bg-[#121316]/85 border border-white/15 hover:border-[#fb8a55]/50 text-[8px] font-black uppercase tracking-wider text-gray-200 truncate cursor-pointer"
                    title={bgUtility ? `Inspect ${bgUtility.name}` : 'Profile Background'}
                  >
                    <Layers size={8} style={{ color: rarityStyle.color }} className="shrink-0" />
                    <span className="truncate">{bgUtility?.name || 'Backdrop'}</span>
                  </button>

                  <span
                    className={`px-1.5 py-0.5 rounded-[3px] border text-[8px] font-black uppercase tracking-wider shrink-0 tabular-nums ${
                      isStar ? 'text-white border-white/55' : rarityStyle.badge
                    }`}
                    style={
                      isStar
                        ? {
                            background: PRIDE_RAINBOW_GRADIENT,
                            textShadow: '0 1px 2px rgba(0,0,0,0.7)',
                          }
                        : undefined
                    }
                  >
                    LVL {loadout.level}
                  </span>
                </div>

                <div className="flex items-center gap-2 min-w-0">
                  <div className="relative shrink-0">
                    <ShapedAvatar
                      src={creator.avatar}
                      alt={creator.name}
                      shape={loadout.shape}
                      effect={loadout.effect}
                      metricPreset={loadout.metricPreset}
                      progress={78}
                      borderColor={rarityStyle.color}
                      className="w-10 h-10"
                      fallbackSeed={creator.username}
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1 min-w-0">
                      <h4 className="text-xs font-black text-white truncate group-hover:text-[#fb8a55] transition-colors">
                        {creator.name}
                      </h4>
                      <ChatIconBadge kind={loadout.chatIcon} size={9} />
                      <ShieldCheck size={10} className="text-[#fb8a55] shrink-0" />
                    </div>
                    <span className="text-[10px] text-gray-300 font-semibold block truncate">
                      @{creator.username} · {creator.category}
                    </span>
                  </div>
                </div>

                <p className="text-[10px] text-gray-300 font-normal line-clamp-1 leading-snug">
                  {creator.bio}
                </p>
              </div>

              {/* Compact Footer */}
              <div className="relative z-10 flex items-center justify-between pt-2 mt-2 border-t border-white/10 gap-2">
                <span className="text-[10px] text-gray-300 font-mono font-bold tabular-nums truncate">
                  {creator.followers.toLocaleString()} fans
                </span>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      navigate(`/profile/${creator.username}`);
                    }}
                    className="p-1 rounded-[4px] bg-[#121316]/85 border border-white/15 text-gray-300 hover:text-white hover:border-[#fb8a55]/50 transition-colors cursor-pointer"
                    title={`Visit @${creator.username}`}
                  >
                    <ArrowUpRight size={10} />
                  </button>
                  <button
                    type="button"
                    onClick={(e) => toggleFollow(creator.id, e)}
                    className={`px-2.5 py-0.5 rounded-[4px] text-[9px] font-black uppercase tracking-wider transition-all flex items-center justify-center gap-1 shrink-0 cursor-pointer ${
                      isFollowing
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/50'
                        : 'bg-white text-black hover:bg-[#fb8a55] hover:text-black'
                    }`}
                  >
                    {isFollowing ? <Check size={9} /> : <UserPlus size={9} />}
                    <span>{isFollowing ? 'Following' : 'Follow'}</span>
                  </button>
                </div>
              </div>
            </div>
          );

          if (isStar) {
            return (
              <div
                key={creator.id}
                className="rounded-[10px] p-[2px] shadow-lg hover:-translate-y-0.5 transition-transform"
                style={{
                  background: PRIDE_RAINBOW_GRADIENT,
                  boxShadow: rarityStyle.glow,
                }}
              >
                {cardInner}
              </div>
            );
          }

          return (
            <div key={creator.id} className="h-full">
              {cardInner}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/**
 * Legacy export for backwards compatibility
 */
export function InlineSponsoredPostCard({ post }: { post: SponsoredPost }) {
  const navigate = useNavigate();

  return (
    <div
      onClick={() => navigate(`/post/${post.id}`)}
      className="my-6 bg-transparent border border-white/5 rounded-[5px] p-5 cursor-pointer transition-all hover:border-white/15"
    >
      <div className="flex flex-col sm:flex-row gap-4 items-start">
        <img
          src={post.thumbnail}
          alt={post.title}
          referrerPolicy="no-referrer"
          className="w-full sm:w-48 h-32 object-cover rounded-[5px] border border-white/10"
        />
        <div className="flex-1 min-w-0">
          <h3 className="text-base font-bold text-white hover:text-[#fb8a55] transition-colors">
            {post.title}
          </h3>
          <p className="text-xs text-gray-400 mt-1 line-clamp-2">
            {post.summary}
          </p>
          <div className="flex items-center gap-2 mt-3">
            <span className="text-[10px] text-gray-500 font-mono">By @{post.creatorUsername}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export function BoostedContentFeedRow({ posts = MOCK_SPONSORED_POSTS }: { posts?: SponsoredPost[] }) {
  const navigate = useNavigate();

  return (
    <div className="my-6 bg-transparent border border-white/5 rounded-[5px] p-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {posts.map((post) => (
          <div
            key={post.id}
            onClick={() => navigate(`/post/${post.id}`)}
            className="p-3 bg-white/[0.02] border border-white/5 rounded-[5px] cursor-pointer hover:border-white/15 transition-all"
          >
            <img
              src={post.thumbnail}
              alt={post.title}
              referrerPolicy="no-referrer"
              className="w-full h-28 object-cover rounded-[5px] mb-2"
            />
            <h4 className="text-xs font-bold text-white truncate">{post.title}</h4>
            <span className="text-[10px] text-gray-400 block truncate">@{post.creatorUsername}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
