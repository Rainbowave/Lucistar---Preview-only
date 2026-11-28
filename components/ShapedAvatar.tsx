import React, { useId } from 'react';
import { Clover, Crown, Flame, Heart, Sparkles, Zap } from 'lucide-react';
import {
  AVATAR_FRAME_ARTWORKS,
  AvatarEffectKind,
  AvatarShapeKind,
  ChatIconKind,
  LevelMetricPreset,
  PRIDE_RAINBOW_GRADIENT,
} from '../utils/lucistyleData';
import { getShatterAvatar } from '../utils/shatterMedia';

const SHAPE_PATHS: Record<AvatarShapeKind, string> = {
  circle:
    'M 50,4 A 46,46 0 1,1 49.99,4 Z',
  square:
    'M 10,4 H 90 A 6,6 0 0,1 96,10 V 90 A 6,6 0 0,1 90,96 H 10 A 6,6 0 0,1 4,90 V 10 A 6,6 0 0,1 10,4 Z',
  hex:
    'M 50,3 L 92,26 L 92,74 L 50,97 L 8,74 L 8,26 Z',
  heart:
    'M 50,91 C 46,87 7,59 7,32 C 7,17 19,7 33,7 C 42,7 48,12 50,18 C 52,12 58,7 67,7 C 81,7 93,17 93,32 C 93,59 54,87 50,91 Z',
  luckleaf:
    // Smooth 4-leaf clover ("Luckleaf") silhouette in normalized 0..100 viewBox
    'M 50,18 C 44,4 22,5 20,24 C 19,35 28,44 38,47 C 24,44 7,49 7,67 C 7,83 25,92 39,81 C 44,77 48,70 50,62 C 52,70 56,77 61,81 C 75,92 93,83 93,67 C 93,49 76,44 62,47 C 72,44 81,35 80,24 C 78,5 56,4 50,18 Z',
};

function getFrameArtworkForEffect(effect: AvatarEffectKind | null): string | null {
  if (!effect) return null;
  if (effect === 'sakura-pulse') return AVATAR_FRAME_ARTWORKS.tactileFestive;
  if (effect === 'gold-orbit') return AVATAR_FRAME_ARTWORKS.obsidian3d;
  return AVATAR_FRAME_ARTWORKS.animeCel;
}

interface ShapedAvatarProps {
  src: string;
  alt: string;
  shape?: AvatarShapeKind;
  effect?: AvatarEffectKind | null;
  metricPreset?: LevelMetricPreset | null;
  progress?: number; // 0..100
  borderColor?: string;
  className?: string;
  fallbackSeed?: string;
  showEffect?: boolean;
  showMetricLoop?: boolean;
}

