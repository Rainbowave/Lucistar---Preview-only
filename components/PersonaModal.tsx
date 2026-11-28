import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, Sparkles, Flame, Star, Shield, Zap, Palette, 
  Crown, Settings as SettingsIcon, Heart, Share2, 
  Smile, RefreshCw, Trophy, Award, Compass, ExternalLink 
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { User, UserPersona } from '../types';
import { SHATTER_IMAGES } from '../utils/shatterMedia';

interface PersonaModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: User;
  onEditInSettings?: () => void;
}

export const DEFAULT_PERSONA: UserPersona = {
  name: 'Nova Starlight',
  title: 'Cyberpunk Muse',
  archetype: 'Cyberpunk Muse',
  avatarUrl: SHATTER_IMAGES.portrait,
  expression: 'Confident Smirk',
  hairstyle: 'Neon Flame Bob',
  hairColor: 'Sunset Orange & Pink',
  outfit: 'Holographic Streetwear',
  auraColor: 'rainbow',
  roleDynamic: 'Switch Dynamic',
  bio: 'Master of radiant soundscapes and twilight cyber aesthetics. Exploring boundaries and crafting vibrant visual realities.',
  catchphrase: '"Ignite the dark with unapologetic color."',
  level: 68,
  stats: {
    charm: 94,
    creativity: 98,
    heatPower: 91,
    starlight: 88
  },
  badges: ['Pioneer Star', 'LGBTQ+ Luminary', 'Arcade Ace', 'Mythic Creator']
};

export const AURA_CONFIGS: Record<string, { name: string; glow: string; border: string; bgGradient: string; text: string }> = {
  orange: {
    name: 'Fiery Blaze',
    glow: 'shadow-[0_0_50px_rgba(251, 138, 85,0.5)]',
    border: 'border-[#fb8a55]',
    bgGradient: 'from-orange-500/20 via-red-950/40 to-black',
    text: 'text-[#fb8a55]'
  },
  cyan: {
    name: 'Cyber Neon',
    glow: 'shadow-[0_0_50px_rgba(56,189,248,0.5)]',
    border: 'border-cyan-400',
    bgGradient: 'from-cyan-500/20 via-blue-950/40 to-black',
    text: 'text-cyan-400'
  },
  purple: {
    name: 'Electric Violet',
    glow: 'shadow-[0_0_50px_rgba(168,85,247,0.5)]',
    border: 'border-purple-400',
    bgGradient: 'from-purple-500/20 via-fuchsia-950/40 to-black',
    text: 'text-purple-400'
  },
  rainbow: {
    name: 'Pride Radiance',
    glow: 'shadow-[0_0_60px_rgba(236,72,153,0.5)]',
    border: 'border-pink-400/80',
    bgGradient: 'from-pink-500/20 via-purple-900/30 via-blue-950/40 to-black',
    text: 'text-transparent bg-clip-text bg-gradient-to-r from-pink-400 via-amber-300 to-cyan-400'
  },
  gold: {
    name: 'Solar Divinity',
    glow: 'shadow-[0_0_50px_rgba(234,179,8,0.5)]',
    border: 'border-yellow-400',
    bgGradient: 'from-yellow-500/20 via-amber-950/40 to-black',
    text: 'text-yellow-400'
  },
  emerald: {
    name: 'Mystic Jade',
    glow: 'shadow-[0_0_50px_rgba(52,211,153,0.5)]',
    border: 'border-emerald-400',
    bgGradient: 'from-emerald-500/20 via-teal-950/40 to-black',
    text: 'text-emerald-400'
  }
};

