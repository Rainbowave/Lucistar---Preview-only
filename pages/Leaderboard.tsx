import React, { useState, useEffect, useMemo } from 'react';
import {
  Trophy,
  Search,
  Users,
  Hash,
  Heart,
  Gamepad2,
  Check,
  Activity,
  ArrowLeft,
  ArrowUp,
  ArrowDown,
  Globe,
  Clock,
  Sparkles,
  Crown,
} from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { api } from '../services/api';
import { authService } from '../services/authService';
import { motion, AnimatePresence } from 'motion/react';
import { LeaderboardMember } from '../types';
import { SHATTER_IMAGES, resolveSafeAvatarUrl } from '../utils/shatterMedia';
import { getUserPersonaCharacter } from '../utils/personaCharacters';

type LeaderboardTimeRange = '7d' | '30d' | 'all-time';

const MODE_ITEMS = [
  {
    id: 'users',
    label: 'Users',
    icon: Users,
    description:
      'The most popular and active creators in the community. Ranked by followers and content quality.',
  },
  {
    id: 'intimacy',
    label: 'Intimacy',
    icon: Heart,
    description:
      'The most active and supportive intimacy circles. Ranked by member engagement and shared moments.',
  },
  {
    id: 'tags',
    label: 'Tags',
    icon: Hash,
    description:
      'The most influential hashtags and trends. Click any tag to inspect top creators inside that tag.',
  },
  {
    id: 'arcade',
    label: 'Arcade',
    icon: Gamepad2,
    description:
      'The ultimate masters of the LuciSin Arcade. Ranked by total verified arena points.',
  },
  {
    id: 'persona',
    label: 'Persona',
    icon: Sparkles,
    description:
      'Top equipped creator personas, companions, and collector card archetypes across LuciSin.',
  },
  {
    id: 'global',
    label: 'Global',
    icon: Globe,
    description: 'Cross-category global rankings combining timeline, live rooms, and collections.',
  },
  {
    id: 'weekly',
    label: 'Weekly',
    icon: Clock,
    description: 'Fast-moving creator momentum across the active sprint.',
  },
];

const CURATED_SIDEBAR_TAGS = [
  { tag: 'cyberpunk', pts: 18420, trend: 'up' as const },
  { tag: 'photography', pts: 16540, trend: 'up' as const },
  { tag: 'intimacy', pts: 15210, trend: 'down' as const },
  { tag: 'lucistyle', pts: 14111, trend: 'up' as const },
  { tag: 'arcade', pts: 13509, trend: 'up' as const },
  { tag: 'cosplay', pts: 12340, trend: 'down' as const },
  { tag: 'conceptart', pts: 11280, trend: 'up' as const },
  { tag: 'neon', pts: 10890, trend: 'down' as const },
  { tag: 'comics', pts: 9747, trend: 'up' as const },
  { tag: 'portrait', pts: 8620, trend: 'up' as const },
];

