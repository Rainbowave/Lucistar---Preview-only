import React, { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Flame, Heart, Meh, Frown, ThumbsDown, Check, LucideIcon } from 'lucide-react';
import { haptics } from '../utils/haptics';

export type ReactionType = 'heat' | 'like' | 'natural' | 'upset' | 'dislike' | null;

export interface HeatReactionSliderProps {
  initialHeat?: number;
  initialReaction?: ReactionType;
  postId?: string | number;
  onReactionChange?: (reaction: ReactionType, newHeat: number) => void;
  size?: 'sm' | 'md' | 'lg';
  showCount?: boolean;
  className?: string;
}

interface ReactionDef {
  id: ReactionType;
  label: string;
  icon: LucideIcon;
  color: string;
  activeBg: string;
  activeBorder: string;
  activeText: string;
  glow: string;
  weight: number;
  desc: string;
}

export const REACTIONS: ReactionDef[] = [
  {
    id: 'heat',
    label: 'Heat',
    icon: Flame,
    color: 'text-orange-500',
    activeBg: 'bg-gradient-to-tr from-orange-600/30 to-red-500/20',
    activeBorder: 'border-orange-500/50',
    activeText: 'text-[#fb8a55]',
    glow: 'shadow-[0_0_15px_rgba(251, 138, 85,0.6)]',
    weight: 3,
    desc: 'Blazing Hot (+3)'
  },
  {
    id: 'like',
    label: 'Like',
    icon: Heart,
    color: 'text-pink-500',
    activeBg: 'bg-gradient-to-tr from-pink-600/30 to-rose-500/20',
    activeBorder: 'border-pink-500/50',
    activeText: 'text-pink-400',
    glow: 'shadow-[0_0_15px_rgba(244,63,94,0.6)]',
    weight: 1,
    desc: 'Sweet Love (+1)'
  },
  {
    id: 'natural',
    label: 'Natural',
    icon: Meh,
    color: 'text-amber-300',
    activeBg: 'bg-gradient-to-tr from-amber-500/20 to-yellow-500/15',
    activeBorder: 'border-amber-400/40',
    activeText: 'text-amber-300',
    glow: 'shadow-[0_0_15px_rgba(251,191,36,0.5)]',
    weight: 0,
    desc: 'Neutral / Natural (0)'
  },
  {
    id: 'upset',
    label: 'Upset',
    icon: Frown,
    color: 'text-amber-600',
    activeBg: 'bg-gradient-to-tr from-amber-700/30 to-orange-800/20',
    activeBorder: 'border-amber-600/50',
    activeText: 'text-amber-500',
    glow: 'shadow-[0_0_15px_rgba(217,119,6,0.6)]',
    weight: -1,
    desc: 'Upset / Shook (-1)'
  },
  {
    id: 'dislike',
    label: 'Dislike',
    icon: ThumbsDown,
    color: 'text-purple-400',
    activeBg: 'bg-gradient-to-tr from-purple-800/30 to-indigo-900/20',
    activeBorder: 'border-purple-500/50',
    activeText: 'text-purple-300',
    glow: 'shadow-[0_0_15px_rgba(168,85,247,0.6)]',
    weight: -2,
    desc: 'Cold Dislike (-2)'
  }
];

