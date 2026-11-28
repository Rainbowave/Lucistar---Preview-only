import React, { useState, useMemo, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Coins,
  Sparkles,
  Check,
  Flame,
  Star,
  Share2,
  Target,
  Eye,
  Heart,
  Tag,
  History,
  Gamepad2,
  Trash2,
  TrendingUp,
  ExternalLink,
} from 'lucide-react';
import {
  LUCISTYLE_UTILITIES,
  PRIDE_RAINBOW_GRADIENT,
  RARITY_STYLES,
  SLOT_ICON_MAP,
  MarketSellListing,
  MarketSoldEntry,
  AvatarShapeKind,
  getInitialSellListings,
  getInitialSoldHistory,
} from '../utils/lucistyleData';
import { getShatterAvatar, getShatterImage } from '../utils/shatterMedia';
import { UserBannerStrip } from '../components/UserBannerStrip';
import { ArcadeTcgCardPreview, LuciStyleLiveContainer } from '../components/LuciStyleLiveContainer';
import { authService } from '../services/authService';
import { ARCADE_GAMES_CATALOG } from '../services/arcadePetService';
import { useEquippedLuciStyle } from '../services/lucistyleService';
import { ChatIconBadge, ShapedAvatar } from '../components/ShapedAvatar';

export default function LuciStyleDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const currentUser = authService.getCurrentUser();
  const { equippedMapById, toggleEquip, equipItem } = useEquippedLuciStyle();

  const item = useMemo(
    () => LUCISTYLE_UTILITIES.find((u) => u.id === id) || LUCISTYLE_UTILITIES[0],
    [id]
  );

  const [simulateHover, setSimulateHover] = useState(false);
  const [effectEnabled, setEffectEnabled] = useState(true);
  const [previewShape, setPreviewShape] = useState<AvatarShapeKind>(item.shapeKind || 'circle');
  const [metricProgress, setMetricProgress] = useState(82);
  const [commentHeat, setCommentHeat] = useState(42);
  const [arcadeRollChance, setArcadeRollChance] = useState(65);
  const [rolledResult, setRolledResult] = useState<number | null>(null);

  const [sellListings, setSellListings] = useState<MarketSellListing[]>(() =>
    getInitialSellListings(item)
  );
  const [soldHistory, setSoldHistory] = useState<MarketSoldEntry[]>(() =>
    getInitialSoldHistory(item)
  );
  const [askPrice, setAskPrice] = useState<string>(String(item.cost));
  const [marketNotice, setMarketNotice] = useState<string | null>(null);

  useEffect(() => {
    setSellListings(getInitialSellListings(item));
    setSoldHistory(getInitialSoldHistory(item));
    setAskPrice(String(item.cost));
    setPreviewShape(item.shapeKind || 'circle');
    setMarketNotice(null);
    setRolledResult(null);
  }, [item]);

  const isEquipped = Boolean(equippedMapById[item.id]);
  const rarity = RARITY_STYLES[item.rarity];
  const isStar = item.rarity === 'Star';
  const TypeIcon = SLOT_ICON_MAP[item.slotTitle] || Sparkles;
  const sampleAvatar = getShatterAvatar(item.id);
  const displayName = currentUser?.displayName || 'Creative Soul';
  const username = currentUser?.username || 'creativesoul';

  const handleBuyListing = (listing: MarketSellListing) => {
    setSellListings((prev) => prev.filter((l) => l.id !== listing.id));
    setSoldHistory((prev) => [
      {
        id: `sold-${Date.now()}`,
        buyer: `@${username}`,
        seller: listing.seller,
        price: listing.price,
        soldAt: 'Just now',
      },
      ...prev,
    ]);
    equipItem(item.id);
    setMarketNotice(`Purchased ${listing.edition} from ${listing.seller} for ${listing.price} LSC`);
    setTimeout(() => setMarketNotice(null), 3500);
  };

  const handleCreateSellListing = (e: React.FormEvent) => {
    e.preventDefault();
    const numericPrice = Math.max(10, Math.round(Number(askPrice) || item.cost));
    const newListing: MarketSellListing = {
      id: `mine-${Date.now()}`,
      seller: `@${username}`,
      price: numericPrice,
      edition: `#${Math.floor(300 + Math.random() * 600)}`,
      listedAt: 'Just now',
      isMine: true,
    };
    setSellListings((prev) => [newListing, ...prev]);
    setMarketNotice(`Listed ${item.name} (${newListing.edition}) for ${numericPrice} LSC`);
    setTimeout(() => setMarketNotice(null), 3500);
  };

  const handleCancelListing = (listingId: string) => {
    setSellListings((prev) => prev.filter((l) => l.id !== listingId));
  };

  const relatedItems = useMemo(
    () =>
      LUCISTYLE_UTILITIES.filter(
        (u) => u.id !== item.id && (u.group === item.group || u.rarity === item.rarity)
      ).slice(0, 4),
    [item]
  );

  const featuredArcadeGames = useMemo(() => {
    const startIdx = item.group === 'arcade' ? 0 : 4;
    return ARCADE_GAMES_CATALOG.slice(startIdx, startIdx + 4).map((meta, idx) => ({
      ...meta,
      image: getShatterImage((startIdx + idx) % 13),
    }));
  }, [item.group]);

  const floorSellPrice = useMemo(() => {
    if (sellListings.length === 0) return item.cost;
    return Math.min(...sellListings.map((l) => l.price));
  }, [sellListings, item.cost]);

  const lastSoldPrice = soldHistory[0]?.price ?? item.cost;

  const renderInteractiveStage = () => {
    // 1. PROFILE PICTURE EFFECT
    if (item.slotTitle === 'Profile Picture Effect') {
      return (
        <div className="flex flex-col items-center gap-4 w-full py-4">
          <div className="relative p-6 rounded-2xl bg-[#1a1e28]/90 shadow-2xl flex flex-col items-center gap-3">
            <ShapedAvatar
              src={sampleAvatar}
              alt={displayName}
              shape="circle"
              effect={effectEnabled ? item.effectKind || 'starlight-sparks' : null}
              showEffect={effectEnabled}
              showMetricLoop={true}
              metricPreset={
                isStar ? 'star-spectrum' : item.rarity === 'Gold' ? 'royal-gold' : 'sakura-prism'
              }
              progress={88}
              borderColor={rarity.color}
              className="w-36 h-36"
            />
            <span className="text-xs font-black uppercase tracking-wider text-white">
              {displayName}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setEffectEnabled((v) => !v)}
            className="px-4 py-2 rounded-lg bg-[#232836] hover:bg-[#2d3344] text-xs font-bold text-gray-200 hover:text-white flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors"
          >
            <Sparkles size={13} style={{ color: rarity.color }} />
            <span>{effectEnabled ? 'Effect Active (Compare Off)' : 'Enable Effect Preview'}</span>
          </button>
        </div>
      );
    }

    // 2. LEVEL METRICS
    if (item.slotTitle === 'Level Metrics') {
      return (
        <div className="w-full max-w-md mx-auto rounded-2xl bg-[#1a1e28]/90 p-5 space-y-4 shadow-2xl">
          <div className="flex items-center gap-4">
            <div className="relative shrink-0">
              <ShapedAvatar
                src={sampleAvatar}
                alt={displayName}
                shape="square"
                metricPreset={item.metricPreset || 'star-spectrum'}
                progress={metricProgress}
                showEffect={false}
                className="w-24 h-24"
              />
              <span
                className="absolute -bottom-2 left-2 px-2 py-0.5 rounded text-[10px] font-black text-[#14161e] tabular-nums shadow-lg"
                style={{ background: rarity.accentGradient }}
              >
                LVL 65
              </span>
            </div>
            <div className="flex-1 min-w-0 space-y-2">
              <div className="flex items-center justify-between text-xs font-black">
                <span className="text-white flex items-center gap-1.5">
                  <TrendingUp size={14} style={{ color: rarity.color }} /> Level Loop XP
                </span>
                <span className="tabular-nums" style={{ color: rarity.color }}>
                  {metricProgress}%
                </span>
              </div>
              <div className="h-2.5 w-full rounded-full bg-[#232836] overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{ width: `${metricProgress}%`, background: rarity.accentGradient }}
                />
              </div>
              <span className="text-xs text-gray-400 block">
                Drag slider below to test live metric loop progress
              </span>
            </div>
          </div>
          <input
            type="range"
            min={5}
            max={100}
            value={metricProgress}
            onChange={(e) => setMetricProgress(Number(e.target.value))}
            aria-label="Test Level Metric XP Progress"
            className="w-full accent-[#fb8a55] cursor-pointer"
          />
        </div>
      );
    }

    // 3. PROFILE PICTURE SHAPE
    if (item.slotTitle === 'Profile Picture Shape') {
      const shapes: AvatarShapeKind[] = ['heart', 'luckleaf', 'circle', 'hex'];
      return (
        <div className="flex flex-col items-center gap-4 w-full py-2">
          <div className="p-6 rounded-2xl bg-[#1a1e28]/90 shadow-2xl flex flex-col items-center gap-3">
            <ShapedAvatar
              src={sampleAvatar}
              alt={displayName}
              shape={previewShape}
              borderColor={rarity.color}
              showEffect={false}
              showMetricLoop={true}
              metricPreset={
                previewShape === 'luckleaf'
                  ? 'royal-gold'
                  : previewShape === 'heart'
                    ? 'sakura-prism'
                    : previewShape === 'circle'
                      ? 'cobalt-loop'
                      : 'star-spectrum'
              }
              progress={88}
              className="w-40 h-40"
            />
            <span className="text-xs font-bold uppercase tracking-wider text-gray-300">
              Active Silhouette: <span style={{ color: rarity.color }}>{previewShape}</span>
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2">
            {shapes.map((sh) => (
              <button
                key={sh}
                type="button"
                onClick={() => setPreviewShape(sh)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-black uppercase tracking-wider transition-all cursor-pointer whitespace-nowrap ${
                  previewShape === sh
                    ? 'text-[#14161e]'
                    : 'bg-[#232836] text-gray-200 hover:bg-[#2d3344]'
                }`}
                style={previewShape === sh ? { background: rarity.accentGradient } : undefined}
              >
                {sh}
              </button>
            ))}
          </div>
        </div>
      );
    }

    // 4. PROFILE CARD BANNER & PROFILE HOVER BANNER
    if (item.slotTitle === 'Profile Card Banner' || item.slotTitle === 'Profile Hover Banner') {
      const hovered = simulateHover;
      return (
        <div className="flex flex-col items-center gap-4 w-full">
          <div
            onMouseEnter={() => setSimulateHover(true)}
            onMouseLeave={() => setSimulateHover(false)}
            className="w-full max-w-sm rounded-2xl border-2 overflow-hidden transition-all duration-300 relative"
            style={{
              borderColor: rarity.border,
              background: rarity.cardBg,
              boxShadow: hovered ? `0 20px 48px ${rarity.color}44` : rarity.glow,
              transform: hovered ? 'translateY(-4px) scale(1.01)' : undefined,
            }}
          >
            {rarity.fiberOverlay && (
              <div
                className="absolute inset-0 pointer-events-none opacity-80"
                style={{ backgroundImage: rarity.fiberOverlay }}
              />
            )}
            <UserBannerStrip seed={item.id} bannerId={item.bannerId} heightClass="h-28">
              <div className="relative z-10 h-full p-3 flex items-start justify-between">
                <span className="px-2.5 py-0.5 rounded bg-[#151820]/80 text-[10px] font-black uppercase text-white">
                  {item.slotTitle}
                </span>
              </div>
            </UserBannerStrip>
            <div className="relative px-5 pb-5 pt-8">
              <img
                src={sampleAvatar}
                alt={displayName}
                referrerPolicy="no-referrer"
                className="absolute -top-9 left-5 w-16 h-16 rounded-xl object-cover border-2 shadow-2xl"
                style={{ borderColor: rarity.color }}
              />
              <div className="flex items-center justify-between gap-2">
                <div>
                  <div className="text-sm font-black text-white flex items-center gap-1.5">
                    <span>{displayName}</span>
                    <span className="inline-flex items-center gap-0.5 text-[10px] px-1.5 py-0.5 rounded bg-[#151820]/80 text-[#fb8a55] tabular-nums">
                      <Star size={9} fill="currentColor" /> 4.8
                    </span>
                  </div>
                  <p className="text-xs text-gray-300 mt-1">
                    Live {item.slotTitle} preview with {rarity.label} framing.
                  </p>
                </div>
              </div>
              <div className="mt-4 grid grid-cols-3 divide-x divide-white/10 rounded-xl bg-[#151820]/70 text-center py-2.5">
                <div>
                  <span className="block text-xs font-black text-white tabular-nums">12.5K</span>
                  <span className="text-[10px] font-bold uppercase text-gray-400">Pride</span>
                </div>
                <div>
                  <span className="block text-xs font-black text-white tabular-nums">450</span>
                  <span className="text-[10px] font-bold uppercase text-gray-400">Following</span>
                </div>
                <div>
                  <span className="block text-xs font-black tabular-nums" style={{ color: rarity.color }}>
                    1.2K
                  </span>
                  <span className="text-[10px] font-bold uppercase text-gray-400">Heat</span>
                </div>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setSimulateHover((v) => !v)}
            className="px-4 py-2 rounded-lg bg-[#232836] hover:bg-[#2d3344] text-xs font-bold text-gray-200 hover:text-white flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors"
          >
            <Eye size={13} style={{ color: rarity.color }} />
            <span>{simulateHover ? 'Hover Active' : 'Toggle Hover Preview'}</span>
          </button>
        </div>
      );
    }

    // 5. PROFILE BANNER
    if (item.slotTitle === 'Profile Banner') {
      return (
        <div
          className="w-full max-w-xl mx-auto rounded-2xl border-2 overflow-hidden shadow-2xl"
          style={{ borderColor: rarity.border }}
        >
          <UserBannerStrip seed={item.id} bannerId={item.bannerId} heightClass="h-40">
            <div className="relative z-10 h-full p-5 flex items-end justify-between">
              <div className="flex items-center gap-3">
                <img
                  src={sampleAvatar}
                  alt={displayName}
                  referrerPolicy="no-referrer"
                  className="w-14 h-14 rounded-xl object-cover border-2 border-white shadow-xl"
                />
                <div>
                  <span className="text-base font-black text-white drop-shadow">{displayName}</span>
                  <span className="block text-xs font-bold text-gray-100 drop-shadow">
                    @{username} · {item.previewTag}
                  </span>
                </div>
              </div>
              <span
                className={`px-2.5 py-1 rounded text-[10px] font-black uppercase bg-[#151820]/80 ${rarity.badge}`}
                style={isStar ? { background: PRIDE_RAINBOW_GRADIENT } : undefined}
              >
                {rarity.label}
              </span>
            </div>
          </UserBannerStrip>
        </div>
      );
    }

    // 6. COMMENTS COVER
    if (item.slotTitle === 'Comments Cover') {
      return (
        <div className="w-full max-w-lg mx-auto space-y-3">
          <div
            className="rounded-2xl border-2 p-5 shadow-2xl space-y-3 relative overflow-hidden"
            style={{ borderColor: rarity.border, background: rarity.cardBg }}
          >
            <div
              className="absolute inset-x-0 top-0 h-[3px]"
              style={{ background: rarity.accentGradient }}
            />
            <div className="flex items-center justify-between pt-1">
              <div className="flex items-center gap-2.5">
                <img
                  src={sampleAvatar}
                  alt={displayName}
                  referrerPolicy="no-referrer"
                  className="w-9 h-9 rounded-lg object-cover border"
                  style={{ borderColor: rarity.color }}
                />
                <div>
                  <span
                    className="text-xs font-black uppercase bg-clip-text text-transparent block"
                    style={{ backgroundImage: rarity.accentGradient }}
                  >
                    @{username}
                  </span>
                  <span className="text-[11px] text-gray-400">Just now · Live Comment Cover</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setCommentHeat((h) => h + 1)}
                className="px-3 py-1.5 rounded-lg bg-[#232836] hover:bg-[#2d3344] text-xs font-black text-[#fb8a55] flex items-center gap-1 transition-colors cursor-pointer tabular-nums whitespace-nowrap"
              >
                <Flame size={13} fill="currentColor" />
                <span>{commentHeat}</span>
              </button>
            </div>
            <p className="text-sm text-gray-100 leading-relaxed">
              This {item.name} cover and gradient username automatically wrap your replies in Discussions.
            </p>
          </div>
          <p className="text-center text-xs text-gray-400 font-semibold">
            Click the Flame reaction to test live comment heat
          </p>
        </div>
      );
    }

    // 7. CHAT ICONS
    if (item.slotTitle === 'Chat Icons') {
      return (
        <div className="w-full max-w-md mx-auto rounded-2xl bg-[#1a1e28] p-4 space-y-3 shadow-2xl">
          <span className="text-xs font-bold uppercase tracking-wider text-gray-400 block">
            Chat Bar Tile Preview
          </span>
          <div
            className="flex items-center justify-between p-3 rounded-xl border bg-[#232836]"
            style={{ borderColor: rarity.border }}
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="relative shrink-0">
                <img
                  src={sampleAvatar}
                  alt={displayName}
                  referrerPolicy="no-referrer"
                  className="w-11 h-11 rounded-lg object-cover border-2"
                  style={{ borderColor: rarity.color }}
                />
                <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-500 border-2 border-[#1a1e28]" />
              </div>
              <div className="flex items-center gap-2 min-w-0">
                <span className="text-sm font-black text-white truncate">{displayName}</span>
                <ChatIconBadge kind={item.chatIconKind || 'star-clover'} size={12} />
              </div>
            </div>
            <span className="px-2.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[10px] font-black uppercase">
              Online
            </span>
          </div>
        </div>
      );
    }

    // 8. ARCADE ITEMS
    if (item.slotTitle === 'Arcade Items') {
      const mult = (96 / arcadeRollChance).toFixed(2);
      return (
        <div
          className="w-full max-w-xl mx-auto rounded-2xl border-2 p-4 space-y-4 shadow-2xl"
          style={{ borderColor: rarity.border, background: rarity.cardBg }}
        >
          <div className="max-w-xs mx-auto group">
            <ArcadeTcgCardPreview item={item} size="lg" />
          </div>

          <div className="rounded-xl bg-[#1a1e28]/90 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span
                className="text-xs font-black uppercase tracking-wider flex items-center gap-1.5"
                style={{ color: rarity.color }}
              >
                <Target size={15} /> Live Wild Hunt Odds Test
              </span>
              <span className="px-2.5 py-0.5 rounded bg-[#232836] text-xs font-black text-emerald-400 tabular-nums">
                x{mult}
              </span>
            </div>
            <input
              type="range"
              min={10}
              max={90}
              value={arcadeRollChance}
              onChange={(e) => setArcadeRollChance(Number(e.target.value))}
              aria-label="Test Arcade Win Chance"
              className="w-full accent-[#fb8a55] cursor-pointer"
            />
            <div className="flex items-center justify-between text-xs font-bold text-gray-300 tabular-nums">
              <span>Win Chance: {arcadeRollChance}%</span>
              <span>{rolledResult !== null ? `Last Roll: ${rolledResult}` : item.arcadeStat}</span>
            </div>
            <button
              type="button"
              onClick={() => setRolledResult(Math.floor(Math.random() * 100) + 1)}
              className="w-full py-2.5 rounded-lg font-black text-xs uppercase tracking-wider text-[#14161e] transition-opacity hover:opacity-90 cursor-pointer whitespace-nowrap"
              style={{ background: rarity.accentGradient }}
            >
              Test Arcade Roll
            </button>
          </div>
        </div>
      );
    }

    // 9. PETS
    if (item.slotTitle === 'Pets') {
      return (
        <div
          className="w-full max-w-md mx-auto rounded-2xl border-2 overflow-hidden shadow-2xl"
          style={{ borderColor: rarity.border, background: rarity.cardBg, boxShadow: rarity.glow }}
        >
          <div className="relative h-64 overflow-hidden">
            <img
              src={item.previewImage}
              alt={item.name}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <div
              className="absolute inset-0"
              style={{ background: 'linear-gradient(180deg, transparent 35%, rgba(21,24,32,0.95) 100%)' }}
            />
            <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between gap-2">
              <div>
                <span className="text-base font-black text-white uppercase block">{item.name}</span>
                {item.petStat && (
                  <span className="text-xs font-black uppercase tracking-wider" style={{ color: rarity.color }}>
                    {item.petStat}
                  </span>
                )}
              </div>
              <Heart size={20} style={{ color: rarity.color }} fill="currentColor" />
            </div>
          </div>
        </div>
      );
    }

    // 10. PROFILE BACKGROUND
    return (
      <div
        className="relative w-full max-w-xl mx-auto h-64 rounded-2xl border-2 overflow-hidden flex items-center justify-center p-6 shadow-2xl"
        style={{ borderColor: rarity.border, boxShadow: rarity.glow }}
      >
        <img
          src={item.previewImage}
          alt={item.name}
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-75"
        />
        <div
          className="absolute inset-0"
          style={{ background: `linear-gradient(155deg, ${rarity.bg}, rgba(21,24,32,0.85))` }}
        />
        <div className="relative z-10 text-center space-y-2">
          <span
            className={`inline-block px-3 py-1 rounded text-xs font-black uppercase tracking-wider ${rarity.badge}`}
            style={isStar ? { background: PRIDE_RAINBOW_GRADIENT } : undefined}
          >
            {item.previewTag}
          </span>
          <h2 className="text-xl font-black text-white uppercase tracking-tight">{item.name}</h2>
        </div>
      </div>
    );
  };

  const showcaseCardContent = (
    <>
      {rarity.fiberOverlay && (
        <div
          className="absolute inset-0 pointer-events-none opacity-80"
          style={{ backgroundImage: rarity.fiberOverlay }}
        />
      )}

      {/* Upper 2-Column Showcase Split */}
      <div className="relative z-10 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
        <div className="md:col-span-6 lg:col-span-7 flex items-center justify-center min-h-[260px]">
          {renderInteractiveStage()}
        </div>

        <div className="md:col-span-6 lg:col-span-5 space-y-5 bg-[#1a1e28]/90 backdrop-blur-md rounded-2xl p-5 shadow-2xl">
          <div>
            <span
              className="text-xs font-black uppercase tracking-wider inline-flex items-center gap-1"
              style={{ color: isStar ? '#f9a8d4' : rarity.color }}
            >
              {isStar && <Sparkles size={12} />}
              LuciStyle Showcase · {rarity.label}
            </span>
            <h1 className="text-xl md:text-2xl font-black text-white tracking-tight mt-1">
              {item.name}
            </h1>
            <p className="text-xs md:text-sm text-gray-300 leading-relaxed mt-2">{item.utility}</p>
          </div>

          <div className="flex flex-wrap gap-2">
            {item.tags.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => navigate(`/lucistyle?tag=${encodeURIComponent(tag)}`)}
                className="px-3 py-1.5 rounded-lg bg-[#232836] hover:bg-[#fb8a55] text-xs font-bold uppercase tracking-wider text-gray-200 hover:text-[#14161e] transition-colors cursor-pointer whitespace-nowrap"
              >
                #{tag}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-3 pt-2 border-t border-white/10">
            <div className="p-3 rounded-xl bg-[#232836]">
              <span className="block text-[10px] font-bold uppercase tracking-wider text-gray-400">
                Price
              </span>
              <span className="mt-1 flex items-center gap-1.5 text-base font-black text-[#fb8a55] tabular-nums">
                <Coins size={16} /> {item.cost} LSC
              </span>
            </div>
            <div className="p-3 rounded-xl bg-[#232836]">
              <span className="block text-[10px] font-bold uppercase tracking-wider text-gray-400">
                Active Creators
              </span>
              <span className="mt-1 flex items-center gap-1.5 text-base font-black text-white tabular-nums">
                <Share2 size={15} style={{ color: rarity.color }} /> {item.shares.toLocaleString()}
              </span>
            </div>
          </div>

          <div className="space-y-2">
            <button
              type="button"
              onClick={() => toggleEquip(item.id)}
              className={`w-full py-3 rounded-xl text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer whitespace-nowrap ${
                isEquipped ? 'bg-emerald-500/20 text-emerald-300' : 'text-[#14161e] shadow-xl hover:opacity-90'
              }`}
              style={!isEquipped ? { background: rarity.accentGradient } : undefined}
            >
              {isEquipped ? (
                <>
                  <Check size={15} />
                  <span>Equipped on Your Profile</span>
                </>
              ) : (
                <>
                  <Sparkles size={15} />
                  <span>Equip {item.slotTitle}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => navigate(`/profile/${username}`)}
              className="w-full py-2.5 rounded-xl bg-[#232836] hover:bg-[#2d3344] text-xs font-bold uppercase tracking-wider text-gray-200 hover:text-white flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>Preview Live on @{username}</span>
              <ExternalLink size={12} />
            </button>
          </div>
        </div>
      </div>

      {/* Lower Marketplace Split: SELL & SOLD */}
      <div className="relative z-10 mt-6 pt-6 border-t border-white/10 space-y-3">
        {marketNotice && (
          <div className="px-4 py-2.5 rounded-xl bg-emerald-500/15 text-xs font-bold text-emerald-200 flex items-center gap-2">
            <Check size={14} className="shrink-0" />
            <span>{marketNotice}</span>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* SELL COLUMN */}
          <div className="rounded-2xl bg-[#1a1e28]/90 p-5 flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-white/10">
              <div className="flex items-center gap-2">
                <Tag size={15} style={{ color: rarity.color }} />
                <h2 className="text-xs font-black uppercase tracking-wider text-white">Sell</h2>
                <span className="text-xs font-bold text-gray-400 tabular-nums">
                  ({sellListings.length} active)
                </span>
              </div>
              <span className="text-xs font-black text-[#fb8a55] tabular-nums">
                Floor {floorSellPrice} LSC
              </span>
            </div>

            <form onSubmit={handleCreateSellListing} className="flex items-center gap-2">
              <div className="flex-1 flex items-center gap-2 bg-[#232836] rounded-xl px-3 py-2">
                <Coins size={14} className="text-[#fb8a55] shrink-0" />
                <input
                  type="number"
                  min={10}
                  step={5}
                  value={askPrice}
                  onChange={(e) => setAskPrice(e.target.value)}
                  aria-label="Asking LSC Price"
                  className="w-full bg-transparent text-xs font-black text-white tabular-nums outline-none"
                />
                <span className="text-xs font-bold text-gray-400 shrink-0">LSC</span>
              </div>
              <button
                type="submit"
                className="px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider text-[#14161e] cursor-pointer whitespace-nowrap hover:opacity-90 transition-opacity"
                style={{ background: rarity.accentGradient }}
              >
                Sell Item
              </button>
            </form>

            <div className="space-y-2 max-h-[210px] overflow-y-auto pr-0.5">
              {sellListings.map((listing) => (
                <div
                  key={listing.id}
                  className="flex items-center justify-between gap-2 rounded-xl bg-[#232836] px-3.5 py-2.5"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-xs font-black text-white truncate">
                      <span className="truncate">{listing.seller}</span>
                      <span className="text-xs font-bold text-gray-400 tabular-nums">{listing.edition}</span>
                    </div>
                    <span className="text-[11px] text-gray-400 font-semibold">{listing.listedAt}</span>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-xs font-black text-[#fb8a55] tabular-nums">
                      {listing.price} LSC
                    </span>
                    {listing.isMine ? (
                      <button
                        type="button"
                        onClick={() => handleCancelListing(listing.id)}
                        className="px-3 py-1.5 rounded-lg bg-red-500/20 text-red-200 text-xs font-bold hover:bg-red-500/30 cursor-pointer flex items-center gap-1 whitespace-nowrap"
                        title="Remove Listing"
                      >
                        <Trash2 size={12} />
                        <span>Cancel</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleBuyListing(listing)}
                        className="px-3.5 py-1.5 rounded-lg bg-[#fb8a55] hover:bg-[#ffa070] text-[#14161e] text-xs font-black uppercase tracking-wider transition-colors cursor-pointer whitespace-nowrap"
                      >
                        Buy
                      </button>
                    )}
                  </div>
                </div>
              ))}
              {sellListings.length === 0 && (
                <p className="py-6 text-center text-xs text-gray-400 font-semibold">
                  No active sell listings right now.
                </p>
              )}
            </div>
          </div>

          {/* SOLD COLUMN */}
          <div className="rounded-2xl bg-[#1a1e28]/90 p-5 flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-white/10">
              <div className="flex items-center gap-2">
                <History size={15} className="text-emerald-400" />
                <h2 className="text-xs font-black uppercase tracking-wider text-white">Sold</h2>
                <span className="text-xs font-bold text-gray-400 tabular-nums">
                  ({soldHistory.length} recent)
                </span>
              </div>
              <span className="text-xs font-black text-emerald-400 tabular-nums">
                Last {lastSoldPrice} LSC
              </span>
            </div>

            <div className="space-y-2 max-h-[258px] overflow-y-auto pr-0.5">
              {soldHistory.map((entry) => (
                <div
                  key={entry.id}
                  className="flex items-center justify-between gap-2 rounded-xl bg-[#232836] px-3.5 py-2.5"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-white truncate">
                      <span className="text-emerald-300 truncate">{entry.buyer}</span>
                      <span className="text-gray-400 text-[11px]">from</span>
                      <span className="text-gray-200 truncate">{entry.seller}</span>
                    </div>
                    <span className="text-[11px] text-gray-400 font-semibold">{entry.soldAt}</span>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-xs font-black text-emerald-400 tabular-nums">
                      {entry.price} LSC
                    </span>
                    <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-[10px] font-black uppercase text-emerald-300">
                      Sold
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );

  return (
    <div className="w-full min-h-full bg-[#151820] flex flex-col pb-24">
      {/* Top Breadcrumb Header */}
      <div className="px-4 md:px-8 h-14 flex flex-wrap items-center justify-between gap-3 bg-[#1a1e28]/95 sticky top-0 z-40 shadow-sm">
        <button
          type="button"
          onClick={() => navigate('/lucistyle')}
          className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-[#232836] hover:bg-[#2d3344] text-xs font-bold uppercase tracking-wider text-white transition-colors cursor-pointer whitespace-nowrap"
        >
          <ArrowLeft size={15} />
          <span>Back to LuciStyle</span>
        </button>

        <div className="flex items-center gap-2 text-xs font-bold">
          <span
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-black uppercase tracking-wider"
            style={{
              color: isStar ? '#f9a8d4' : rarity.color,
              backgroundColor: rarity.bg,
            }}
          >
            <TypeIcon size={13} /> {item.slotTitle}
          </span>
          <span
            className={`px-2.5 py-1 rounded-lg text-xs font-black uppercase tracking-wider inline-flex items-center gap-1 ${rarity.badge}`}
            style={isStar ? { background: PRIDE_RAINBOW_GRADIENT, color: '#ffffff' } : undefined}
          >
            {isStar && <Sparkles size={11} />}
            <span>{rarity.label}</span>
          </span>
        </div>
      </div>

      <div className="max-w-[1440px] w-full mx-auto p-4 md:p-8 space-y-10">
        {isStar ? (
          <div className="rounded-2xl p-[2px]" style={{ background: PRIDE_RAINBOW_GRADIENT, boxShadow: rarity.glow }}>
            <div className="relative rounded-[14px] p-5 md:p-8 overflow-hidden" style={{ background: rarity.cardBg }}>
              {showcaseCardContent}
            </div>
          </div>
        ) : (
          <div
            className="relative rounded-2xl border-2 p-5 md:p-8 overflow-hidden"
            style={{
              borderColor: rarity.border,
              background: rarity.cardBg,
              boxShadow: rarity.glow,
            }}
          >
            {showcaseCardContent}
          </div>
        )}

        {/* Section 1: Similar Customizations */}
        {relatedItems.length > 0 && (
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-sm font-black uppercase tracking-wider text-white">
                More {item.group === 'arcade' ? 'Arcade & Pet' : 'Profile Element'} Customizations
              </h2>
              <button
                type="button"
                onClick={() => navigate('/lucistyle')}
                className="px-3.5 py-1.5 rounded-lg bg-[#232836] hover:bg-[#2d3344] text-xs font-bold text-gray-200 hover:text-white flex items-center gap-1 cursor-pointer whitespace-nowrap transition-colors"
              >
                <span>All Styles</span>
                <ArrowRight size={13} />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {relatedItems.slice(0, 3).map((rel) => (
                <LuciStyleLiveContainer
                  key={rel.id}
                  item={rel}
                  isEquipped={Boolean(equippedMapById[rel.id])}
                  onToggleEquip={toggleEquip}
                  onOpenShowcase={(nextId) => navigate(`/lucistyle/${nextId}`)}
                />
              ))}
            </div>
          </div>
        )}

        {/* Section 2: Arcade Floor Games */}
        <div className="space-y-4 pt-4">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-sm font-black uppercase tracking-wider text-white flex items-center gap-2">
              <Gamepad2 size={16} className="text-[#fb8a55]" />
              <span>Arcade Floor Games</span>
            </h2>
            <button
              type="button"
              onClick={() => navigate('/arcade')}
              className="px-3.5 py-1.5 rounded-lg bg-[#232836] hover:bg-[#fb8a55] text-xs font-bold text-[#fb8a55] hover:text-[#14161e] flex items-center gap-1 cursor-pointer whitespace-nowrap transition-colors"
            >
              <span>Open Arcade</span>
              <ArrowRight size={13} />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {featuredArcadeGames.map((game) => (
              <div
                key={game.id}
                onClick={() => navigate(`/arcade/${game.id}`)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => e.key === 'Enter' && navigate(`/arcade/${game.id}`)}
                className="bg-[#1a1e28] hover:bg-[#232836] rounded-2xl overflow-hidden group cursor-pointer flex flex-col h-full relative transition-colors"
              >
                <div className="aspect-[16/9] bg-[#151820] relative overflow-hidden">
                  <img
                    src={game.image}
                    alt={game.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover opacity-85 group-hover:scale-105 transition-all duration-500"
                  />
                  <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5 z-10 tabular-nums">
                    <span className="bg-[#fb8a55] text-[#14161e] text-[10px] font-black px-2 py-0.5 rounded uppercase">
                      {game.multiplier}
                    </span>
                    <span className="bg-[#151820]/85 text-gray-200 text-[10px] font-black px-2 py-0.5 rounded uppercase">
                      {game.unlockCost} LSC
                    </span>
                  </div>
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#151820]/50 opacity-0 group-hover:opacity-100 transition-all z-20">
                    <span className="bg-[#fb8a55] text-[#14161e] font-black px-4 py-1.5 rounded-lg text-xs uppercase flex items-center gap-1.5">
                      Play Now <ArrowRight size={12} />
                    </span>
                  </div>
                </div>

                <div className="p-4 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="text-xs font-black text-white uppercase tracking-wide leading-none truncate">
                      {game.title}
                    </h3>
                    <p className="text-[11px] text-gray-400 font-semibold mt-1 truncate">
                      {game.desc}
                    </p>
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-gray-300 bg-[#232836] px-2 py-0.5 rounded shrink-0">
                    {game.category}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