export default function GlobalLeaderboard() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeMode, setActiveMode] = useState(searchParams.get('mode') || 'users');
  const [timeFilter, setTimeFilter] = useState<LeaderboardTimeRange>('30d');
  const [loading, setLoading] = useState(true);
  const [items, setItems] = useState<LeaderboardMember[]>([]);
  const [page, setPage] = useState(1);
  const [loadingMore, setLoadingMore] = useState(false);

  const currentUser = authService.getCurrentUser();

  const activeModeData = useMemo(
    () => MODE_ITEMS.find((m) => m.id === activeMode) || MODE_ITEMS[0],
    [activeMode]
  );

  useEffect(() => {
    const modeFromUrl = searchParams.get('mode');
    if (modeFromUrl && MODE_ITEMS.some((m) => m.id === modeFromUrl)) {
      setActiveMode(modeFromUrl);
    }
  }, [searchParams]);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setPage(1);
      try {
        const data = await api.get<LeaderboardMember[]>(
          `/leaderboard?mode=${activeMode}&time=${timeFilter}`
        );
        setItems(data);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [activeMode, timeFilter]);

  const handleMemberSelect = (member: LeaderboardMember) => {
    if (activeMode === 'tags' || member.type === 'TAG') {
      const cleanTag = member.name.replace(/^#/, '').trim();
      navigate(`/leaderboard/tags/${encodeURIComponent(cleanTag)}`);
      return;
    }
    if (member.type === 'GAME') {
      navigate(`/arcade/${encodeURIComponent(member.handle || member.id)}`);
      return;
    }
    const handleClean = (member.handle || member.name).replace(/^@/, '').trim();
    if (handleClean) {
      navigate(`/profile/${encodeURIComponent(handleClean)}`);
    }
  };

  const filteredItems = useMemo(() => {
    if (!searchQuery.trim()) return items;
    const q = searchQuery.toLowerCase();
    return items.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        item.handle?.toLowerCase().includes(q)
    );
  }, [items, searchQuery]);

  const leftTagsList = useMemo(() => {
    const factor = timeFilter === '7d' ? 0.34 : timeFilter === 'all-time' ? 4.4 : 1;
    const mapped = CURATED_SIDEBAR_TAGS.map((entry, idx) => ({
      rank: idx + 1,
      tag: entry.tag,
      pts: Math.round(entry.pts * factor),
      trend: entry.trend,
    }));
    if (!searchQuery.trim()) return mapped;
    const q = searchQuery.toLowerCase().replace(/^#/, '');
    return mapped.filter((t) => t.tag.toLowerCase().includes(q));
  }, [searchQuery, timeFilter]);

  const loadMore = async () => {
    if (loadingMore || loading) return;
    setLoadingMore(true);
    try {
      await new Promise((r) => setTimeout(r, 350));
      const newItems: LeaderboardMember[] = Array.from({ length: 6 }, (_, i) => {
        const rank = items.length + i + 1;
        const seedNames = [
          'Felix',
          'Eleanor',
          'Darlene',
          'Kyle',
          'Jerome',
          'Aubrey',
        ];
        const pick = seedNames[i % seedNames.length];
        return {
          id: `user-${rank}-${Date.now()}`,
          rank,
          name: `${pick} ${rank}`,
          handle: `@${pick.toLowerCase()}${rank}`,
          score: Math.max(250, (items[items.length - 1]?.score || 1400) - (i + 1) * 110),
          highScore: 220,
          avatar: resolveSafeAvatarUrl(undefined, `${activeMode}_${rank}`),
          isVerified: rank % 2 === 0,
          type:
            activeMode === 'tags'
              ? 'TAG'
              : activeMode === 'intimacy'
                ? 'CIRCLE'
                : activeMode === 'arcade'
                  ? 'GAME'
                  : 'USER',
        };
      });
      setItems((prev) => [...prev, ...newItems]);
      setPage((p) => p + 1);
    } finally {
      setLoadingMore(false);
    }
  };

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const { scrollTop, clientHeight, scrollHeight } = e.currentTarget;
    if (scrollHeight - scrollTop <= clientHeight * 1.4) {
      loadMore();
    }
  };

  const topThree = filteredItems.slice(0, 3);
  const remainingItems = filteredItems.slice(3);

  return (
    <div className="min-h-screen bg-[#121316] text-gray-100 relative overflow-x-clip">
      {/* Half-Height Atmospheric Cover fading cleanly into Coal */}
      <div className="absolute inset-x-0 top-0 h-[360px] pointer-events-none overflow-hidden z-0">
        <img
          src={SHATTER_IMAGES.studio}
          alt=""
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover opacity-35"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(18,19,22,0.45) 0%, rgba(18,19,22,0.85) 65%, #121316 100%)',
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 75% 25%, rgba(251, 138, 85,0.22), transparent 60%)',
          }}
        />
      </div>

      <div className="relative z-10 max-w-[1380px] mx-auto px-4 md:px-8 py-6 space-y-6">
        {/* TOP SECTION BAR: Select Mode (1, 2, 3...) + Search + Time Range Filters */}
        <section className="bg-[#17191d]/95 backdrop-blur-md border border-white/10 rounded-[10px] p-4 md:p-5 shadow-2xl space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => navigate(-1)}
                className="p-2 hover:bg-[#21232a] rounded-[6px] text-gray-400 hover:text-white border border-white/10 transition-colors cursor-pointer"
                aria-label="Go back"
              >
                <ArrowLeft size={16} />
              </button>
              <div>
                <h2 className="text-sm md:text-base font-black text-white uppercase tracking-tight">
                  Select Mode · Sections
                </h2>
                <p className="text-[11px] text-gray-400 font-medium">
                  Switch division, inspect trending tags on the left, and filter by 7d, 30d, or All-time
                </p>
              </div>
            </div>

            {/* Period Toggle Bar (7d | 30d | All-time) */}
            <div className="flex items-center gap-1 p-1 rounded-[6px] bg-[#21232a] border border-white/10">
              {(
                [
                  { id: '7d', label: '7d' },
                  { id: '30d', label: '30d' },
                  { id: 'all-time', label: 'All-time' },
                ] as const
              ).map((t) => {
                const active = timeFilter === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTimeFilter(t.id)}
                    className={`px-3.5 py-1.5 rounded-[4px] text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-[#fb8a55] text-black shadow-md'
                        : 'text-gray-400 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    {t.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Sections Row: Users | Intimacy | Tags | Arcade | Persona | Global | Weekly */}
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
            {MODE_ITEMS.map((mode) => {
              const Icon = mode.icon;
              const isActive = activeMode === mode.id;
              return (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => setActiveMode(mode.id)}
                  className={`py-2.5 px-3 rounded-[6px] text-[10px] font-black uppercase tracking-wider transition-all border flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap ${
                    isActive
                      ? 'bg-[#fb8a55] border-[#fb8a55] text-black shadow-lg shadow-[#fb8a55]/25'
                      : 'bg-[#21232a] border-white/10 text-gray-300 hover:text-white hover:border-white/25'
                  }`}
                >
                  <Icon size={14} className={isActive ? 'text-black' : 'text-[#fb8a55]'} />
                  <span>{mode.label}</span>
                </button>
              );
            })}
          </div>

          {/* Search Input Row */}
          <div className="relative">
            <Search
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
              size={15}
            />
            <input
              type="text"
              placeholder="Search rankings, tags, personas, or creators..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#21232a] border border-white/10 focus:border-[#fb8a55] rounded-[6px] py-2.5 pl-10 pr-4 text-xs text-white placeholder-gray-500 outline-none transition-colors"
            />
          </div>
        </section>

        {/* TWO-COLUMN BODY: Left "Tags" Column + Right "Leaderboards" Column (matching 235336 structure) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT COLUMN: TAGS DIRECTORY */}
          <aside className="lg:col-span-4 xl:col-span-3 bg-[#17191d] border border-white/10 rounded-[10px] p-4 shadow-2xl space-y-3 lg:sticky lg:top-20">
            <div className="flex items-center justify-between pb-2.5 border-b border-white/10">
              <div className="flex items-center gap-2">
                <Hash size={15} className="text-[#fb8a55]" />
                <h3 className="text-xs font-black uppercase tracking-widest text-white">
                  Tags
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveMode('tags')}
                className="text-[10px] font-black uppercase tracking-wider text-[#fb8a55] hover:text-white transition-colors cursor-pointer"
              >
                Tags Board &rarr;
              </button>
            </div>

            <div className="space-y-2 max-h-[640px] overflow-y-auto no-scrollbar pr-0.5">
              {leftTagsList.map((entry) => (
                <button
                  key={entry.tag}
                  type="button"
                  onClick={() => navigate(`/leaderboard/tags/${encodeURIComponent(entry.tag)}`)}
                  className="w-full flex items-center justify-between gap-2.5 p-2.5 rounded-[7px] bg-[#21232a] border border-white/5 hover:border-[#fb8a55]/55 transition-all group cursor-pointer text-left"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="w-7 h-7 rounded-[5px] bg-[#17191d] border border-white/10 flex items-center justify-center shrink-0">
                      {entry.trend === 'up' ? (
                        <ArrowUp size={13} className="text-emerald-400" />
                      ) : (
                        <ArrowDown size={13} className="text-rose-400" />
                      )}
                    </span>
                    <div className="min-w-0">
                      <span className="block text-xs font-black text-white group-hover:text-[#fb8a55] uppercase tracking-tight truncate transition-colors">
                        #{entry.tag}
                      </span>
                      <span className="block text-[9px] text-gray-400 font-semibold">
                        Click for creators
                      </span>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-[10px] font-black text-[#fb8a55] tabular-nums">
                      #{entry.rank}
                    </div>
                    <div className="text-[9px] font-bold text-gray-400 uppercase tabular-nums">
                      {entry.pts.toLocaleString()} PTS
                    </div>
                  </div>
                </button>
              ))}
              {leftTagsList.length === 0 && (
                <div className="py-6 text-center text-[10px] font-bold uppercase tracking-widest text-gray-500">
                  No matching tags
                </div>
              )}
            </div>
          </aside>

          {/* RIGHT MAIN COLUMN: LEADERBOARDS */}
          <main className="lg:col-span-8 xl:col-span-9 space-y-6 min-w-0">
            {/* Hero Division Banner */}
            <div className="relative rounded-[10px] bg-[#17191d]/90 backdrop-blur-md border border-white/10 p-6 md:p-8 overflow-hidden flex items-center justify-between gap-4 shadow-2xl">
              <div className="relative z-10 flex-1 space-y-2.5">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="text-[10px] font-black uppercase tracking-widest text-[#fb8a55]">
                    {activeModeData.label} Division
                  </span>
                  <span className="text-gray-500">·</span>
                  <span className="text-[10px] font-black uppercase tracking-widest text-gray-300 tabular-nums">
                    {timeFilter === '7d'
                      ? '7-Day Window'
                      : timeFilter === '30d'
                        ? '30-Day Window'
                        : 'All-Time'}
                  </span>
                </div>
                <h1 className="text-3xl md:text-4xl font-black text-white uppercase tracking-tighter leading-none">
                  LEADER<span className="text-[#fb8a55]">BOARD</span>
                </h1>
                <p className="text-gray-300 text-xs md:text-sm font-medium max-w-2xl leading-relaxed">
                  {activeModeData.description}
                  <span className="text-[#fb8a55] mt-1.5 block font-bold text-xs">
                    Rewards: Top 3 players receive exclusive partner gifts at the end of the cycle.
                  </span>
                </p>
              </div>
              <div className="hidden md:flex items-center justify-center shrink-0">
                <Trophy size={48} className="text-[#fb8a55] opacity-85" />
              </div>
            </div>

            {/* Podium (#2 | #1 | #3) with Persona Header above each Rank Brick */}
            {!loading && topThree.length >= 3 && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-end">
                {/* 2nd Place */}
                {(() => {
                  const m = topThree[1];
                  const persona = getUserPersonaCharacter(m.handle || m.name, m.rank * 7 + 18);
                  return (
                    <div
                      onClick={() => handleMemberSelect(m)}
                      className="flex flex-col cursor-pointer order-2 md:order-1 group"
                    >
                      <div className="mx-2 px-3 py-1.5 rounded-t-[8px] bg-[#21232a] border border-b-0 border-white/10 group-hover:border-[#fb8a55]/45 flex items-center justify-between gap-2 transition-colors">
                        <div className="flex items-center gap-2 min-w-0">
                          <img
                            src={persona.image}
                            alt={persona.name}
                            referrerPolicy="no-referrer"
                            className="w-5 h-5 rounded-[4px] object-cover border border-white/15 shrink-0"
                          />
                          <span className="text-[10px] font-black uppercase tracking-wider text-white truncate">
                            {persona.name}
                          </span>
                        </div>
                        <span
                          className="text-[9px] font-black uppercase tracking-widest shrink-0"
                          style={{ color: persona.accent }}
                        >
                          {persona.title}
                        </span>
                      </div>

                      <div className="bg-[#17191d] border border-white/10 group-hover:border-[#fb8a55]/45 rounded-[10px] p-5 flex flex-col items-center justify-center relative overflow-hidden transition-all shadow-xl">
                        <div className="absolute top-0 left-0 w-full h-1 bg-gray-400/50" />
                        <div className="relative mb-3">
                          <img
                            src={resolveSafeAvatarUrl(m.avatar, m.name)}
                            referrerPolicy="no-referrer"
                            className="w-18 h-18 rounded-[8px] object-cover border-2 border-gray-400/50"
                            alt={m.name}
                          />
                          <div className="absolute -bottom-2 -right-2 w-7 h-7 bg-gray-300 text-black rounded-[5px] flex items-center justify-center font-black text-xs shadow-lg tabular-nums">
                            2
                          </div>
                        </div>
                        <div className="text-center">
                          <div className="text-sm font-black text-white uppercase tracking-tight">
                            {m.name}
                          </div>
                          <div className="text-[10px] font-bold text-gray-300 uppercase tracking-widest mt-1 tabular-nums">
                            {m.score.toLocaleString()} PTS
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })()}

                {/* 1st Place */}
                {(() => {
                  const m = topThree[0];
                  const persona = getUserPersonaCharacter(m.handle || m.name, m.rank * 7 + 42);
                  return (
                    <div
                      onClick={() => handleMemberSelect(m)}
                      className="flex flex-col cursor-pointer order-1 md:order-2 group"
                    >
                      <div className="mx-2 px-3 py-1.5 rounded-t-[8px] bg-[#21232a] border border-b-0 border-[#fb8a55]/55 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <img
                            src={persona.image}
                            alt={persona.name}
                            referrerPolicy="no-referrer"
                            className="w-5 h-5 rounded-[4px] object-cover border border-[#fb8a55]/60 shrink-0"
                          />
                          <span className="text-[10px] font-black uppercase tracking-wider text-white truncate">
                            {persona.name}
                          </span>
                        </div>
                        <span className="text-[9px] font-black uppercase tracking-widest text-[#fb8a55] shrink-0">
                          {persona.title}
                        </span>
                      </div>

                      <div className="bg-[#17191d] border border-[#fb8a55]/65 rounded-[10px] p-6 flex flex-col items-center justify-center relative overflow-hidden transition-all shadow-[0_14px_42px_rgba(251,138,85,0.2)]">
                        <div className="absolute top-0 left-0 w-full h-1 bg-[#fb8a55]" />
                        <div className="relative mb-3 z-10 pt-3">
                          <Crown
                            className="absolute -top-3 left-1/2 -translate-x-1/2 text-[#fb8a55]"
                            size={22}
                            fill="currentColor"
                          />
                          <img
                            src={resolveSafeAvatarUrl(m.avatar, m.name)}
                            referrerPolicy="no-referrer"
                            className="w-22 h-22 rounded-[8px] object-cover border-2 border-[#fb8a55]"
                            alt={m.name}
                          />
                          <div className="absolute -bottom-2 -right-2 w-8 h-8 bg-[#fb8a55] text-black rounded-[6px] flex items-center justify-center font-black text-sm shadow-lg tabular-nums">
                            1
                          </div>
                        </div>
                        <div className="text-center z-10">
                          <div className="text-base font-black text-white uppercase tracking-tight">
                            {m.name}
                          </div>
                          <div className="text-xs font-bold text-[#fb8a55] uppercase tracking-widest mt-1 tabular-nums">
                            {m.score.toLocaleString()} PTS
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })()}

                {/* 3rd Place */}
                {(() => {
                  const m = topThree[2];
                  const persona = getUserPersonaCharacter(m.handle || m.name, m.rank * 7 + 14);
                  return (
                    <div
                      onClick={() => handleMemberSelect(m)}
                      className="flex flex-col cursor-pointer order-3 group"
                    >
                      <div className="mx-2 px-3 py-1.5 rounded-t-[8px] bg-[#21232a] border border-b-0 border-white/10 group-hover:border-[#fb8a55]/45 flex items-center justify-between gap-2 transition-colors">
                        <div className="flex items-center gap-2 min-w-0">
                          <img
                            src={persona.image}
                            alt={persona.name}
                            referrerPolicy="no-referrer"
                            className="w-5 h-5 rounded-[4px] object-cover border border-white/15 shrink-0"
                          />
                          <span className="text-[10px] font-black uppercase tracking-wider text-white truncate">
                            {persona.name}
                          </span>
                        </div>
                        <span
                          className="text-[9px] font-black uppercase tracking-widest shrink-0"
                          style={{ color: persona.accent }}
                        >
                          {persona.title}
                        </span>
                      </div>

                      <div className="bg-[#17191d] border border-white/10 group-hover:border-[#fb8a55]/45 rounded-[10px] p-5 flex flex-col items-center justify-center relative overflow-hidden transition-all shadow-xl">
                        <div className="absolute top-0 left-0 w-full h-1 bg-[#fb8a55]/45" />
                        <div className="relative mb-3">
                          <img
                            src={resolveSafeAvatarUrl(m.avatar, m.name)}
                            referrerPolicy="no-referrer"
                            className="w-18 h-18 rounded-[8px] object-cover border-2 border-[#fb8a55]/50"
                            alt={m.name}
                          />
                          <div className="absolute -bottom-2 -right-2 w-7 h-7 bg-[#fb8a55] text-black rounded-[5px] flex items-center justify-center font-black text-xs shadow-lg tabular-nums">
                            3
                          </div>
                        </div>
                        <div className="text-center">
                          <div className="text-sm font-black text-white uppercase tracking-tight">
                            {m.name}
                          </div>
                          <div className="text-[10px] font-bold text-[#fb8a55] uppercase tracking-widest mt-1 tabular-nums">
                            {m.score.toLocaleString()} PTS
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })()}
              </div>
            )}

            {/* Rankings Cards Grid */}
            <div className="bg-[#17191d] border border-white/10 rounded-[10px] p-5 md:p-7 shadow-2xl space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-2 text-[10px] font-black text-gray-300 uppercase tracking-widest">
                  <Activity size={13} className="text-[#fb8a55]" />
                  <span>
                    {activeMode === 'tags'
                      ? 'Click any tag card for creator analytics'
                      : `${activeModeData.label} Standings (${timeFilter})`}
                  </span>
                </div>
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider tabular-nums">
                  {filteredItems.length} Ranked Entries
                </span>
              </div>

              <div
                className="w-full max-h-[580px] overflow-y-auto custom-scrollbar pr-1.5"
                onScroll={handleScroll}
              >
                {loading && page === 1 ? (
                  <div className="py-16 flex justify-center">
                    <Loader2 className="animate-spin text-[#fb8a55]" />
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                    <AnimatePresence mode="popLayout">
                      {remainingItems.map((member, index) => {
                        const persona = getUserPersonaCharacter(member.handle || member.name, member.rank * 5 + 10);
                        return (
                        <motion.div
                          key={member.id}
                          initial={{ opacity: 0, scale: 0.96 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.96 }}
                          transition={{ duration: 0.18, delay: index * 0.02 }}
                          className="relative group h-full flex flex-col"
                        >
                          {/* Persona Plate directly above each Rank Brick */}
                          <div
                            onClick={() => handleMemberSelect(member)}
                            className={`mx-1.5 px-2.5 py-1 rounded-t-[6px] border border-b-0 flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                              member.id === currentUser?.id
                                ? 'bg-[#1a1c22] border-[#fb8a55]/65'
                                : 'bg-[#1a1c22] border-white/10 group-hover:border-[#fb8a55]/45'
                            }`}
                          >
                            <div className="flex items-center gap-1.5 min-w-0">
                              <img
                                src={persona.image}
                                alt={persona.name}
                                referrerPolicy="no-referrer"
                                className="w-4 h-4 rounded-[3px] object-cover border border-white/15 shrink-0"
                              />
                              <span className="text-[9px] font-black uppercase tracking-wider text-gray-200 truncate">
                                {persona.name}
                              </span>
                            </div>
                            <span
                              className="text-[8px] font-black uppercase tracking-widest shrink-0"
                              style={{ color: persona.accent }}
                            >
                              {persona.title}
                            </span>
                          </div>

                          <div
                            onClick={() => handleMemberSelect(member)}
                            className={`flex flex-col p-4 rounded-[8px] transition-all border relative overflow-hidden flex-1 cursor-pointer ${
                              member.id === currentUser?.id
                                ? 'bg-[#21232a] border-[#fb8a55]/65'
                                : 'bg-[#21232a] border-white/10 hover:border-[#fb8a55]/45'
                            }`}
                          >
                            <div className="flex items-center justify-between mb-3">
                              <div className="flex items-center gap-3 min-w-0">
                                <div className="relative shrink-0">
                                  <img
                                    src={resolveSafeAvatarUrl(member.avatar, member.name)}
                                    referrerPolicy="no-referrer"
                                    className="w-11 h-11 rounded-[6px] object-cover border border-white/10"
                                    alt={member.name}
                                  />
                                  {member.isVerified && (
                                    <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-[#fb8a55] rounded-full flex items-center justify-center border-2 border-[#21232a]">
                                      <Check size={8} className="text-black" strokeWidth={4} />
                                    </div>
                                  )}
                                </div>
                                <div className="min-w-0">
                                  <div className="text-sm font-black text-white group-hover:text-[#fb8a55] uppercase tracking-tight truncate transition-colors">
                                    {member.name}
                                  </div>
                                  <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest truncate">
                                    {activeMode === 'tags'
                                      ? 'Open Tag Analytics →'
                                      : member.handle}
                                  </div>
                                </div>
                              </div>
                              <div className="text-lg font-black text-white/25 group-hover:text-[#fb8a55]/70 transition-colors shrink-0 tabular-nums">
                                #{member.rank}
                              </div>
                            </div>

                            <div className="flex items-center justify-between pt-3 border-t border-white/10 mt-auto">
                              <div className="flex flex-col">
                                <span className="text-[8px] font-bold text-gray-400 uppercase tracking-widest">
                                  Score
                                </span>
                                <span className="text-sm font-black text-[#fb8a55] tabular-nums">
                                  {member.score.toLocaleString()}
                                </span>
                              </div>
                              <div className="flex items-center gap-2">
                                {member.id === currentUser?.id && (
                                  <span className="px-2 py-0.5 bg-[#fb8a55]/20 rounded-[4px] text-[8px] font-black text-[#fb8a55] uppercase">
                                    You
                                  </span>
                                )}
                                <div
                                  className={`flex items-center gap-1 text-[10px] font-bold ${
                                    member.score % 2 === 0
                                      ? 'text-emerald-400'
                                      : 'text-rose-400'
                                  }`}
                                >
                                  {member.score % 2 === 0 ? (
                                    <ArrowUp size={11} />
                                  ) : (
                                    <ArrowDown size={11} />
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>
                        </motion.div>
                        );
                      })}
                    </AnimatePresence>
                    {loadingMore && (
                      <div className="py-4 col-span-full flex justify-center">
                        <Loader2 className="animate-spin text-[#fb8a55]" size={20} />
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}

const Loader2 = ({ className, size = 24 }: { className?: string; size?: number }) => (
  <svg
    className={className}
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M21 12a9 9 0 1 1-6.219-8.56" />
  </svg>
);
