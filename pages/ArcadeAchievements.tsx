import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Trophy, Zap, Flame, Globe, ChevronDown, Check, Coins, ArrowLeft, Crown, Target } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { COLLECTABLE_CARD_ARTWORKS } from '../utils/lucistyleData';

interface CollectableItem {
  id: number;
  tier: number;
  title: string;
  description: string;
  game: string;
  artwork: string;
  lsc: number;
  xp: number;
}

const ALL_COLLECTABLES: CollectableItem[] = [
  { id: 1, tier: 1, title: 'Grand Champion', description: 'Reached the highest rank in competitive play.', game: 'Cyber Dash', artwork: COLLECTABLE_CARD_ARTWORKS.championTrophy, lsc: 500, xp: 1000 },
  { id: 2, tier: 2, title: 'Sharpshooter', description: 'Achieved 95% accuracy in 10 consecutive matches.', game: 'Cyber Dash', artwork: COLLECTABLE_CARD_ARTWORKS.cyberVisor, lsc: 250, xp: 500 },
  { id: 3, tier: 3, title: 'System Overlord', description: 'Hacked 100 terminals without detection.', game: 'Cyber Dash', artwork: COLLECTABLE_CARD_ARTWORKS.nitroCore, lsc: 300, xp: 600 },
  { id: 4, tier: 4, title: 'Speed Demon', description: 'Completed all time trials in under 2 minutes.', game: 'Cyber Dash', artwork: COLLECTABLE_CARD_ARTWORKS.nitroCore, lsc: 200, xp: 400 },
  { id: 5, tier: 5, title: 'On Fire', description: 'Maintained a 20-match win streak.', game: 'Cyber Dash', artwork: COLLECTABLE_CARD_ARTWORKS.championTrophy, lsc: 400, xp: 800 },
  { id: 6, tier: 6, title: 'Celestial Ascendant', description: 'Mastered all six trials of the arcade galaxy.', game: 'Cyber Dash', artwork: COLLECTABLE_CARD_ARTWORKS.cyberVisor, lsc: 1500, xp: 3000 },
  { id: 7, tier: 2, title: 'Pixel Perfect', description: 'Win a match without taking any damage.', game: 'Cyber Dash', artwork: COLLECTABLE_CARD_ARTWORKS.cyberVisor, lsc: 600, xp: 1200 },
  { id: 8, tier: 3, title: 'Data Miner', description: 'Collect all hidden data fragments in Level 5.', game: 'Cyber Dash', artwork: COLLECTABLE_CARD_ARTWORKS.nitroCore, lsc: 350, xp: 700 },
  { id: 9, tier: 5, title: 'Neon Knight', description: 'Unlock the legendary Neon crest.', game: 'Cyber Dash', artwork: COLLECTABLE_CARD_ARTWORKS.championTrophy, lsc: 1000, xp: 2000 },
];

const ARCADE_GAMES = [
  { id: 'cyber-dash', name: 'Cyber Dash', icon: Zap, color: 'from-[#fb8a55] to-purple-600' },
  { id: 'neon-racer', name: 'Neon Racer', icon: Flame, color: 'from-orange-500 to-red-600' },
  { id: 'bit-battler', name: 'Bit Battler', icon: Target, color: 'from-blue-500 to-cyan-600' },
];

// Collectible Preview Card modeled on Reference 2: White notched border, centered golden gemmed crown, full-bleed vibrant artwork, bold bottom title
const CollectablePreviewCard: React.FC<{
  artwork: string;
  title: string;
  size?: 'sm' | 'lg';
  isHighlighted?: boolean;
}> = ({ artwork, title, size = 'lg', isHighlighted = false }) => {
  return (
    <div
      className={`relative select-none transition-transform duration-200 ${
        size === 'sm' ? 'w-16 h-20 pt-2' : 'w-full aspect-[3/4] pt-2.5'
      }`}
    >
      {/* Top Centered Golden Gemmed Crown */}
      <div
        className={`absolute left-1/2 -translate-x-1/2 z-30 flex items-center justify-center drop-shadow-[0_2px_4px_rgba(0,0,0,0.65)] ${
          size === 'sm' ? 'top-0' : 'top-0'
        }`}
      >
        <div className="relative inline-flex items-center justify-center">
          <Crown
            size={size === 'sm' ? 16 : 24}
            className="text-amber-400"
            fill="#fbbf24"
            stroke="#92400e"
            strokeWidth={1.8}
          />
          <span
            className={`absolute bg-rose-500 rotate-45 rounded-[1px] ${
              size === 'sm' ? 'w-1 h-1 bottom-1' : 'w-1.5 h-1.5 bottom-1.5'
            }`}
          />
        </div>
      </div>

      {/* Thick White Card Frame with Side Notches */}
      <div
        className={`relative w-full h-full rounded-[12px] bg-[#14161e] overflow-hidden shadow-xl ${
          size === 'sm' ? 'border-[2.5px] border-white' : 'border-[4px] border-white'
        } ${isHighlighted ? 'ring-2 ring-[#fb8a55]' : ''}`}
      >
        {/* Subtle White Card Side Notches */}
        <span className="absolute -left-1 top-3 w-1.5 h-2.5 bg-[#14161e] rounded-r-full z-20 pointer-events-none" />
        <span className="absolute -right-1 bottom-4 w-1.5 h-2.5 bg-[#14161e] rounded-l-full z-20 pointer-events-none" />

        {/* Generated Playful Arcade Artwork Filling the Inside */}
        <img
          src={artwork}
          alt={title}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover group-hover/slot:scale-105 transition-transform duration-300"
        />

        {/* Bottom Scrim & Bold Condensed Card Title */}
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent pt-5 pb-1.5 px-1.5 text-center z-10">
          <span
            className={`block font-black uppercase tracking-tight text-white drop-shadow-[0_2px_3px_rgba(0,0,0,0.95)] truncate ${
              size === 'sm' ? 'text-[7px] leading-tight' : 'text-[11px] leading-tight'
            }`}
          >
            {title}
          </span>
        </div>
      </div>
    </div>
  );
};