export const HeatReactionSlider: React.FC<HeatReactionSliderProps> = ({
  initialHeat = 0,
  initialReaction = null,
  postId,
  onReactionChange,
  size = 'md',
  showCount = true,
  className = ''
}) => {
  const [selectedReaction, setSelectedReaction] = useState<ReactionType>(initialReaction);
  const [heatCount, setHeatCount] = useState<number>(initialHeat);
  const [isSliderOpen, setIsSliderOpen] = useState(false);
  const [hoveredReaction, setHoveredReaction] = useState<ReactionType>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Sync when initial values change
  useEffect(() => {
    setHeatCount(initialHeat);
  }, [initialHeat]);

  // Click outside to close slider
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsSliderOpen(false);
      }
    };
    if (isSliderOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isSliderOpen]);

  const handleToggleSlider = (e: React.MouseEvent) => {
    e.stopPropagation();
    haptics.tap();
    setIsSliderOpen(prev => !prev);
  };

  const handleSelectReaction = (reaction: ReactionDef, e: React.MouseEvent) => {
    e.stopPropagation();
    
    let newReaction: ReactionType = reaction.id;
    let delta = reaction.weight;

    // If user clicked the already selected reaction, toggle it off
    if (selectedReaction === reaction.id) {
      newReaction = null;
      delta = -reaction.weight;
      haptics.unlike();
    } else if (selectedReaction) {
      // Find old reaction weight to calculate net change
      const prevDef = REACTIONS.find(r => r.id === selectedReaction);
      const prevWeight = prevDef ? prevDef.weight : 0;
      delta = reaction.weight - prevWeight;
      if (reaction.id === 'heat' || reaction.id === 'like') haptics.like();
      else if (reaction.id === 'upset' || reaction.id === 'dislike') haptics.dislike();
      else haptics.tap();
    } else {
      if (reaction.id === 'heat' || reaction.id === 'like') haptics.like();
      else if (reaction.id === 'upset' || reaction.id === 'dislike') haptics.dislike();
      else haptics.tap();
    }

    const updatedHeat = Math.max(0, heatCount + delta);
    setSelectedReaction(newReaction);
    setHeatCount(updatedHeat);
    setIsSliderOpen(false);

    if (onReactionChange) {
      onReactionChange(newReaction, updatedHeat);
    }
  };

  const activeDef = REACTIONS.find(r => r.id === selectedReaction);
  const TriggerIcon = activeDef ? activeDef.icon : Flame;

  const iconSizes = {
    sm: 18,
    md: 22,
    lg: 26
  };

  return (
    <div className={`relative inline-flex items-center ${className}`} ref={containerRef}>
      {/* Animated Reaction Slider */}
      <AnimatePresence>
        {isSliderOpen && (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.95 }}
            transition={{ type: 'spring', damping: 20, stiffness: 350 }}
            className="absolute bottom-full left-0 mb-3 z-50 flex items-center gap-1.5 p-1.5 bg-[#121316]/95 backdrop-blur-xl border border-white/15 rounded-full shadow-[0_10px_30px_rgba(0,0,0,0.8),0_0_20px_rgba(251, 138, 85,0.2)]"
            onClick={e => e.stopPropagation()}
          >
            {REACTIONS.map((r, index) => {
              const isSelected = selectedReaction === r.id;
              const isHovered = hoveredReaction === r.id;
              const IconComp = r.icon;

              return (
                <div key={r.id} className="relative group">
                  <motion.button
                    type="button"
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: index * 0.04, type: 'spring', stiffness: 400, damping: 20 }}
                    whileHover={{ scale: 1.25, y: -4 }}
                    whileTap={{ scale: 0.95 }}
                    onMouseEnter={() => setHoveredReaction(r.id)}
                    onMouseLeave={() => setHoveredReaction(null)}
                    onClick={e => handleSelectReaction(r, e)}
                    className={`relative p-2.5 rounded-full flex items-center justify-center transition-all ${
                      isSelected
                        ? `${r.activeBg} ${r.color} ${r.glow} border ${r.activeBorder}`
                        : 'bg-white/5 hover:bg-white/15 text-gray-300 hover:text-white border border-transparent'
                    }`}
                    title={r.desc}
                  >
                    <IconComp
                      size={20}
                      strokeWidth={isSelected ? 2.5 : 1.75}
                      fill={isSelected && (r.id === 'heat' || r.id === 'like') ? 'currentColor' : 'none'}
                      className={`transition-transform duration-200 ${isSelected ? r.color : 'text-gray-200'}`}
                    />

                    {isSelected && (
                      <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-white text-black rounded-full flex items-center justify-center text-[8px] font-black shadow-md">
                        <Check size={8} strokeWidth={3} />
                      </span>
                    )}
                  </motion.button>

                  {/* Micro Tooltip */}
                  {isHovered && (
                    <motion.div
                      initial={{ opacity: 0, y: 4, scale: 0.85 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      className="absolute -top-8 left-1/2 -translate-x-1/2 px-2 py-0.5 bg-black/90 text-white border border-white/10 rounded-[4px] text-[9px] font-black uppercase tracking-widest whitespace-nowrap pointer-events-none shadow-xl z-50 flex items-center gap-1"
                    >
                      <span className={r.color}>{r.label}</span>
                      <span className="text-gray-400 font-mono text-[8px]">
                        {r.weight > 0 ? `+${r.weight}` : r.weight}
                      </span>
                    </motion.div>
                  )}
                </div>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Heat Trigger Button */}
      <button
        type="button"
        onClick={handleToggleSlider}
        className={`flex items-center gap-2 transition-all group/heat cursor-pointer interactive select-none ${
          selectedReaction
            ? activeDef?.activeText || 'text-[#fb8a55]'
            : 'text-white hover:text-[#fb8a55]'
        }`}
        title="React: Heat, Like, Natural, Upset, Dislike"
      >
        <motion.div
          whileHover={{ scale: 1.15 }}
          whileTap={{ scale: 0.9 }}
          animate={selectedReaction ? { rotate: [0, -10, 10, -5, 5, 0] } : {}}
          transition={{ duration: 0.4 }}
          className={`relative p-1 rounded-full ${
            selectedReaction && activeDef ? `${activeDef.glow}` : ''
          }`}
        >
          <TriggerIcon
            size={iconSizes[size]}
            strokeWidth={1.75}
            fill={selectedReaction ? 'currentColor' : 'none'}
            className={`transition-colors duration-200 group-hover/heat:drop-shadow-[0_0_8px_rgba(251, 138, 85,0.5)]`}
          />
        </motion.div>

        {showCount && (
          <span className="text-sm font-black tabular-nums tracking-tight">
            {heatCount.toLocaleString()}
          </span>
        )}
      </button>
    </div>
  );
};
