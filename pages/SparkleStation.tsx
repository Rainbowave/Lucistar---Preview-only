import React, { useState, useEffect } from 'react';
import { 
  Sparkles, Check, Crown, Palette, MessageSquare, Image as ImageIcon, 
  Flame, Zap, ShoppingBag, Eye, ShieldCheck, Star, Coins, ArrowRight 
} from 'lucide-react';
import { authService } from '../services/authService';
import { useNavigate } from 'react-router-dom';
import { SHATTER_IMAGES, resolveSafeAvatarUrl } from '../utils/shatterMedia';

interface CustomizationItem {
  id: string;
  name: string;
  category: 'comment_bg' | 'profile_bg' | 'glow_name' | 'icons';
  price: number;
  preview: string;
  description: string;
  cssStyle?: React.CSSProperties;
  badgeIcon?: string;
  glowClass?: string;
}

const CUSTOMIZATIONS: CustomizationItem[] = [
  // Glowing Username Effects
  {
    id: 'glow_gold',
    name: 'Solar Flare Glow',
    category: 'glow_name',
    price: 350,
    preview: '#ffd700',
    description: 'Golden radiant flare pulsating around your display name',
    glowClass: 'text-amber-300 drop-shadow-[0_0_12px_rgba(251,191,36,0.9)] animate-pulse'
  },
  {
    id: 'glow_cyan',
    name: 'Neon Cyber Pulse',
    category: 'glow_name',
    price: 400,
    preview: '#00f2fe',
    description: 'Electrifying cyan laser luminescence across your profile and posts',
    glowClass: 'text-cyan-300 drop-shadow-[0_0_14px_rgba(6,182,212,0.95)]'
  },
  {
    id: 'glow_violet',
    name: 'Ultraviolet Blaze',
    category: 'glow_name',
    price: 450,
    preview: '#a855f7',
    description: 'Deep ultraviolet nebula aura for superior network presence',
    glowClass: 'text-purple-300 drop-shadow-[0_0_14px_rgba(168,85,247,0.95)]'
  },
  {
    id: 'glow_fire',
    name: 'Inferno Heat Wave',
    category: 'glow_name',
    price: 500,
    preview: '#fb8a55',
    description: 'Intense brand fire glow matching highest creator ranks',
    glowClass: 'text-orange-400 drop-shadow-[0_0_15px_rgba(251, 138, 85,0.9)]'
  },

  // Profile Comments Background
  {
    id: 'comment_cyber_grid',
    name: 'Cyber Grid Card',
    category: 'comment_bg',
    price: 300,
    preview: 'bg-gradient-to-r from-cyan-950/60 to-black border-cyan-500/30',
    description: 'Futuristic technical grid styling for every comment you leave',
    cssStyle: { background: 'linear-gradient(135deg, rgba(8,51,68,0.7) 0%, rgba(10,10,15,0.9) 100%)', borderColor: 'rgba(6,182,212,0.3)' }
  },
  {
    id: 'comment_golden_velvet',
    name: 'Imperial Gold Card',
    category: 'comment_bg',
    price: 450,
    preview: 'bg-gradient-to-r from-amber-950/60 to-black border-amber-500/30',
    description: 'Luxurious velvet and gilded borders highlighting your thoughts',
    cssStyle: { background: 'linear-gradient(135deg, rgba(69,26,3,0.7) 0%, rgba(15,10,5,0.95) 100%)', borderColor: 'rgba(245,158,11,0.4)' }
  },
  {
    id: 'comment_obsidian_glitch',
    name: 'Obsidian Void Card',
    category: 'comment_bg',
    price: 350,
    preview: 'bg-gradient-to-r from-purple-950/60 to-zinc-950 border-purple-500/30',
    description: 'Dark matter obsidian aesthetic with subtle chromatic edge',
    cssStyle: { background: 'linear-gradient(135deg, rgba(30,10,40,0.8) 0%, rgba(9,9,11,0.95) 100%)', borderColor: 'rgba(168,85,247,0.3)' }
  },
  {
    id: 'comment_aurora',
    name: 'Aurora Borealis Card',
    category: 'comment_bg',
    price: 400,
    preview: 'bg-gradient-to-r from-emerald-950/60 to-teal-950 border-teal-500/30',
    description: 'Northern lights shimmer that animates your discussion cards',
    cssStyle: { background: 'linear-gradient(135deg, rgba(6,78,59,0.7) 0%, rgba(15,23,42,0.95) 100%)', borderColor: 'rgba(20,184,166,0.35)' }
  },

  // Profile Backgrounds
  {
    id: 'pbg_nebula',
    name: 'Cosmic Stellar Nebula',
    category: 'profile_bg',
    price: 600,
    preview: SHATTER_IMAGES.crystal,
    description: 'High-density stardust and vibrant space nebula panorama'
  },
  {
    id: 'pbg_cyber_city',
    name: 'Neo Tokyo Rain',
    category: 'profile_bg',
    price: 650,
    preview: SHATTER_IMAGES.city,
    description: 'Moody neon metropolis reflections with cinematic noir lighting'
  },
  {
    id: 'pbg_minimal_gold',
    name: 'Abstract Silk Gold',
    category: 'profile_bg',
    price: 550,
    preview: SHATTER_IMAGES.studio,
    description: 'Smooth liquid waves of bronze and gold elegance'
  },
  {
    id: 'pbg_matrix',
    name: 'Dark Digital Hex',
    category: 'profile_bg',
    price: 500,
    preview: SHATTER_IMAGES.arena,
    description: 'Clean dark matrix cyber honeycomb pattern'
  },

  // Icons & Badges
  {
    id: 'icon_celestial_crown',
    name: 'Celestial Crown Badge',
    category: 'icons',
    price: 250,
    preview: '👑',
    description: 'Floating gemmed crown badge displayed next to your username',
    badgeIcon: '👑'
  },
  {
    id: 'icon_diamond_spark',
    name: 'Diamond Starlight Badge',
    category: 'icons',
    price: 250,
    preview: '💎',
    description: 'Flawless brilliant-cut diamond badge with shimmer flare',
    badgeIcon: '💎'
  },
  {
    id: 'icon_phoenix',
    name: 'Phoenix Wings Badge',
    category: 'icons',
    price: 300,
    preview: '🔥',
    description: 'Mythical flame crest for active heat leaders',
    badgeIcon: '🔥'
  },
  {
    id: 'icon_cyber_crest',
    name: 'Arcade Hexagon Badge',
    category: 'icons',
    price: 200,
    preview: '⚡',
    description: 'Cybernetic power emblem honoring top platform participants',
    badgeIcon: '⚡'
  }
];

