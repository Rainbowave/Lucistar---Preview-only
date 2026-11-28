import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowUp,
  ArrowUpRight,
  Check,
  Crown,
  Flame,
  Hash,
  Search,
  Sparkles,
  TrendingUp,
  Users,
} from 'lucide-react';
import {
  D3LeaderboardVisualizer,
  LeaderboardTimeRange,
} from '../components/games/D3LeaderboardVisualizer';
import { LeaderboardMember } from '../types';
import { SHATTER_IMAGES, getShatterAvatar, resolveSafeAvatarUrl } from '../utils/shatterMedia';

interface TagUserStat extends LeaderboardMember {
  postsCount: number;
  heatCount: number;
  specialty: string;
  streakDays: number;
}

const POPULAR_TAGS = [
  'cyberpunk',
  'photography',
  'intimacy',
  'lucistyle',
  'conceptart',
  'arcade',
  'neon',
  'comics',
];

function buildUsersForTag(tagSlug: string): TagUserStat[] {
  const seed = tagSlug.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const roster = [
    { id: 'u-alex', name: 'Alex Vance', handle: '@alexvance', specialty: 'Night Architecture & 3D' },
    { id: 'u-sarah', name: 'Sarah Noir', handle: '@sarahnoir', specialty: 'Editorial & Portrait' },
    { id: 'u-maya', name: 'Maya Lin', handle: '@mayalin_art', specialty: 'Concept Illustration' },
    { id: 'u-kenji', name: 'Kenji Sato', handle: '@kenjiverse', specialty: 'Motion & Shaders' },
    { id: 'u-elena', name: 'Elena Rostova', handle: '@elena_sound', specialty: 'Sound & Live Sets' },
    { id: 'u-luna', name: 'Luna Wave', handle: '@lunawave', specialty: 'Synth Aesthetics' },
    { id: 'u-fox', name: 'Cyber Fox', handle: '@cyberfox', specialty: 'Sequential Comics' },
    { id: 'u-scarlet', name: 'Scarlet Muse', handle: '@scarletmuse', specialty: 'Intimacy Circles' },
    { id: 'u-neon', name: 'Neon Rider', handle: '@neonrider', specialty: 'Arcade Telemetry' },
    { id: 'u-kaelen', name: 'Kaelen Thorne', handle: '@kaelenthorne', specialty: 'Mood & Cinema' },
  ];

  return roster
    .map((creator, idx) => {
      const variance = ((seed * (idx + 3)) % 1400) + (10 - idx) * 620;
      const postsCount = 12 + ((seed + idx * 7) % 85);
      const heatCount = Math.round(variance * 0.42);
      return {
        id: creator.id,
        rank: idx + 1,
        name: creator.name,
        handle: creator.handle,
        score: variance,
        highScore: variance + 450,
        avatar: getShatterAvatar(creator.handle.replace('@', '')),
        isVerified: idx < 6,
        type: 'USER' as const,
        postsCount,
        heatCount,
        specialty: creator.specialty,
        streakDays: 4 + ((seed + idx * 5) % 45),
      };
    })
    .sort((a, b) => b.score - a.score)
    .map((item, idx) => ({ ...item, rank: idx + 1 }));
}