export const ShapedAvatar: React.FC<ShapedAvatarProps> = ({
  src,
  alt,
  shape = 'circle',
  effect = null,
  metricPreset = null,
  progress = 82,
  borderColor = '#38bdf8',
  className = 'w-16 h-16',
  fallbackSeed = 'user',
  showEffect = true,
  showMetricLoop = true,
}) => {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const clipId = `avatar-clip-${uid}`;
  const gradId = `avatar-grad-${uid}`;
  const pathD = SHAPE_PATHS[shape] || SHAPE_PATHS.circle;

  const getGradientStops = () => {
    if (metricPreset === 'cobalt-loop') {
      return ['#7dd3fc', '#38bdf8', '#0ea5e9', '#6366f1'];
    }
    if (metricPreset === 'sakura-prism') {
      return ['#f9a8d4', '#f472b6', '#c084fc', '#fb7185'];
    }
    if (metricPreset === 'royal-gold') {
      return ['#fef08a', '#fbbf24', '#f59e0b', '#fb8a55'];
    }
    // Full 6-color LGBT Pride spectrum default / star-spectrum
    return ['#ff3b30', '#ff9500', '#ffd60a', '#34c759', '#0a84ff', '#bf5af2'];
  };

  const stops = getGradientStops();
  const frameArtwork = showEffect ? getFrameArtworkForEffect(effect) : null;
  const effectColor =
    effect === 'sakura-pulse'
      ? '#fb8a55'
      : effect === 'gold-orbit'
        ? '#fbbf24'
        : effect === 'cyber-ring'
          ? '#38bdf8'
          : effect === 'starlight-sparks'
            ? '#bf5af2'
            : borderColor;

  const progressOffset = Math.max(0, Math.min(100, 100 - progress));

  return (
    <div className={`relative inline-flex items-center justify-center shrink-0 ${className}`}>
      {/* Equipped Multi-Style AI Frame (Tactile Stitched / 2D Anime Cel / 3D Obsidian Gold) */}
      {frameArtwork && (
        <>
          <div
            className="absolute -inset-1 rounded-[22px] blur-md opacity-45 pointer-events-none"
            style={{
              background:
                effect === 'starlight-sparks' || effect === 'prism-halo'
                  ? PRIDE_RAINBOW_GRADIENT
                  : `radial-gradient(circle, ${effectColor}88 0%, transparent 72%)`,
            }}
            aria-hidden="true"
          />
          <div className="absolute inset-0 rounded-[20px] overflow-hidden shadow-2xl pointer-events-none z-0">
            <img
              src={frameArtwork}
              alt=""
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
        </>
      )}

      {/* Main SVG ClipPath Avatar + Border + Optional Level Metric Loop */}
      <svg
        viewBox="0 0 100 100"
        className={`relative z-10 overflow-visible transition-transform duration-300 ${
          frameArtwork ? 'w-[66%] h-[66%]' : 'w-full h-full'
        }`}
      >
        <defs>
          <clipPath id={clipId}>
            <path d={pathD} />
          </clipPath>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
            {stops.map((stopColor, idx) => (
              <stop
                key={idx}
                offset={`${Math.round((idx / Math.max(1, stops.length - 1)) * 100)}%`}
                stopColor={stopColor}
              />
            ))}
          </linearGradient>
        </defs>

        {/* Subtle dark plate behind transparent regions */}
        <path d={pathD} fill="#080a10" />

        {/* Clipped Portrait */}
        <image
          href={src || getShatterAvatar(fallbackSeed)}
          x="0"
          y="0"
          width="100"
          height="100"
          preserveAspectRatio="xMidYMid slice"
          clipPath={`url(#${clipId})`}
        >
          <title>{alt}</title>
        </image>

        {/* Crisp Shape Outline Track */}
        <path
          d={pathD}
          fill="none"
          stroke={showMetricLoop ? 'rgba(255,255,255,0.18)' : borderColor}
          strokeWidth={showMetricLoop ? '3.4' : '3.8'}
          strokeLinejoin="round"
        />

        {/* Equipped Level Metric Progress Stroke Following Exact Avatar Shape */}
        {showMetricLoop && (
          <path
            d={pathD}
            pathLength={100}
            fill="none"
            stroke={`url(#${gradId})`}
            strokeWidth="4.4"
            strokeDasharray="100"
            strokeDashoffset={progressOffset}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="transition-all duration-500"
          />
        )}
      </svg>
    </div>
  );
};

interface ChatIconBadgeProps {
  kind?: ChatIconKind | null;
  size?: number;
  className?: string;
}

export const ChatIconBadge: React.FC<ChatIconBadgeProps> = ({
  kind = 'star-clover',
  size = 11,
  className = '',
}) => {
  if (!kind) return null;

  if (kind === 'gold-flame') {
    return (
      <span
        className={`inline-flex items-center justify-center w-4 h-4 rounded-[3px] bg-amber-500/20 border border-amber-400/60 text-amber-300 shrink-0 ${className}`}
        title="Imperial Chat Emblem"
      >
        <Flame size={size} fill="currentColor" />
      </span>
    );
  }
  if (kind === 'pink-heart') {
    return (
      <span
        className={`inline-flex items-center justify-center w-4 h-4 rounded-[3px] bg-pink-500/20 border border-pink-400/60 text-pink-300 shrink-0 ${className}`}
        title="Velvet Heart Chat Sigil"
      >
        <Heart size={size} fill="currentColor" />
      </span>
    );
  }
  if (kind === 'muse-crown') {
    return (
      <span
        className={`inline-flex items-center justify-center w-4 h-4 rounded-[3px] bg-purple-500/20 border border-purple-400/60 text-purple-300 shrink-0 ${className}`}
        title="Muse Crown Chat Badge"
      >
        <Crown size={size} fill="currentColor" />
      </span>
    );
  }
  if (kind === 'spark-bolt') {
    return (
      <span
        className={`inline-flex items-center justify-center w-4 h-4 rounded-[3px] bg-sky-500/20 border border-sky-400/60 text-sky-300 shrink-0 ${className}`}
        title="Voltage Chat Badge"
      >
        <Zap size={size} fill="currentColor" />
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center justify-center w-4 h-4 rounded-[3px] border border-white/50 text-white shrink-0 shadow-sm ${className}`}
      style={{ background: PRIDE_RAINBOW_GRADIENT }}
      title="Prism Sparkle Chat Badge"
    >
      {kind === 'star-clover' ? <Sparkles size={size} /> : <Clover size={size} />}
    </span>
  );
};
