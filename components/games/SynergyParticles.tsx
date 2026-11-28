import React from 'react';

export type SynergyRarityTier = 'Common' | 'Rare' | 'Epic' | 'Legendary' | 'Star';

interface SynergyParticlesProps {
  primaryColor?: string;
  secondaryColor?: string;
  tertiaryColor?: string;
  rarity?: SynergyRarityTier;
  density?: 'card' | 'compact';
}

const RARITY_COLOR_TRIADS: Record<SynergyRarityTier, [string, string, string]> = {
  Common: ['#38bdf8', '#3b82f6', '#60a5fa'],
  Rare: ['#f472b6', '#ec4899', '#fb7185'],
  Epic: ['#c084fc', '#a855f7', '#8b5cf6'],
  Legendary: ['#fbbf24', '#f59e0b', '#fde047'],
  Star: ['#758bfd', '#ec4899', '#ff875c'],
};

const CARD_PARTICLES = [
  { left: '8%', bottom: '12%', dx: '-10px', dur: '2.1s', delay: '0s', size: 5, shape: 'diamond' },
  { left: '16%', bottom: '20%', dx: '12px', dur: '2.6s', delay: '0.4s', size: 4, shape: 'dot' },
  { left: '28%', bottom: '10%', dx: '-6px', dur: '2.3s', delay: '0.8s', size: 6, shape: 'spark' },
  { left: '42%', bottom: '16%', dx: '14px', dur: '2.0s', delay: '0.2s', size: 4, shape: 'dot' },
  { left: '56%', bottom: '8%', dx: '-12px', dur: '2.5s', delay: '1.1s', size: 5, shape: 'diamond' },
  { left: '70%', bottom: '18%', dx: '8px', dur: '2.2s', delay: '0.6s', size: 6, shape: 'spark' },
  { left: '82%', bottom: '12%', dx: '-8px', dur: '2.7s', delay: '1.3s', size: 4, shape: 'dot' },
  { left: '91%', bottom: '22%', dx: '6px', dur: '1.9s', delay: '0.3s', size: 5, shape: 'diamond' },
];

const COMPACT_PARTICLES = [
  { left: '14%', bottom: '15%', dx: '-6px', dur: '1.9s', delay: '0s', size: 4, shape: 'spark' },
  { left: '48%', bottom: '10%', dx: '8px', dur: '2.2s', delay: '0.5s', size: 3.5, shape: 'dot' },
  { left: '82%', bottom: '18%', dx: '-5px', dur: '2.0s', delay: '0.9s', size: 4, shape: 'diamond' },
];

export const SynergyParticles: React.FC<SynergyParticlesProps> = ({
  primaryColor,
  secondaryColor,
  tertiaryColor,
  rarity,
  density = 'card',
}) => {
  const triad = rarity ? RARITY_COLOR_TRIADS[rarity] : undefined;
  const c1 = primaryColor || triad?.[0] || '#fbbf24';
  const c2 = secondaryColor || triad?.[1] || '#fb8a55';
  const c3 = tertiaryColor || triad?.[2] || c1;
  const items = density === 'compact' ? COMPACT_PARTICLES : CARD_PARTICLES;

  return (
    <div
      className="absolute inset-0 pointer-events-none overflow-hidden z-0 motion-reduce:hidden"
      aria-hidden="true"
    >
      <div
        className="absolute -inset-x-6 -bottom-6 h-20 blur-xl opacity-25"
        style={{
          background: `radial-gradient(circle at 50% 100%, ${c1}, ${c2}, ${c3}, transparent 75%)`,
        }}
      />

      {items.map((p, idx) => {
        const particleColor = idx % 3 === 0 ? c1 : idx % 3 === 1 ? c2 : c3;
        const customVars = {
          left: p.left,
          bottom: p.bottom,
          '--px': p.dx,
          '--pdur': p.dur,
          '--pdelay': p.delay,
        } as React.CSSProperties;

        return (
          <span
            key={idx}
            style={customVars}
            className="absolute animate-synergy-particle"
          >
            {p.shape === 'diamond' ? (
              <svg width={p.size * 2} height={p.size * 2} viewBox="0 0 12 12" fill="none">
                <polygon points="6,1 11,6 6,11 1,6" fill={particleColor} />
              </svg>
            ) : p.shape === 'spark' ? (
              <svg width={p.size * 2} height={p.size * 2} viewBox="0 0 12 12" fill="none">
                <path
                  d="M6 0L7.4 4.6L12 6L7.4 7.4L6 12L4.6 7.4L0 6L4.6 4.6L6 0Z"
                  fill={particleColor}
                />
              </svg>
            ) : (
              <span
                className="block rounded-full"
                style={{
                  width: `${p.size}px`,
                  height: `${p.size}px`,
                  backgroundColor: particleColor,
                  boxShadow: `0 0 8px ${particleColor}`,
                }}
              />
            )}
          </span>
        );
      })}
    </div>
  );
};
