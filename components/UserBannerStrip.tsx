import React, { useState, useEffect } from 'react';

export interface UserBannerTheme {
  id: string;
  name: string;
  accent: string;
  imageUrl: string;
  bgGradient: string;
  renderArt: () => React.ReactNode;
}

export const USER_BANNERS: UserBannerTheme[] = [
  {
    id: 'rainbow-dragon',
    name: 'Rainbow Wings',
    accent: '#fbbf24',
    imageUrl: '/assets/banners/banner_1.jpg',
    bgGradient: 'linear-gradient(120deg, #fff1f2 0%, #fef9c3 50%, #ecfeff 100%)',
    renderArt: () => (
      <svg viewBox="0 0 400 84" preserveAspectRatio="none" className="w-full h-full">
        <path d="M-20,76 Q190,-10 420,76" fill="none" stroke="#ef4444" strokeWidth="14" opacity="0.9" />
        <path d="M-20,82 Q190,-2 420,82" fill="none" stroke="#f97316" strokeWidth="12" opacity="0.9" />
        <path d="M-20,88 Q190,6 420,88" fill="none" stroke="#facc15" strokeWidth="12" opacity="0.92" />
        <path d="M-20,94 Q190,14 420,94" fill="none" stroke="#22c55e" strokeWidth="12" opacity="0.9" />
        <path d="M-20,100 Q190,22 420,100" fill="none" stroke="#3b82f6" strokeWidth="12" opacity="0.9" />
      </svg>
    ),
  },
  {
    id: 'pastel-waterfall',
    name: 'Prism Grove',
    accent: '#34d399',
    imageUrl: '/assets/banners/banner_2.jpg',
    bgGradient: 'linear-gradient(125deg, #fb7185 0%, #fde68a 50%, #5eead4 100%)',
    renderArt: () => (
      <svg viewBox="0 0 400 84" preserveAspectRatio="none" className="w-full h-full">
        <rect width="400" height="84" fill="#a7f3d0" opacity="0.35" />
        <path d="M0,28 Q120,48 240,22 T400,32 L400,84 L0,84 Z" fill="#34d399" opacity="0.55" />
      </svg>
    ),
  },
  {
    id: 'music-wave',
    name: 'Synth Staff',
    accent: '#a78bfa',
    imageUrl: '/assets/banners/banner_3.jpg',
    bgGradient: 'linear-gradient(125deg, #fce7f3 0%, #ede9fe 52%, #dbeafe 100%)',
    renderArt: () => (
      <svg viewBox="0 0 400 84" preserveAspectRatio="none" className="w-full h-full">
        <path d="M0,34 Q100,12 200,38 T400,32" fill="none" stroke="#8b5cf6" strokeWidth="6" opacity="0.32" />
        <path d="M0,54 Q100,32 200,58 T400,52" fill="none" stroke="#ec4899" strokeWidth="5" opacity="0.28" />
      </svg>
    ),
  },
  {
    id: 'lightning-storm',
    name: 'Storm Volt',
    accent: '#38bdf8',
    imageUrl: '/assets/banners/banner_4.jpg',
    bgGradient: 'linear-gradient(115deg, #1b0b30 0%, #311052 45%, #0f172a 100%)',
    renderArt: () => (
      <svg viewBox="0 0 400 84" preserveAspectRatio="none" className="w-full h-full">
        <path d="M0,0 L400,0 L400,32 Q240,48 120,26 L0,34 Z" fill="#38bdf8" opacity="0.85" />
        <polygon points="72,22 54,48 68,48 56,74 88,42 73,42" fill="#facc15" />
        <polygon points="212,18 194,44 208,44 198,70 228,38 214,38" fill="#fbbf24" />
      </svg>
    ),
  },
  {
    id: 'cosmic-starburst',
    name: 'Starlight Crest',
    accent: '#22d3ee',
    imageUrl: '/assets/banners/banner_5.jpg',
    bgGradient: 'linear-gradient(120deg, #06b6d4 0%, #6366f1 55%, #ec4899 100%)',
    renderArt: () => (
      <svg viewBox="0 0 400 84" preserveAspectRatio="none" className="w-full h-full">
        <circle cx="84" cy="42" r="34" fill="#a5f3fc" opacity="0.45" />
        <path d="M320,0 Q268,42 325,84 L400,84 L400,0 Z" fill="#f43f5e" opacity="0.78" />
      </svg>
    ),
  },
  {
    id: 'comic-luv',
    name: 'Neon Pop',
    accent: '#ec4899',
    imageUrl: '/assets/banners/banner_6.jpg',
    bgGradient: 'linear-gradient(125deg, #09090b 0%, #831843 52%, #be185d 100%)',
    renderArt: () => (
      <svg viewBox="0 0 400 84" preserveAspectRatio="none" className="w-full h-full">
        <polygon points="0,0 165,0 115,84 0,84" fill="#09090b" />
        <path d="M120,84 L180,0 L400,0 L400,84 Z" fill="#db2777" opacity="0.85" />
      </svg>
    ),
  },
  {
    id: 'dragon-flame',
    name: 'Crimson Wyrm',
    accent: '#fb8a55',
    imageUrl: '/assets/banners/banner_7.jpg',
    bgGradient: 'linear-gradient(120deg, #450a0a 0%, #9a3412 52%, #1e1b4b 100%)',
    renderArt: () => (
      <svg viewBox="0 0 400 84" preserveAspectRatio="none" className="w-full h-full">
        <path d="M0,62 Q75,18 155,44 Q225,68 295,28 Q350,10 400,32 L400,84 L0,84 Z" fill="#dc2626" opacity="0.88" />
        <path d="M0,48 Q80,26 165,52 Q235,70 305,36" fill="none" stroke="#facc15" strokeWidth="10" strokeLinecap="round" opacity="0.9" />
      </svg>
    ),
  },
  {
    id: 'prism-spark',
    name: 'Apex Spark',
    accent: '#f472b6',
    imageUrl: '/assets/banners/banner_8.jpg',
    bgGradient: 'linear-gradient(120deg, #701a75 0%, #f59e0b 55%, #14b8a6 100%)',
    renderArt: () => (
      <svg viewBox="0 0 400 84" preserveAspectRatio="none" className="w-full h-full">
        <path d="M0,24 L180,46 L400,14 L400,66 L190,48 L0,84 Z" fill="#facc15" opacity="0.72" />
      </svg>
    ),
  },
  {
    id: 'toxic-volt',
    name: 'Cyber Surge',
    accent: '#a3e635',
    imageUrl: '/assets/banners/banner_9.jpg',
    bgGradient: 'linear-gradient(120deg, #064e3b 0%, #3f6212 52%, #09090b 100%)',
    renderArt: () => (
      <svg viewBox="0 0 400 84" preserveAspectRatio="none" className="w-full h-full">
        <polygon points="200,42 0,0 50,0" fill="#a3e635" opacity="0.85" />
        <polygon points="200,42 255,0 315,0" fill="#facc15" opacity="0.8" />
        <polygon points="200,42 300,84 400,84 400,58" fill="#a3e635" opacity="0.8" />
      </svg>
    ),
  },
];