export default function LeaderboardTagDetail() {
  const { tag } = useParams<{ tag: string }>();
  const navigate = useNavigate();
  const cleanTag = decodeURIComponent(tag || 'cyberpunk').replace(/^#/, '');
  const [searchQuery, setSearchQuery] = useState('');
  const [timeframe, setTimeframe] = useState<LeaderboardTimeRange>('30d');

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [cleanTag]);

  const users = useMemo(() => {
    const base = buildUsersForTag(cleanTag);
    const mult = timeframe === '7d' ? 0.35 : timeframe === 'all-time' ? 3.4 : 1;
    return base.map((u) => ({
      ...u,
      score: Math.round(u.score * mult),
      postsCount: Math.max(1, Math.round(u.postsCount * mult)),
      heatCount: Math.round(u.heatCount * mult),
    }));
  }, [cleanTag, timeframe]);

  const filteredUsers = useMemo(() => {
    if (!searchQuery.trim()) return users;
    const q = searchQuery.toLowerCase();
    return users.filter(
      (u) =>
        u.name.toLowerCase().includes(q) ||
        u.handle?.toLowerCase().includes(q) ||
        u.specialty.toLowerCase().includes(q)
    );
  }, [users, searchQuery]);

  const topThree = users.slice(0, 3);
  const totalPosts = users.reduce((sum, u) => sum + u.postsCount, 0);
  const totalHeat = users.reduce((sum, u) => sum + u.heatCount, 0);

  return (
    <div className="min-h-screen bg-[#121316] text-gray-100 relative overflow-x-hidden">
      {/* Half-height Atmospheric Cover Background */}
      <div className="absolute inset-x-0 top-0 h-[370px] pointer-events-none overflow-hidden z-0">
        <img
          src={SHATTER_IMAGES.city}
          alt={`#${cleanTag} cover`}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover opacity-35 scale-105"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(18,19,22,0.45) 0%, rgba(18,19,22,0.82) 60%, #121316 100%)',
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 22% 28%, rgba(251, 138, 85,0.22), transparent 55%)',
          }}
        />
      </div>

      <div className="relative z-10 max-w-[1380px] mx-auto px-4 md:px-8 py-6 md:py-8 space-y-6">
        {/* Top Navigation & Tag Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => navigate('/leaderboard?mode=tags')}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-[6px] bg-[#17191d]/90 hover:bg-[#21232a] border border-white/10 text-xs font-black uppercase tracking-wider text-gray-200 hover:text-white transition-colors cursor-pointer"
            >
              <ArrowLeft size={14} className="text-[#fb8a55]" />
              <span>Back to Tags</span>
            </button>
            <button
              type="button"
              onClick={() => navigate(`/explore?tag=${encodeURIComponent(cleanTag)}`)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[6px] bg-[#fb8a55] hover:bg-[#ffa57a] text-black text-xs font-black uppercase tracking-wider transition-colors cursor-pointer"
            >
              <span>Browse #{cleanTag} Feed</span>
              <ArrowUpRight size={14} />
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {POPULAR_TAGS.map((t) => {
              const active = t.toLowerCase() === cleanTag.toLowerCase();
              return (
                <button
                  key={t}
                  type="button"
                  onClick={() => navigate(`/leaderboard/tags/${encodeURIComponent(t)}`)}
                  className={`px-2.5 py-1 rounded-[5px] text-[10px] font-black uppercase tracking-wider border transition-all cursor-pointer ${
                    active
                      ? 'bg-[#fb8a55] border-[#fb8a55] text-black shadow-md'
                      : 'bg-[#17191d]/85 border-white/10 text-gray-300 hover:text-white hover:border-[#fb8a55]/50'
                  }`}
                >
                  #{t}
                </button>
              );
            })}
          </div>
        </div>

        {/* Hero Tag Summary Card */}
        <div className="bg-[#17191d]/90 backdrop-blur-md border border-white/10 rounded-[10px] p-6 md:p-8 shadow-2xl flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2.5">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-[4px] bg-[#fb8a55]/15 border border-[#fb8a55]/40 text-[#fb8a55] text-[10px] font-black uppercase tracking-widest">
              <Hash size={12} />
              <span>Tag User Rankings</span>
            </div>
            <h1 className="text-3xl md:text-4xl font-black text-white uppercase tracking-tighter">
              #{cleanTag} <span className="text-[#fb8a55]">Creators</span>
            </h1>
            <p className="text-xs md:text-sm text-gray-300 max-w-2xl leading-relaxed">
              Verified creators and top contributors publishing under{' '}
              <span className="text-white font-bold">#{cleanTag}</span>. Ranked by tag heat,
              contribution streak, and community engagement.
            </p>
          </div>

          {/* Key Tag Metrics */}
          <div className="grid grid-cols-3 gap-3 shrink-0">
            <div className="bg-[#21232a] border border-white/10 rounded-[8px] px-4 py-3 text-center">
              <div className="flex items-center justify-center gap-1 text-[10px] font-black uppercase tracking-wider text-gray-400">
                <Users size={11} className="text-[#fb8a55]" />
                <span>Creators</span>
              </div>
              <div className="text-lg font-black text-white tabular-nums mt-1">
                {users.length * 14}
              </div>
            </div>
            <div className="bg-[#21232a] border border-white/10 rounded-[8px] px-4 py-3 text-center">
              <div className="flex items-center justify-center gap-1 text-[10px] font-black uppercase tracking-wider text-gray-400">
                <TrendingUp size={11} className="text-[#fb8a55]" />
                <span>Posts</span>
              </div>
              <div className="text-lg font-black text-white tabular-nums mt-1">
                {totalPosts.toLocaleString()}
              </div>
            </div>
            <div className="bg-[#21232a] border border-white/10 rounded-[8px] px-4 py-3 text-center">
              <div className="flex items-center justify-center gap-1 text-[10px] font-black uppercase tracking-wider text-gray-400">
                <Flame size={11} className="text-[#fb8a55]" />
                <span>Tag Heat</span>
              </div>
              <div className="text-lg font-black text-[#fb8a55] tabular-nums mt-1">
                {totalHeat.toLocaleString()}
              </div>
            </div>
          </div>
        </div>

        {/* Top 3 Creators Under Tag */}
        {topThree.length >= 3 && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {topThree.map((creator, idx) => {
              const handleClean = (creator.handle || creator.name).replace(/^@/, '');
              const isFirst = idx === 0;
              return (
                <div
                  key={creator.id}
                  onClick={() => navigate(`/profile/${handleClean}`)}
                  className={`relative rounded-[10px] p-5 border transition-all cursor-pointer group ${
                    isFirst
                      ? 'bg-[#17191d] border-[#fb8a55]/60 shadow-[0_12px_35px_rgba(251, 138, 85,0.16)]'
                      : 'bg-[#17191d]/95 border-white/10 hover:border-[#fb8a55]/40'
                  }`}
                >
                  <div className="flex items-center justify-between mb-4">
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[4px] text-[10px] font-black uppercase tracking-wider tabular-nums ${
                        isFirst
                          ? 'bg-[#fb8a55] text-black'
                          : 'bg-[#21232a] text-gray-200 border border-white/10'
                      }`}
                    >
                      {isFirst && <Crown size={11} />}
                      Rank #{creator.rank}
                    </span>
                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider tabular-nums">
                      {creator.streakDays}d Streak
                    </span>
                  </div>

                  <div className="flex items-center gap-3.5">
                    <img
                      src={resolveSafeAvatarUrl(creator.avatar, handleClean)}
                      alt={creator.name}
                      referrerPolicy="no-referrer"
                      className={`w-14 h-14 rounded-[8px] object-cover border-2 ${
                        isFirst ? 'border-[#fb8a55]' : 'border-white/15'
                      }`}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <h3 className="text-sm font-black text-white group-hover:text-[#fb8a55] transition-colors truncate">
                          {creator.name}
                        </h3>
                        {creator.isVerified && (
                          <span className="w-4 h-4 rounded-full bg-[#fb8a55] text-black flex items-center justify-center shrink-0">
                            <Check size={9} strokeWidth={4} />
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-gray-400 font-bold truncate">
                        {creator.handle} · {creator.specialty}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 mt-4 pt-3 border-t border-white/10 text-center">
                    <div className="bg-[#21232a] rounded-[6px] py-1.5 px-2">
                      <span className="block text-[8px] font-black uppercase tracking-wider text-gray-400">
                        Tag Score
                      </span>
                      <span className="text-xs font-black text-[#fb8a55] tabular-nums">
                        {creator.score.toLocaleString()}
                      </span>
                    </div>
                    <div className="bg-[#21232a] rounded-[6px] py-1.5 px-2">
                      <span className="block text-[8px] font-black uppercase tracking-wider text-gray-400">
                        Posts
                      </span>
                      <span className="text-xs font-black text-white tabular-nums">
                        {creator.postsCount}
                      </span>
                    </div>
                    <div className="bg-[#21232a] rounded-[6px] py-1.5 px-2">
                      <span className="block text-[8px] font-black uppercase tracking-wider text-gray-400">
                        Heat
                      </span>
                      <span className="text-xs font-black text-white tabular-nums">
                        {creator.heatCount.toLocaleString()}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* D3 Live Telemetry for Selected Tag */}
        <D3LeaderboardVisualizer
          items={users}
          activeMode={`#${cleanTag} contributors`}
          timeFilter={timeframe}
          onTimeFilterChange={setTimeframe}
          onSelectMember={(member) => {
            const clean = (member.handle || member.name).replace(/^@/, '');
            navigate(`/profile/${clean}`);
          }}
        />

        {/* Full Ranked Creators Table/Grid */}
        <div className="bg-[#17191d] border border-white/10 rounded-[10px] p-5 md:p-6 shadow-2xl space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Sparkles size={15} className="text-[#fb8a55]" />
              <h2 className="text-sm font-black uppercase tracking-wider text-white">
                #{cleanTag} Creator Directory ({filteredUsers.length})
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative">
                <Search
                  size={13}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter creators..."
                  className="bg-[#21232a] border border-white/10 focus:border-[#fb8a55] rounded-[6px] pl-8 pr-3 py-1.5 text-xs text-white outline-none w-48"
                />
              </div>

              <div className="inline-flex bg-[#21232a] p-0.5 rounded-[6px] border border-white/10">
                {(['7d', '30d', 'all-time'] as const).map((period) => (
                  <button
                    key={period}
                    type="button"
                    onClick={() => setTimeframe(period)}
                    className={`px-3 py-1 rounded-[4px] text-[10px] font-black uppercase tracking-wider cursor-pointer transition-colors ${
                      timeframe === period
                        ? 'bg-[#fb8a55] text-black'
                        : 'text-gray-400 hover:text-white'
                    }`}
                  >
                    {period === '7d' ? '7d' : period === '30d' ? '30d' : 'All-time'}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {filteredUsers.map((creator) => {
              const handleClean = (creator.handle || creator.name).replace(/^@/, '');
              return (
                <button
                  key={creator.id}
                  type="button"
                  onClick={() => navigate(`/profile/${handleClean}`)}
                  className="flex items-center justify-between gap-3 p-3.5 rounded-[8px] bg-[#21232a] hover:bg-[#272a33] border border-white/10 hover:border-[#fb8a55]/50 text-left transition-all cursor-pointer group"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-7 h-7 rounded-[5px] bg-[#17191d] border border-white/10 flex items-center justify-center text-[11px] font-black text-[#fb8a55] tabular-nums shrink-0">
                      #{creator.rank}
                    </span>
                    <img
                      src={resolveSafeAvatarUrl(creator.avatar, handleClean)}
                      alt={creator.name}
                      referrerPolicy="no-referrer"
                      className="w-10 h-10 rounded-[6px] object-cover border border-white/10 shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="text-xs font-black text-white group-hover:text-[#fb8a55] truncate transition-colors">
                        {creator.name}
                      </div>
                      <div className="text-[10px] text-gray-400 font-semibold truncate">
                        {creator.handle} · {creator.postsCount} posts
                      </div>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <div className="text-xs font-black text-[#fb8a55] tabular-nums">
                      {creator.score.toLocaleString()}
                    </div>
                    <div className="inline-flex items-center gap-0.5 text-[9px] font-bold text-emerald-400">
                      <ArrowUp size={9} />
                      <span>{creator.heatCount} heat</span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