export default function SparkleStation() {
  const navigate = useNavigate();
  const currentUser = authService.getCurrentUser();
  const [activeTab, setActiveTab] = useState<'all' | 'comment_bg' | 'profile_bg' | 'glow_name' | 'icons'>('all');
  const [userCoins, setUserCoins] = useState<number>(currentUser?.coins || 1250);
  
  // Stored Equipped Customizations in localStorage
  const [inventory, setInventory] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('sparkle_inventory');
      return saved ? JSON.parse(saved) : ['glow_fire', 'icon_celestial_crown'];
    } catch {
      return ['glow_fire', 'icon_celestial_crown'];
    }
  });

  const [equipped, setEquipped] = useState<{
    glow_name?: string;
    comment_bg?: string;
    profile_bg?: string;
    icons?: string;
  }>(() => {
    try {
      const saved = localStorage.getItem('sparkle_equipped');
      return saved ? JSON.parse(saved) : { glow_name: 'glow_fire', icons: 'icon_celestial_crown' };
    } catch {
      return { glow_name: 'glow_fire', icons: 'icon_celestial_crown' };
    }
  });

  const [selectedPreview, setSelectedPreview] = useState<CustomizationItem>(CUSTOMIZATIONS[0]);

  const handleBuy = (item: CustomizationItem) => {
    if (inventory.includes(item.id)) {
      // Toggle equip
      const currentEquipped = { ...equipped };
      if (currentEquipped[item.category] === item.id) {
        delete currentEquipped[item.category];
      } else {
        currentEquipped[item.category] = item.id;
      }
      setEquipped(currentEquipped);
      localStorage.setItem('sparkle_equipped', JSON.stringify(currentEquipped));
      return;
    }

    if (userCoins < item.price) {
      alert(`Insufficient LSC Balance! You need ${item.price} LSC, but have ${userCoins} LSC.`);
      return;
    }

    const nextCoins = userCoins - item.price;
    setUserCoins(nextCoins);
    const nextInv = [...inventory, item.id];
    setInventory(nextInv);
    localStorage.setItem('sparkle_inventory', JSON.stringify(nextInv));

    // Auto-equip upon purchase
    const currentEquipped = { ...equipped, [item.category]: item.id };
    setEquipped(currentEquipped);
    localStorage.setItem('sparkle_equipped', JSON.stringify(currentEquipped));
  };

  const filteredItems = activeTab === 'all' 
    ? CUSTOMIZATIONS 
    : CUSTOMIZATIONS.filter(item => item.category === activeTab);

  const activeGlowItem = CUSTOMIZATIONS.find(c => c.id === equipped.glow_name);
  const activeCommentBgItem = CUSTOMIZATIONS.find(c => c.id === equipped.comment_bg);
  const activeIconItem = CUSTOMIZATIONS.find(c => c.id === equipped.icons);

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white pb-24">
      {/* Top Hero Banner */}
      <div className="relative overflow-hidden border-b border-white/5 bg-gradient-to-b from-[#18110b] via-[#120d09] to-[#0a0a0a] pt-10 pb-12 px-4 md:px-8">
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-brand-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-10 left-10 w-80 h-80 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative z-10">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-3 py-1 bg-brand-500/15 border border-brand-500/30 text-[#fb8a55] rounded-full text-[10px] font-black uppercase tracking-widest flex items-center gap-1.5 shadow-sm">
                <Sparkles size={12} /> Customization Emporium
              </span>
              <span className="text-gray-500 text-xs font-bold">• Profile Extensions</span>
            </div>
            <h1 className="text-3xl md:text-5xl font-black uppercase tracking-tight text-white flex items-center gap-3">
              Sparkle Station <Sparkles className="text-brand-500" size={32} />
            </h1>
            <p className="text-gray-400 text-sm max-w-xl mt-2 font-normal">
              Unlock prestigious visual extensions for your account: Glowing username auras, custom profile comment card backgrounds, exclusive icons, and high-fidelity headers.
            </p>
          </div>

          {/* User Balance Card */}
          <div className="flex items-center gap-4 bg-[#141414] border border-white/10 rounded-[5px] p-4 px-6 shadow-xl shrink-0">
            <div className="w-12 h-12 rounded-[5px] bg-brand-500/20 border border-brand-500/40 flex items-center justify-center text-brand-500">
              <Coins size={24} />
            </div>
            <div>
              <div className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">Available Balance</div>
              <div className="text-2xl font-black text-white tracking-tight flex items-center gap-1.5">
                <span className="text-[#fb8a55]">{userCoins.toLocaleString()}</span> <span className="text-xs font-bold text-gray-400">LSC</span>
              </div>
            </div>
            <button 
              onClick={() => navigate('/earnings')}
              className="ml-2 bg-gradient-to-r from-[#E40303] via-[#FF8C00] via-[#FFED00] via-[#008026] via-[#24408E] to-[#732982] hover:opacity-95 text-white px-4 py-2 rounded-[5px] text-[10px] font-black uppercase tracking-widest transition-all shadow-[0_0_15px_rgba(255,140,0,0.5),0_0_20px_rgba(36,64,142,0.4)] hover:shadow-[0_0_25px_rgba(255,237,0,0.8)] hover:scale-105 active:scale-95 flex items-center gap-1.5 shrink-0"
              title="Get LSC Coins"
            >
              <Coins size={13} className="drop-shadow" />
              <span className="drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]">Get Coins</span>
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 md:px-8 mt-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left 2 Columns: Tabs & Items Grid */}
        <div className="lg:col-span-2 space-y-6">
          {/* Category Filter Pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
            {[
              { id: 'all', label: 'All Extensions', icon: Sparkles },
              { id: 'glow_name', label: 'Glowing Names', icon: Flame },
              { id: 'comment_bg', label: 'Comment Cards', icon: MessageSquare },
              { id: 'profile_bg', label: 'Profile Backgrounds', icon: ImageIcon },
              { id: 'icons', label: 'Badges & Icons', icon: Crown },
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-[5px] text-xs font-black uppercase tracking-wider transition-all whitespace-nowrap border ${
                    isActive
                      ? 'bg-brand-mixed text-white border-transparent shadow-lg shadow-brand-500/20'
                      : 'bg-[#141414] text-gray-400 border-white/5 hover:border-white/20 hover:text-white'
                  }`}
                >
                  <Icon size={14} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {filteredItems.map((item) => {
              const isOwned = inventory.includes(item.id);
              const isEquipped = equipped[item.category] === item.id;
              const isSelected = selectedPreview.id === item.id;

              return (
                <div
                  key={item.id}
                  onClick={() => setSelectedPreview(item)}
                  className={`bg-[#121212] border rounded-[5px] p-5 cursor-pointer transition-all flex flex-col justify-between relative group ${
                    isSelected 
                      ? 'border-brand-500 shadow-xl shadow-brand-500/10 ring-1 ring-brand-500' 
                      : 'border-white/5 hover:border-white/20'
                  }`}
                >
                  {isEquipped && (
                    <div className="absolute top-3 right-3 bg-brand-500 text-black text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded-[3px] shadow">
                      Equipped
                    </div>
                  )}

                  <div>
                    {/* Visual Preview Box */}
                    <div className="h-28 rounded-[4px] bg-[#0c0c0e] border border-white/5 flex items-center justify-center p-3 mb-4 overflow-hidden relative">
                      {item.category === 'glow_name' && (
                        <span className={`text-lg font-black uppercase tracking-tight ${item.glowClass}`}>
                          {currentUser?.displayName || 'Creative Soul'}
                        </span>
                      )}

                      {item.category === 'comment_bg' && (
                        <div 
                          style={item.cssStyle}
                          className="w-full h-full rounded-[4px] border p-2 flex flex-col justify-center text-[10px]"
                        >
                          <div className="flex items-center gap-1.5 font-bold text-white mb-0.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-brand-500"></span>
                            Comment Preview
                          </div>
                          <span className="text-gray-400 text-[9px] truncate">This is how your comments will display!</span>
                        </div>
                      )}

                      {item.category === 'profile_bg' && (
                        <img src={item.preview} referrerPolicy="no-referrer" className="w-full h-full object-cover rounded-[3px]" alt={item.name} />
                      )}

                      {item.category === 'icons' && (
                        <div className="flex items-center gap-2">
                          <span className="text-3xl">{item.badgeIcon}</span>
                          <span className="text-sm font-bold text-gray-300 uppercase tracking-widest">VIP Flair</span>
                        </div>
                      )}
                    </div>

                    <h3 className="font-bold text-sm text-white uppercase tracking-tight mb-1 flex items-center gap-2">
                      {item.name}
                    </h3>
                    <p className="text-gray-400 text-xs font-normal leading-relaxed mb-4">
                      {item.description}
                    </p>
                  </div>

                  {/* Price & Action */}
                  <div className="flex items-center justify-between pt-3 border-t border-white/5 mt-auto">
                    <div className="flex items-center gap-1.5">
                      <Coins size={14} className="text-[#fb8a55]" />
                      <span className="font-black text-sm text-white">{item.price}</span>
                      <span className="text-[10px] text-gray-500 font-bold uppercase">LSC</span>
                    </div>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleBuy(item);
                      }}
                      className={`px-4 py-2 rounded-[4px] text-[10px] font-black uppercase tracking-widest transition-all ${
                        isEquipped
                          ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/30'
                          : isOwned
                          ? 'bg-white text-black hover:bg-brand-500 hover:text-white'
                          : 'bg-brand-mixed text-white hover:opacity-90 shadow-md'
                      }`}
                    >
                      {isEquipped ? 'Unequip' : isOwned ? 'Equip' : 'Purchase'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Live Interactive Preview Card */}
        <div className="space-y-6">
          <div className="sticky top-24 bg-[#141414] border border-white/10 rounded-[5px] p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-white/5 mb-5">
              <div className="flex items-center gap-2 text-brand-500">
                <Eye size={18} />
                <h3 className="font-black text-xs uppercase tracking-widest text-white">Live Identity Preview</h3>
              </div>
              <span className="text-[9px] bg-white/5 px-2 py-0.5 rounded text-gray-400 font-bold uppercase tracking-wider">
                Real-Time
              </span>
            </div>

            {/* Mock Profile Card with Customizations */}
            <div className="space-y-4">
              <div className="bg-[#181818] border border-white/5 rounded-[5px] overflow-hidden p-4 relative">
                {/* Profile Avatar & Glowing Username Preview */}
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-[5px] bg-zinc-800 border border-white/10 overflow-hidden relative shrink-0">
                    <img 
                      src={resolveSafeAvatarUrl(currentUser?.avatarUrl, 'preview')} 
                      alt="Avatar" 
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover" 
                    />
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      {activeIconItem?.badgeIcon && (
                        <span className="text-base" title={activeIconItem.name}>{activeIconItem.badgeIcon}</span>
                      )}
                      <h4 className={`font-black text-sm uppercase tracking-tight ${activeGlowItem?.glowClass || 'text-white'}`}>
                        {currentUser?.displayName || 'Creative Soul'}
                      </h4>
                    </div>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-[9px] text-[#fb8a55] font-bold uppercase tracking-widest">they / she</span>
                      <span className="text-[9px] text-gray-500">• LVL {currentUser?.level || 42}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Mock Comment Card Preview */}
              <div>
                <label className="text-[9px] font-black text-gray-500 uppercase tracking-widest block mb-2">
                  Comment Bubble Appearance
                </label>
                <div 
                  style={activeCommentBgItem?.cssStyle}
                  className={`rounded-[5px] border p-4 transition-all shadow-md ${
                    !activeCommentBgItem ? 'bg-[#1b1b1b] border-white/10' : ''
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs">{activeIconItem?.badgeIcon || '⭐'}</span>
                      <span className={`text-xs font-black uppercase ${activeGlowItem?.glowClass || 'text-white'}`}>
                        {currentUser?.displayName || 'Creative Soul'}
                      </span>
                    </div>
                    <span className="text-[9px] text-gray-500">Just now</span>
                  </div>
                  <p className="text-xs text-gray-200 font-normal leading-relaxed">
                    "This custom comment skin gives every discussion post a distinctive VIP signature!"
                  </p>
                </div>
              </div>

              {/* Current Active Summary */}
              <div className="pt-4 border-t border-white/5 space-y-2">
                <div className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Active Customizations</div>
                <div className="grid grid-cols-2 gap-2 text-[10px]">
                  <div className="bg-[#0e0e0e] p-2.5 rounded border border-white/5">
                    <span className="text-gray-500 block text-[8px] uppercase">Glow Effect</span>
                    <span className="text-brand-500 font-bold truncate block">{activeGlowItem?.name || 'None'}</span>
                  </div>
                  <div className="bg-[#0e0e0e] p-2.5 rounded border border-white/5">
                    <span className="text-gray-500 block text-[8px] uppercase">Comment Skin</span>
                    <span className="text-brand-500 font-bold truncate block">{activeCommentBgItem?.name || 'Standard'}</span>
                  </div>
                  <div className="bg-[#0e0e0e] p-2.5 rounded border border-white/5">
                    <span className="text-gray-500 block text-[8px] uppercase">Icon Badge</span>
                    <span className="text-brand-500 font-bold truncate block">{activeIconItem?.name || 'None'}</span>
                  </div>
                  <div className="bg-[#0e0e0e] p-2.5 rounded border border-white/5">
                    <span className="text-gray-500 block text-[8px] uppercase">Header Art</span>
                    <span className="text-brand-500 font-bold truncate block">Active</span>
                  </div>
                </div>
              </div>

              <button
                onClick={() => navigate(`/profile/${currentUser?.username || 'me'}`)}
                className="w-full mt-4 bg-brand-mixed hover:opacity-95 text-white py-3 rounded-[5px] text-xs font-black uppercase tracking-widest flex items-center justify-center gap-2 shadow-xl shadow-brand-500/20"
              >
                View On My Profile <ArrowRight size={14} />
              </button>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