export function getUserBannerTheme(seed: string = 'user', bannerId?: string): UserBannerTheme {
  if (bannerId) {
    const found = USER_BANNERS.find((b) => b.id === bannerId);
    if (found) return found;
  }
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return USER_BANNERS[hash % USER_BANNERS.length];
}

export function getUserBannerImageUrl(seed: string = 'user', bannerId?: string): string {
  return getUserBannerTheme(seed, bannerId).imageUrl;
}

interface UserBannerStripProps {
  seed?: string;
  bannerId?: string;
  heightClass?: string;
  className?: string;
  children?: React.ReactNode;
}

export const UserBannerStrip: React.FC<UserBannerStripProps> = ({
  seed = 'user',
  bannerId,
  heightClass = 'h-14',
  className = '',
  children,
}) => {
  const banner = getUserBannerTheme(seed, bannerId);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [banner.imageUrl]);

  return (
    <div
      className={`relative w-full overflow-hidden select-none ${heightClass} ${className}`}
      style={{ background: banner.bgGradient }}
      aria-label={`${banner.name} banner`}
    >
      {!imgError ? (
        <img
          src={banner.imageUrl}
          alt={banner.name}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none"
        />
      ) : (
        <div className="absolute inset-0 pointer-events-none">{banner.renderArt()}</div>
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/15 pointer-events-none" />
      {children}
    </div>
  );
};
