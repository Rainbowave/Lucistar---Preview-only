import React from 'react';
import {
  Coins,
  Flame,
  Star,
  Sparkles,
  ArrowUpRight,
  Check,
  Share2,
  TrendingUp,
} from 'lucide-react';
import {
  LuciStyleUtility,
  PRIDE_RAINBOW_GRADIENT,
  RARITY_STYLES,
  SLOT_ICON_MAP,
} from '../utils/lucistyleData';
import { getShatterAvatar } from '../utils/shatterMedia';
import { UserBannerStrip } from './UserBannerStrip';
import { ChatIconBadge, ShapedAvatar } from './ShapedAvatar';

interface LuciStyleLiveContainerProps {
  item: LuciStyleUtility;
  isEquipped: boolean;
  onToggleEquip: (id: string) => void;
  onOpenShowcase: (id: string) => void;
}

export const ArcadeTcgCardPreview: React.FC<{
  item: LuciStyleUtility;
  size?: 'sm' | 'md' | 'lg';
  isEquipped?: boolean;
  onToggleEquip?: (id: string) => void;
  onOpenDetail?: (id: string) => void;
  showCardFooter?: boolean;
}> = ({
  item,
  size = 'md',
  isEquipped = false,
  onToggleEquip,
  onOpenDetail,
  showCardFooter = false,
}) => {
  const rarity = RARITY_STYLES[item.rarity];
  const heightCls =
    size === 'lg' ? 'h-72' : size === 'sm' ? 'h-40' : showCardFooter ? 'h-[268px]' : 'h-48';

  return (
    <div
      onClick={() => onOpenDetail?.(item.id)}
      role={onOpenDetail ? 'button' : undefined}
      tabIndex={onOpenDetail ? 0 : undefined}
      onKeyDown={(e) => onOpenDetail && e.key === 'Enter' && onOpenDetail(item.id)}
      className={`relative ${heightCls} w-full rounded-[12px] overflow-hidden bg-[#1a1e28] select-none flex flex-col transition-all duration-200 ${
        onOpenDetail ? 'cursor-pointer group hover:-translate-y-0.5' : ''
      }`}
    >
      <img
        src={item.previewImage}
        alt={item.name}
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[#151820] via-[#151820]/45 to-black/25 pointer-events-none" />

      <div className="relative z-10 p-3.5 flex items-center justify-end">
        <span
          className="px-2 py-0.5 rounded-[4px] bg-[#151820]/85 text-[9px] font-black uppercase tracking-wider"
          style={{ color: item.rarity === 'Star' ? '#f9a8d4' : rarity.color }}
        >
          {item.cardSeries || rarity.label}
        </span>
      </div>

      <div className="relative z-10 mt-auto p-3.5 space-y-2">
        <div>
          <h3 className="text-sm font-black text-white tracking-tight truncate">
            {item.name}
          </h3>
          <div className="flex items-center justify-between gap-2 text-[10px] text-gray-300 mt-0.5">
            <span className="truncate">{item.themeTag}</span>
            {item.arcadeStat && (
              <span className="font-bold text-[#fb8a55] shrink-0">{item.arcadeStat}</span>
            )}
          </div>
        </div>

        {showCardFooter && (
          <div className="pt-2 border-t border-white/10 flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1 text-[11px] font-black text-yellow-400 tabular-nums">
              <Coins size={12} />
              {item.cost} LSC
            </span>
            {onToggleEquip && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleEquip(item.id);
                }}
                className={`px-3 py-1.5 rounded-[5px] text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer inline-flex items-center gap-1 ${
                  isEquipped
                    ? 'bg-emerald-500 text-[#14161e]'
                    : 'bg-[#232836] hover:bg-[#fb8a55] text-white hover:text-[#14161e]'
                }`}
              >
                {isEquipped ? (
                  <>
                    <Check size={10} /> Equipped
                  </>
                ) : (
                  <span>Equip</span>
                )}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export const LuciStyleLiveContainer: React.FC<LuciStyleLiveContainerProps> = ({
  item,
  isEquipped,
  onToggleEquip,
  onOpenShowcase,
}) => {
  const rarity = RARITY_STYLES[item.rarity];
  const TypeIcon = SLOT_ICON_MAP[item.slotTitle] || Sparkles;
  const sampleAvatar = getShatterAvatar(item.id);
  const isStar = item.rarity === 'Star';

  const rarityBadgeEl = (
    <span
      className={`px-2 py-0.5 rounded-[4px] border text-[9px] font-black uppercase tracking-wider shrink-0 whitespace-nowrap inline-flex items-center gap-1 ${rarity.badge}`}
      style={
        isStar
          ? {
              background: PRIDE_RAINBOW_GRADIENT,
              borderColor: 'rgba(255,255,255,0.65)',
              color: '#ffffff',
              textShadow: '0 1px 3px rgba(0,0,0,0.75)',
            }
          : undefined
      }
    >
      {isStar && <Sparkles size={8} />}
      <span>{rarity.label}</span>
    </span>
  );

  const headerMeta = (
    <div className="relative z-10 flex items-center justify-between gap-2 mb-2.5">
      <span
        className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider min-w-0 truncate"
        style={{ color: isStar ? '#f9a8d4' : rarity.color }}
      >
        <TypeIcon size={12} className="shrink-0" />
        <span className="truncate">{item.slotTitle}</span>
      </span>
      {rarityBadgeEl}
    </div>
  );

  const detailFooter = (
    <div className="relative z-10 mt-auto pt-3 space-y-2.5">
      <div>
        <h3 className="text-[13px] font-black text-white uppercase tracking-tight leading-snug truncate">
          {item.name}
        </h3>
        <div className="flex items-center gap-2 text-[10px] text-gray-300/80 font-semibold mt-0.5">
          <span className="inline-flex items-center gap-1 tabular-nums">
            <Share2 size={10} style={{ color: rarity.color }} />
            {item.shares.toLocaleString()} active
          </span>
          <span aria-hidden="true">·</span>
          <span className="truncate">{item.themeTag}</span>
        </div>
      </div>

      <div className="pt-2.5 border-t border-white/10 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 shrink-0">
          <Coins size={13} className="text-yellow-400 shrink-0" />
          <span className="text-xs font-black text-yellow-400 tabular-nums whitespace-nowrap">
            {item.cost} LSC
          </span>
        </div>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleEquip(item.id);
          }}
          className={`px-3 py-1.5 rounded-[5px] text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer whitespace-nowrap shrink-0 ${
            isEquipped
              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/55'
              : 'text-black shadow-md hover:opacity-90'
          }`}
          style={!isEquipped ? { background: rarity.accentGradient } : undefined}
        >
          {isEquipped ? 'Equipped' : 'Equip'}
        </button>
      </div>
    </div>
  );

  const wrapRarityFrame = (inner: React.ReactNode, customPadding = 'p-3.5') => {
    if (isStar) {
      return (
        <div
          onClick={() => onOpenShowcase(item.id)}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === 'Enter' && onOpenShowcase(item.id)}
          className="relative rounded-[11px] p-[2px] cursor-pointer group transition-all duration-200 hover:-translate-y-0.5 flex flex-col min-h-[278px]"
          style={{
            background: PRIDE_RAINBOW_GRADIENT,
            boxShadow: rarity.glow,
          }}
        >
          <div
            className={`relative flex-1 flex flex-col rounded-[9px] overflow-hidden ${customPadding}`}
            style={{ background: rarity.cardBg }}
          >
            {/* Glossy Spectrum Highlight + Subtle White Star Sparkles */}
            <div
              className="absolute inset-0 pointer-events-none opacity-20"
              style={{ background: PRIDE_RAINBOW_GRADIENT }}
            />
            <span className="pointer-events-none absolute top-3 right-16 text-white/40 text-[10px]">✦</span>
            <span className="pointer-events-none absolute bottom-14 left-4 text-white/30 text-[8px]">✦</span>
            {inner}
          </div>
        </div>
      );
    }

    return (
      <div
        onClick={() => onOpenShowcase(item.id)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === 'Enter' && onOpenShowcase(item.id)}
        className={`relative flex flex-col rounded-[10px] border-2 overflow-hidden cursor-pointer group transition-all duration-200 hover:-translate-y-0.5 min-h-[278px] ${customPadding}`}
        style={{
          borderColor: rarity.border,
          background: rarity.cardBg,
          boxShadow: rarity.glow,
        }}
      >
        {rarity.fiberOverlay && (
          <div
            className="absolute inset-0 pointer-events-none opacity-80"
            style={{ backgroundImage: rarity.fiberOverlay }}
          />
        )}
        {inner}
      </div>
    );
  };

  // 1. PROFILE PICTURE EFFECT
  if (item.slotTitle === 'Profile Picture Effect') {
    return wrapRarityFrame(
      <>
        {headerMeta}
        <div className="relative z-10 my-auto flex items-center justify-center py-3">
          <div className="relative flex items-center justify-center">
            <ShapedAvatar
              src={sampleAvatar}
              alt={item.name}
              shape="circle"
              effect={item.effectKind || 'starlight-sparks'}
              showMetricLoop={false}
              borderColor={rarity.color}
              className="w-20 h-20 group-hover:scale-105 transition-transform"
            />
            <span
              className="absolute -bottom-2 px-2 py-0.5 rounded-[4px] bg-black/85 border text-[8px] font-black uppercase tracking-wider"
              style={{ borderColor: rarity.border, color: rarity.color }}
            >
              {item.previewTag}
            </span>
          </div>
        </div>
        {detailFooter}
      </>
    );
  }

  // 2. LEVEL METRICS
  if (item.slotTitle === 'Level Metrics') {
    return wrapRarityFrame(
      <>
        {headerMeta}
        <div className="relative z-10 my-auto rounded-[8px] bg-black/60 border border-white/10 p-3 flex items-center gap-3">
          <div className="relative shrink-0">
            <ShapedAvatar
              src={sampleAvatar}
              alt={item.name}
              shape="square"
              metricPreset={item.metricPreset || 'star-spectrum'}
              progress={82}
              showEffect={false}
              className="w-14 h-14"
            />
            <span
              className="absolute -bottom-1.5 -right-1.5 px-1.5 py-0.5 rounded-[3px] text-[8px] font-black text-black tabular-nums shadow"
              style={{ background: rarity.accentGradient }}
            >
              LVL 65
            </span>
          </div>
          <div className="flex-1 min-w-0 space-y-1.5">
            <div className="flex items-center justify-between text-[10px] font-black">
              <span className="text-white flex items-center gap-1">
                <TrendingUp size={11} style={{ color: rarity.color }} /> XP Loop
              </span>
              <span style={{ color: rarity.color }} className="tabular-nums">
                82%
              </span>
            </div>
            <div className="h-2 w-full rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full rounded-full"
                style={{ width: '82%', background: rarity.accentGradient }}
              />
            </div>
            <span className="block text-[9px] text-gray-400 truncate">Gradient Loop + Crest</span>
          </div>
        </div>
        {detailFooter}
      </>
    );
  }

  // 3. PROFILE BANNER
  if (item.slotTitle === 'Profile Banner') {
    return wrapRarityFrame(
      <>
        <UserBannerStrip
          seed={item.id}
          bannerId={item.bannerId}
          heightClass="h-24"
          className="border-b border-white/15"
        >
          <div className="relative z-10 h-full p-3 flex flex-col justify-between">
            <div className="flex items-center justify-between gap-2">
              {rarityBadgeEl}
              <span className="px-2 py-0.5 rounded-[4px] bg-black/75 border border-white/10 text-[9px] font-black uppercase text-white">
                Profile Banner
              </span>
            </div>
            <div className="flex items-center gap-2">
              <img
                src={sampleAvatar}
                alt={item.name}
                referrerPolicy="no-referrer"
                className="w-7 h-7 rounded-[4px] object-cover border border-white/70 shadow"
              />
              <span className="text-[10px] font-black text-white drop-shadow truncate">
                {item.previewTag}
              </span>
            </div>
          </div>
        </UserBannerStrip>

        <div className="flex-1 flex flex-col p-3.5">
          <span
            className="text-[10px] font-black uppercase tracking-wider mb-1"
            style={{ color: isStar ? '#f9a8d4' : rarity.color }}
          >
            {item.slotTitle}
          </span>
          {detailFooter}
        </div>
      </>,
      'p-0'
    );
  }

  // 4. PROFILE CARD BANNER
  if (item.slotTitle === 'Profile Card Banner') {
    return wrapRarityFrame(
      <>
        <UserBannerStrip
          seed={item.id}
          bannerId={item.bannerId}
          heightClass="h-20"
          className="border-b border-white/15"
        >
          <div className="relative z-10 h-full p-2.5 flex items-start justify-between">
            {rarityBadgeEl}
            <span className="px-2 py-0.5 rounded-[4px] bg-black/75 border border-white/15 text-[9px] font-black uppercase text-white">
              Card Banner
            </span>
          </div>
        </UserBannerStrip>

        <div className="relative flex-1 flex flex-col px-3.5 pb-3.5 pt-5">
          <img
            src={sampleAvatar}
            alt={item.name}
            referrerPolicy="no-referrer"
            className="absolute -top-6 left-3.5 w-12 h-12 rounded-[5px] object-cover border-2 shadow-xl"
            style={{ borderColor: rarity.color }}
          />
          <div className="pl-14 flex items-center justify-between gap-1.5">
            <span className="text-xs font-black text-white truncate">Creative Soul</span>
            <span className="text-[10px] font-black tabular-nums shrink-0" style={{ color: rarity.color }}>
              ★ 4.8
            </span>
          </div>
          {detailFooter}
        </div>
      </>,
      'p-0'
    );
  }

  // 5. PROFILE HOVER BANNER
  if (item.slotTitle === 'Profile Hover Banner') {
    return wrapRarityFrame(
      <>
        {headerMeta}
        <div
          className="relative z-10 my-auto rounded-[8px] bg-black/70 border overflow-hidden group-hover:scale-[1.01] transition-transform"
          style={{ borderColor: `${rarity.color}66` }}
        >
          <UserBannerStrip seed={item.id} bannerId={item.bannerId} heightClass="h-12">
            <div className="relative z-10 h-full px-2.5 flex items-center justify-between">
              <span className="px-1.5 py-0.5 rounded bg-black/70 text-[8px] font-black uppercase text-white">
                Hover Preview
              </span>
            </div>
          </UserBannerStrip>
          <div className="p-2.5 flex items-center gap-2.5">
            <img
              src={sampleAvatar}
              alt={item.name}
              referrerPolicy="no-referrer"
              className="w-9 h-9 -mt-5 relative z-10 rounded-[5px] object-cover border-2 shrink-0"
              style={{ borderColor: rarity.color }}
            />
            <div className="min-w-0 flex-1 flex items-center justify-between">
              <span className="text-[11px] font-black text-white truncate">Creative Soul</span>
              <span className="inline-flex items-center gap-0.5 text-[9px] font-black text-yellow-300 tabular-nums shrink-0">
                <Star size={8} fill="currentColor" /> 4.8
              </span>
            </div>
          </div>
        </div>
        {detailFooter}
      </>
    );
  }

  // 6. PROFILE PICTURE SHAPE (heart, luckleaf, circle, hex)
  if (item.slotTitle === 'Profile Picture Shape') {
    return wrapRarityFrame(
      <>
        {headerMeta}
        <div className="relative z-10 my-auto flex flex-col items-center justify-center py-2 gap-1.5">
          <ShapedAvatar
            src={sampleAvatar}
            alt={item.name}
            shape={item.shapeKind || 'circle'}
            borderColor={rarity.color}
            showEffect={false}
            showMetricLoop={true}
            metricPreset={
              item.rarity === 'Gold'
                ? 'royal-gold'
                : item.rarity === 'Pink'
                  ? 'sakura-prism'
                  : item.rarity === 'Blue'
                    ? 'cobalt-loop'
                    : 'star-spectrum'
            }
            progress={88}
            className="w-20 h-20 group-hover:scale-105 transition-transform"
          />
          <span
            className="px-2 py-0.5 rounded-[4px] bg-black/75 border text-[8px] font-black uppercase tracking-widest"
            style={{ borderColor: rarity.border, color: rarity.color }}
          >
            {item.shapeKind || 'circle'} Mask
          </span>
        </div>
        {detailFooter}
      </>
    );
  }

  // 7. COMMENTS COVER
  if (item.slotTitle === 'Comments Cover') {
    return wrapRarityFrame(
      <>
        {headerMeta}
        <div
          className="relative z-10 my-auto rounded-[7px] bg-black/70 border p-3 space-y-2 overflow-hidden"
          style={{ borderColor: `${rarity.color}70` }}
        >
          <div
            className="absolute inset-x-0 top-0 h-[3px]"
            style={{ background: rarity.accentGradient }}
          />
          <div className="flex items-center justify-between gap-2 pt-0.5">
            <div className="flex items-center gap-2 min-w-0">
              <img
                src={sampleAvatar}
                alt={item.name}
                referrerPolicy="no-referrer"
                className="w-6 h-6 rounded-[4px] object-cover shrink-0 border"
                style={{ borderColor: rarity.color }}
              />
              <span
                className="text-[10px] font-black uppercase truncate bg-clip-text text-transparent"
                style={{ backgroundImage: rarity.accentGradient }}
              >
                @NeonCreator
              </span>
            </div>
            <span className="text-[9px] font-bold text-[#fb8a55] flex items-center gap-0.5 shrink-0 tabular-nums">
              <Flame size={10} fill="currentColor" /> 42
            </span>
          </div>
          <p className="text-[11px] text-gray-200 leading-snug line-clamp-2">
            Styled reply frame with custom border glow across post discussions!
          </p>
        </div>
        {detailFooter}
      </>
    );
  }

  // 8. PROFILE BACKGROUND
  if (item.slotTitle === 'Profile Background') {
    return wrapRarityFrame(
      <>
        <img
          src={item.previewImage}
          alt={item.name}
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-75 group-hover:scale-105 transition-transform duration-500"
        />
        <div
          className="absolute inset-0"
          style={{
            background: `linear-gradient(180deg, ${rarity.bg} 0%, rgba(7,9,15,0.62) 48%, rgba(7,9,15,0.96) 100%)`,
          }}
        />
        <div
          className="absolute inset-0 opacity-20 pointer-events-none"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(255,255,255,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.22) 1px, transparent 1px)',
            backgroundSize: '18px 18px',
          }}
        />
        {headerMeta}
        <div className="relative z-10 mt-auto pt-12 flex-1 flex flex-col">
          {detailFooter}
        </div>
      </>
    );
  }

  // 9. CHAT ICONS
  if (item.slotTitle === 'Chat Icons') {
    return wrapRarityFrame(
      <>
        {headerMeta}
        <div className="relative z-10 my-auto space-y-2">
          <div
            className="rounded-[7px] bg-black/75 border p-2.5 flex items-center justify-between gap-2"
            style={{ borderColor: `${rarity.color}55` }}
          >
            <div className="flex items-center gap-2 min-w-0">
              <img
                src={sampleAvatar}
                alt={item.name}
                referrerPolicy="no-referrer"
                className="w-8 h-8 rounded-[4px] object-cover border shrink-0"
                style={{ borderColor: rarity.color }}
              />
              <div className="flex items-center gap-1.5 min-w-0">
                <span className="text-[11px] font-black text-white truncate">Creative Soul</span>
                <ChatIconBadge kind={item.chatIconKind || 'star-clover'} size={10} />
              </div>
            </div>
            <span className="text-[8px] font-black uppercase text-emerald-400 shrink-0">
              Live Chat
            </span>
          </div>
        </div>
        {detailFooter}
      </>
    );
  }

  // 10. ARCADE ITEMS (Displays generated cyber-poster, volt-frame & legend-hud TCG cards)
  if (item.slotTitle === 'Arcade Items') {
    return wrapRarityFrame(
      <>
        {headerMeta}
        <div className="relative z-10 my-auto">
          <ArcadeTcgCardPreview item={item} size="sm" />
        </div>
        {detailFooter}
      </>
    );
  }

  // 11. PETS: Live Companion Pet showcase card
  return wrapRarityFrame(
    <>
      <img
        src={item.previewImage}
        alt={item.name}
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover opacity-80 group-hover:scale-105 transition-transform duration-500"
      />
      <div
        className="absolute inset-0"
        style={{
          background: `linear-gradient(180deg, rgba(6,8,14,0.35) 0%, ${rarity.bg} 45%, rgba(6,8,14,0.96) 90%)`,
        }}
      />
      {headerMeta}
      <div className="relative z-10 mt-auto pt-12 flex-1 flex flex-col">
        {item.petStat && (
          <span
            className="self-start inline-flex items-center gap-1 px-2 py-0.5 rounded-[4px] bg-black/80 border text-[9px] font-black uppercase tracking-wider mb-1.5"
            style={{ borderColor: rarity.border, color: isStar ? '#f9a8d4' : rarity.color }}
          >
            <Check size={10} /> {item.petStat}
          </span>
        )}
        <div className="flex items-center justify-between gap-1 -mb-1">
          <span className="text-[9px] font-bold uppercase tracking-wider text-gray-300">
            Companion Ready
          </span>
          <ArrowUpRight size={13} className="text-gray-300 group-hover:text-white shrink-0" />
        </div>
        {detailFooter}
      </div>
    </>
  );
};