export const PersonaModal: React.FC<PersonaModalProps> = ({
  isOpen,
  onClose,
  user,
  onEditInSettings
}) => {
  const navigate = useNavigate();
  const [isFlipped, setIsFlipped] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  if (!isOpen) return null;

  // Retrieve user persona or defaults
  const persona: UserPersona = {
    ...DEFAULT_PERSONA,
    name: user.persona?.name || user.interestProfile?.name || user.displayName || DEFAULT_PERSONA.name,
    avatarUrl: user.persona?.avatarUrl || user.avatarUrl || DEFAULT_PERSONA.avatarUrl,
    title: user.persona?.title || DEFAULT_PERSONA.title,
    archetype: user.persona?.archetype || DEFAULT_PERSONA.archetype,
    expression: user.persona?.expression || DEFAULT_PERSONA.expression,
    hairstyle: user.persona?.hairstyle || DEFAULT_PERSONA.hairstyle,
    hairColor: user.persona?.hairColor || DEFAULT_PERSONA.hairColor,
    outfit: user.persona?.outfit || DEFAULT_PERSONA.outfit,
    auraColor: user.persona?.auraColor || DEFAULT_PERSONA.auraColor,
    roleDynamic: user.persona?.roleDynamic || user.interestProfile?.roleDynamic || DEFAULT_PERSONA.roleDynamic,
    bio: user.persona?.bio || user.description || DEFAULT_PERSONA.bio,
    catchphrase: user.persona?.catchphrase || DEFAULT_PERSONA.catchphrase,
    level: user.level || DEFAULT_PERSONA.level,
    stats: user.persona?.stats || DEFAULT_PERSONA.stats,
    badges: user.persona?.badges || DEFAULT_PERSONA.badges
  };

  const aura = AURA_CONFIGS[persona.auraColor] || AURA_CONFIGS.rainbow;

  const handleGoToSettings = () => {
    onClose();
    if (onEditInSettings) {
      onEditInSettings();
    } else {
      navigate(`/profile/${user.username}/settings?tab=persona`);
    }
  };

  const handleShare = () => {
    navigator.clipboard?.writeText(window.location.href);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-300">
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          className="relative w-full max-w-lg bg-[#0e0f12] border border-white/15 rounded-[12px] overflow-hidden shadow-2xl flex flex-col"
          onClick={e => e.stopPropagation()}
        >
          {/* Top Decorative Header */}
          <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between bg-white/[0.02]">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#fb8a55] to-pink-500 flex items-center justify-center shadow-lg">
                <Sparkles size={16} className="text-white" />
              </div>
              <div>
                <h3 className="text-sm font-black text-white uppercase tracking-wider flex items-center gap-2">
                  Persona Character
                  <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-brand-main/20 text-[#fb8a55] border border-[#fb8a55]/30">
                    LVL {persona.level}
                  </span>
                </h3>
                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">
                  Custom Avatar & Identity Card
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsFlipped(!isFlipped)}
                className="p-2 rounded-[6px] bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white transition-all text-xs font-bold flex items-center gap-1.5"
                title="Flip Persona Card"
              >
                <RefreshCw size={14} className={isFlipped ? 'rotate-180 transition-transform' : ''} />
                <span className="text-[10px] uppercase font-black">{isFlipped ? 'Front' : 'Stats'}</span>
              </button>
              <button
                onClick={onClose}
                className="p-2 rounded-[6px] bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white transition-all"
              >
                <X size={16} />
              </button>
            </div>
          </div>

          {/* Persona Card Body (3D Card Flipping) */}
          <div className="p-6 [perspective:1200px]">
            <div
              className={`w-full relative transition-transform duration-700 [transform-style:preserve-3d] ${
                isFlipped ? '[transform:rotateY(180deg)]' : ''
              }`}
            >
              {/* FRONT OF CARD */}
              <div
                className={`w-full rounded-[10px] border ${aura.border} ${aura.glow} bg-gradient-to-b ${aura.bgGradient} p-6 relative overflow-hidden flex flex-col justify-between [backface-visibility:hidden]`}
              >
                {/* Rainbow/Aura Ambient Shimmer */}
                <div className="absolute -top-24 -right-24 w-60 h-60 bg-gradient-to-br from-pink-500/20 via-purple-500/10 to-transparent rounded-full blur-3xl pointer-events-none" />

                {/* Character Presentation */}
                <div className="relative z-10 flex flex-col sm:flex-row gap-5 items-center sm:items-start">
                  {/* Large Avatar Frame with Aura */}
                  <div className="relative shrink-0">
                    <div className="w-32 h-32 sm:w-36 sm:h-36 rounded-[8px] overflow-hidden border-2 border-white/20 shadow-2xl relative group">
                      <img
                        src={persona.avatarUrl}
                        alt={persona.name}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex items-end p-2">
                        <span className="text-[9px] font-black uppercase tracking-wider text-white bg-black/60 px-2 py-0.5 rounded backdrop-blur-md">
                          {persona.expression}
                        </span>
                      </div>
                    </div>

                    {/* Aura badge indicator */}
                    <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full bg-black/90 border border-white/20 text-[8px] font-black uppercase tracking-widest text-white whitespace-nowrap shadow-lg flex items-center gap-1">
                      <Sparkles size={8} className="text-[#fb8a55]" />
                      <span>{aura.name}</span>
                    </div>
                  </div>

                  {/* Character Info */}
                  <div className="flex-1 text-center sm:text-left min-w-0">
                    <div className="flex items-center justify-center sm:justify-start gap-2 mb-1">
                      <span className="text-[10px] font-black uppercase tracking-widest text-[#fb8a55] flex items-center gap-1">
                        <Crown size={12} /> {persona.archetype}
                      </span>
                      <span className="text-[9px] text-gray-400 font-bold px-1.5 py-0.2 bg-white/5 rounded border border-white/10 uppercase">
                        {persona.roleDynamic}
                      </span>
                    </div>

                    <h2 className="text-xl sm:text-2xl font-black text-white uppercase tracking-tight leading-tight mb-1 truncate">
                      {persona.name}
                    </h2>

                    <p className={`text-xs font-bold uppercase tracking-wider mb-3 ${aura.text}`}>
                      {persona.title}
                    </p>

                    {/* Persona Pronouns and catchphrase */}
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center justify-center sm:justify-start gap-1.5">
                        <span className="text-[9px] font-black text-white px-2 py-0.5 rounded bg-white/10 border border-white/10">
                          {user.pronouns || 'They / She'}
                        </span>
                        <span className="text-[9px] font-black text-gray-300 px-2 py-0.5 rounded bg-black/40 border border-white/5">
                          {persona.outfit}
                        </span>
                        <span className="text-[9px] font-black text-gray-300 px-2 py-0.5 rounded bg-black/40 border border-white/5">
                          {persona.hairstyle}
                        </span>
                      </div>

                      <p className="text-xs text-gray-300 italic leading-relaxed line-clamp-2">
                        {persona.catchphrase}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Persona Bio */}
                <div className="mt-5 pt-4 border-t border-white/10 relative z-10">
                  <p className="text-xs text-gray-300 leading-relaxed font-medium">
                    {persona.bio}
                  </p>
                </div>

                {/* Badges Carousel */}
                <div className="mt-4 pt-3 border-t border-white/10 relative z-10 flex items-center justify-between">
                  <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                    {persona.badges.map((b, i) => (
                      <span
                        key={i}
                        className="text-[8px] font-black uppercase tracking-wider px-2 py-1 rounded bg-black/60 border border-white/10 text-gray-200 flex items-center gap-1 whitespace-nowrap"
                      >
                        <Award size={10} className="text-[#fb8a55]" /> {b}
                      </span>
                    ))}
                  </div>
                  <span className="text-[9px] font-black uppercase tracking-widest text-[#fb8a55] pl-2">
                    ACTIVE
                  </span>
                </div>
              </div>

              {/* BACK OF CARD: STATS & POWER ATTRIBUTES */}
              <div
                className={`w-full rounded-[10px] border ${aura.border} ${aura.glow} bg-gradient-to-b from-[#181920] to-[#0c0d10] p-6 absolute inset-0 [transform:rotateY(180deg)] [backface-visibility:hidden] flex flex-col justify-between overflow-y-auto no-scrollbar`}
              >
                <div>
                  <div className="flex items-center justify-between pb-3 border-b border-white/10 mb-4">
                    <div className="flex items-center gap-2">
                      <Trophy size={16} className="text-yellow-400" />
                      <h4 className="text-xs font-black uppercase tracking-widest text-white">
                        Persona Attributes & Stats
                      </h4>
                    </div>
                    <span className="text-[10px] font-mono font-bold text-gray-400">
                      RANK S+
                    </span>
                  </div>

                  {/* Stat Bars */}
                  <div className="space-y-3.5 mb-5">
                    <div>
                      <div className="flex justify-between text-[10px] font-black uppercase tracking-wider mb-1">
                        <span className="text-gray-300 flex items-center gap-1">
                          <Heart size={10} className="text-pink-500" /> Charm & Magnetism
                        </span>
                        <span className="text-pink-400 font-mono">{persona.stats.charm}%</span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-white/5 overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-pink-500 to-rose-400 rounded-full"
                          style={{ width: `${persona.stats.charm}%` }}
                        />
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between text-[10px] font-black uppercase tracking-wider mb-1">
                        <span className="text-gray-300 flex items-center gap-1">
                          <Palette size={10} className="text-cyan-400" /> Creativity & Style
                        </span>
                        <span className="text-cyan-400 font-mono">{persona.stats.creativity}%</span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-white/5 overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-cyan-500 to-blue-400 rounded-full"
                          style={{ width: `${persona.stats.creativity}%` }}
                        />
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between text-[10px] font-black uppercase tracking-wider mb-1">
                        <span className="text-gray-300 flex items-center gap-1">
                          <Flame size={10} className="text-orange-500" /> Heat Power
                        </span>
                        <span className="text-orange-400 font-mono">{persona.stats.heatPower}%</span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-white/5 overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-orange-500 to-amber-400 rounded-full"
                          style={{ width: `${persona.stats.heatPower}%` }}
                        />
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between text-[10px] font-black uppercase tracking-wider mb-1">
                        <span className="text-gray-300 flex items-center gap-1">
                          <Star size={10} className="text-yellow-400" /> Starlight Affinity
                        </span>
                        <span className="text-yellow-400 font-mono">{persona.stats.starlight}%</span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-white/5 overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-yellow-500 to-amber-300 rounded-full"
                          style={{ width: `${persona.stats.starlight}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Character Traits Breakdown */}
                  <div className="grid grid-cols-2 gap-2 text-[9px] font-bold">
                    <div className="p-2.5 bg-black/40 border border-white/5 rounded-[6px]">
                      <span className="text-gray-500 uppercase block text-[8px] mb-0.5">Hairstyle</span>
                      <span className="text-white">{persona.hairstyle}</span>
                    </div>
                    <div className="p-2.5 bg-black/40 border border-white/5 rounded-[6px]">
                      <span className="text-gray-500 uppercase block text-[8px] mb-0.5">Hair Color</span>
                      <span className="text-white">{persona.hairColor}</span>
                    </div>
                    <div className="p-2.5 bg-black/40 border border-white/5 rounded-[6px]">
                      <span className="text-gray-500 uppercase block text-[8px] mb-0.5">Fashion Archetype</span>
                      <span className="text-white">{persona.outfit}</span>
                    </div>
                    <div className="p-2.5 bg-black/40 border border-white/5 rounded-[6px]">
                      <span className="text-gray-500 uppercase block text-[8px] mb-0.5">Aura Field</span>
                      <span className="text-white">{aura.name}</span>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-white/10 text-center">
                  <p className="text-[9px] text-gray-500 font-bold uppercase tracking-widest">
                    Character parameters can be adjusted anytime in Profile Settings
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Actions Bar */}
          <div className="p-4 bg-black/50 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
            <button
              onClick={handleShare}
              className="px-4 py-2.5 rounded-[6px] border border-white/10 hover:border-white/20 text-gray-300 hover:text-white text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-all"
            >
              <Share2 size={14} />
              <span>{copiedLink ? 'Copied Link!' : 'Share Persona'}</span>
            </button>

            <button
              onClick={handleGoToSettings}
              className="px-5 py-2.5 rounded-[6px] bg-gradient-to-r from-[#fb8a55] to-amber-500 hover:opacity-95 text-black font-black text-xs uppercase tracking-wider flex items-center gap-2 shadow-lg shadow-orange-950/40 transition-all hover:scale-105"
            >
              <SettingsIcon size={14} />
              <span>Customize in Settings</span>
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