const ArcadeAchievements = () => {
  const navigate = useNavigate();
  const [equippedIds, setEquippedIds] = useState([1, 2, 3, 4, 5, 6]);
  const [expandedGame, setExpandedGame] = useState<string | null>('cyber-dash');
  const [hoveredEquippedIndex, setHoveredEquippedIndex] = useState<number | null>(null);

  const handleEquip = (id: number) => {
    if (equippedIds.includes(id)) return;
    
    if (hoveredEquippedIndex !== null) {
      const newEquipped = [...equippedIds];
      newEquipped[hoveredEquippedIndex] = id;
      setEquippedIds(newEquipped);
      setHoveredEquippedIndex(null);
    } else {
      const newEquipped = [...equippedIds];
      newEquipped[5] = id;
      setEquippedIds(newEquipped);
    }
  };

  const equippedCollectables = equippedIds.map(id => ALL_COLLECTABLES.find(a => a.id === id)!);
  const totalLsc = ALL_COLLECTABLES.reduce((acc, curr) => acc + curr.lsc, 0);
  const totalXp = ALL_COLLECTABLES.reduce((acc, curr) => acc + curr.xp, 0);

  return (
    <div className="min-h-screen bg-[#151820] pb-20 text-[#f4f4f5] font-sans">
      {/* Header */}
      <div className="bg-[#1a1e28]/95 border-b border-white/10 p-6 sticky top-0 z-40 backdrop-blur-md">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <button 
              type="button"
              onClick={() => navigate(-1)}
              className="w-10 h-10 rounded-[5px] bg-white/5 flex items-center justify-center text-gray-400 hover:text-white hover:bg-white/10 transition-all cursor-pointer"
              title="Return"
            >
              <ArrowLeft size={18} />
            </button>
            <div>
              <h1 className="text-xl font-bold uppercase tracking-wider text-white flex items-center gap-2">
                <Trophy size={20} className="text-[#fb8a55]" /> Arcade Hall of Collectables
              </h1>
              <p className="text-[10px] text-gray-400 font-normal uppercase tracking-wider mt-1">
                Equip your verified collectables directly to your profile showcase
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="bg-[#151820]/80 border border-white/10 px-4 py-2 rounded-[5px] flex flex-col items-center">
              <span className="text-base font-bold text-white tabular-nums">{ALL_COLLECTABLES.length}</span>
              <span className="text-[8px] text-gray-400 uppercase font-bold tracking-wider">Total Collectables</span>
            </div>
            <div className="bg-yellow-500/10 border border-yellow-500/20 px-4 py-2 rounded-[5px] flex flex-col items-center">
              <div className="flex items-center gap-1.5 text-yellow-500">
                <Coins size={13} />
                <span className="text-base font-bold tabular-nums">{totalLsc.toLocaleString()}</span>
              </div>
              <span className="text-[8px] text-yellow-500/80 uppercase font-bold tracking-wider">Total LSC</span>
            </div>
            <div className="bg-[#fb8a55]/10 border border-[#fb8a55]/20 px-4 py-2 rounded-[5px] flex flex-col items-center">
              <div className="flex items-center gap-1.5 text-[#fb8a55]">
                <Zap size={13} />
                <span className="text-base font-bold tabular-nums">{totalXp.toLocaleString()}</span>
              </div>
              <span className="text-[8px] text-[#fb8a55]/80 uppercase font-bold tracking-wider">Total XP</span>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 mt-8 space-y-10">
        {/* Equipped Section */}
        <section className="relative group bg-[#1a1e28] border border-white/10 rounded-[6px] p-6 shadow-xl">
          
          <div className="flex items-center justify-between mb-6 pb-3 border-b border-white/10">
            <div className="flex items-center gap-2">
              <Check size={16} className="text-[#fb8a55]" />
              <h2 className="text-sm font-bold uppercase tracking-wider text-white">
                Equipped Collectables Showcase
              </h2>
            </div>
            <span className="text-[9px] font-normal text-gray-400 uppercase tracking-wider">
              Hover any slot to replace · Styled collectible preview cards
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {equippedCollectables.map((item, index) => {
              return (
                <div 
                  key={`equipped-${index}`}
                  onMouseEnter={() => setHoveredEquippedIndex(index)}
                  onMouseLeave={() => setHoveredEquippedIndex(null)}
                  className="relative group/slot flex flex-col items-center transition-all duration-200"
                >
                  <CollectablePreviewCard
                    artwork={item.artwork}
                    title={item.title}
                    size="lg"
                    isHighlighted={hoveredEquippedIndex === index}
                  />

                  {/* Slot Replace Overlay */}
                  {hoveredEquippedIndex === index && (
                    <div className="absolute inset-x-1 top-2.5 bottom-1 bg-[#fb8a55]/90 flex items-center justify-center rounded-[10px] animate-in fade-in duration-150 z-40 pointer-events-none">
                      <span className="text-[9px] font-black text-[#14161e] uppercase tracking-wider text-center px-2">
                        Select item below to equip
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Collectables by Game Section */}
        <section className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold uppercase tracking-wider text-white flex items-center gap-2">
              <Globe size={16} className="text-[#fb8a55]" /> Arcade Collectable Catalogs
            </h2>
          </div>

          <div className="space-y-4">
            {ARCADE_GAMES.map((game) => (
              <div key={game.id} className="relative group bg-[#1a1e28] border border-white/10 rounded-[6px] overflow-hidden">
                
                <button 
                  type="button"
                  onClick={() => setExpandedGame(expandedGame === game.id ? null : game.id)}
                  className="w-full p-5 flex items-center justify-between hover:bg-white/5 transition-colors text-left cursor-pointer"
                >
                  <div className="flex items-center gap-4">
                    <div className={`w-11 h-11 bg-gradient-to-br ${game.color} rounded-[5px] flex items-center justify-center shadow-md`}>
                      <game.icon size={22} className="text-white" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold uppercase tracking-wider text-white">{game.name}</h3>
                      <p className="text-[10px] text-gray-400 font-normal mt-0.5">
                        {ALL_COLLECTABLES.filter(a => a.game === game.name).length} Collectables Available
                      </p>
                    </div>
                  </div>
                  <ChevronDown size={18} className={`text-gray-400 transition-transform duration-200 ${expandedGame === game.id ? 'rotate-180 text-[#fb8a55]' : ''}`} />
                </button>

                <AnimatePresence>
                  {expandedGame === game.id && (
                    <motion.div 
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden border-t border-white/10 bg-[#151820]/70"
                    >
                      <div className="p-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {ALL_COLLECTABLES.filter(a => a.game === game.name).map((item) => {
                          const isEquipped = equippedIds.includes(item.id);

                          return (
                            <div 
                              key={item.id} 
                              className={`bg-[#1e222f] border p-4 rounded-[6px] flex items-center gap-4 transition-all group/slot ${
                                isEquipped ? 'border-[#fb8a55]/60 bg-[#fb8a55]/5' : 'border-white/10 hover:border-white/20'
                              }`}
                            >
                              <div className="shrink-0">
                                <CollectablePreviewCard
                                  artwork={item.artwork}
                                  title={item.title}
                                  size="sm"
                                  isHighlighted={isEquipped}
                                />
                              </div>

                              <div className="flex-1 min-w-0">
                                <div className="flex items-start justify-between gap-2 mb-1">
                                  <h4 className="text-xs font-black uppercase tracking-wider text-white truncate">
                                    {item.title}
                                  </h4>
                                  <div className="flex items-center gap-1 shrink-0 text-yellow-400 font-mono text-[10px] font-black tabular-nums">
                                    <Coins size={10} />
                                    <span>{item.lsc}</span>
                                  </div>
                                </div>

                                <p className="text-[10px] text-gray-400 font-normal leading-relaxed line-clamp-2 mb-3">
                                  {item.description}
                                </p>

                                <div className="flex items-center justify-between pt-2 border-t border-white/10">
                                  <span className="text-[9px] text-[#fb8a55] font-black uppercase tracking-wider">
                                    Tier {item.tier}
                                  </span>

                                  <button 
                                    type="button"
                                    onClick={() => handleEquip(item.id)}
                                    disabled={isEquipped}
                                    className={`px-3 py-1.5 rounded-[4px] text-[9px] font-black uppercase tracking-wider transition-all cursor-pointer ${
                                      isEquipped 
                                        ? 'bg-[#fb8a55]/20 text-[#fb8a55] cursor-default' 
                                        : 'bg-[#fb8a55] text-[#14161e] hover:brightness-110'
                                    }`}
                                  >
                                    {isEquipped ? 'Equipped' : 'Equip Card'}
                                  </button>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};

export default ArcadeAchievements;
