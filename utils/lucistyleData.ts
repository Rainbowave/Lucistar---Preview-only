import {
  Sparkles,
  Zap,
  Layers,
  Gem,
  Cpu,
  Square,
  Crown,
  Play,
  Shield,
  Image as ImageIcon,
  MessageSquare,
  CreditCard,
  PanelTop,
  Gamepad2,
  Heart,
  MousePointerClick,
  Dices,
  Flame,
  Gauge,
  Shapes,
  MessageCircle,
  Clover,
  Star,
  LucideIcon,
} from 'lucide-react';
import { SHATTER_IMAGES } from './shatterMedia';
import petFoxImg from '../src/assets/images/pet_cyber_fox_1795358500118.jpg';
import petDragonImg from '../src/assets/images/pet_quantum_dragon_1795358500234.jpg';
import petLynxImg from '../src/assets/images/pet_chrono_lynx_1795358500431.jpg';
import petOwlImg from '../src/assets/images/pet_neon_owl_1795358499737.jpg';
import exclusiveSolarImg from '../src/assets/images/exclusive_solar_core_1795363324104.jpg';
import powerupDoubleLuckImg from '../src/assets/images/powerup_double_luck_1795362822508.jpg';
import arcadeCyberPosterImg from '../src/assets/images/arcade_item_cyber_poster_1795554348977.jpg';
import arcadeVoltFrameImg from '../src/assets/images/arcade_item_volt_frame_1795554349845.jpg';
import arcadeLegendHudImg from '../src/assets/images/arcade_item_legend_hud_1795554350672.jpg';
import arcadePrismDuelistImg from '../src/assets/images/arcade_item_prism_duelist_1795554350394.jpg';
import frameTactileFestiveImg from '../src/assets/images/frame_tactile_festive_1795824023869.jpg';
import frameAnimeCelImg from '../src/assets/images/frame_anime_cel_1795824024093.jpg';
import frameObsidian3dImg from '../src/assets/images/frame_obsidian_3d_1795824025401.jpg';
import collectableTrophyImg from '../src/assets/images/collectable_champion_trophy_1795824025270.jpg';
import collectableVisorImg from '../src/assets/images/collectable_cyber_visor_1795824025707.jpg';
import collectableNitroImg from '../src/assets/images/collectable_nitro_core_1795824026284.jpg';

export type StyleSlotTitle =
  | 'Profile Picture Effect'
  | 'Level Metrics'
  | 'Profile Banner'
  | 'Profile Card Banner'
  | 'Profile Hover Banner'
  | 'Profile Picture Shape'
  | 'Comments Cover'
  | 'Profile Background'
  | 'Chat Icons'
  | 'Arcade Items'
  | 'Pets';

export type StyleGroup = 'profile' | 'arcade';
export type StyleRarity = 'Blue' | 'Pink' | 'Purple' | 'Gold' | 'Star';

export type AvatarShapeKind = 'circle' | 'heart' | 'luckleaf' | 'hex' | 'square';
export type AvatarEffectKind = 'prism-halo' | 'sakura-pulse' | 'gold-orbit' | 'starlight-sparks' | 'cyber-ring';
export type LevelMetricPreset = 'cobalt-loop' | 'sakura-prism' | 'royal-gold' | 'star-spectrum';
export type ChatIconKind = 'spark-bolt' | 'pink-heart' | 'muse-crown' | 'gold-flame' | 'star-clover';

export interface LuciStyleUtility {
  id: string;
  name: string;
  slotTitle: StyleSlotTitle;
  group: StyleGroup;
  themeTag: string;
  rarity: StyleRarity;
  cost: number;
  utility: string;
  tags: string[];
  shares: number;
  accentFrom: string;
  accentTo: string;
  previewTag: string;
  previewImage: string;
  bannerId?: string;
  petStat?: string;
  arcadeStat?: string;
  shapeKind?: AvatarShapeKind;
  effectKind?: AvatarEffectKind;
  metricPreset?: LevelMetricPreset;
  chatIconKind?: ChatIconKind;
  cardSeries?: string;
  cardVariant?: 'cyber-poster' | 'volt-frame' | 'legend-hud';
  cardAtk?: number;
  cardDef?: number;
  cardPower?: number;
  cardSubtitle?: string;
}

export interface RarityVisualConfig {
  label: string;
  color: string;
  secondary: string;
  bg: string;
  cardBg: string;
  border: string;
  glow: string;
  badge: string;
  accentGradient: string;
  fiberOverlay?: string;
  rainbowGradient?: string;
  isStar?: boolean;
}

// Full 6-color LGBT Pride spectrum: Red, Orange, Yellow, Green, Blue, Purple
export const PRIDE_6_STOPS = [
  '#ff3b30',
  '#ff9500',
  '#ffd60a',
  '#34c759',
  '#0a84ff',
  '#bf5af2',
];

export const PRIDE_RAINBOW_GRADIENT =
  'linear-gradient(125deg, #ff3b30 0%, #ff9500 20%, #ffd60a 40%, #34c759 60%, #0a84ff 80%, #bf5af2 100%)';

export const STAR_REFERENCE_IMAGE = '/assets/aistudio/Screenshot_20261112_135152_Pinterest_feedf899.jpg';

export const ARCADE_CARD_ARTWORKS = {
  cyberDeck: arcadeCyberPosterImg,
  twinArcana: arcadeVoltFrameImg,
  tcgTemplate: arcadeLegendHudImg,
  prismDuelist: arcadePrismDuelistImg,
};

export const AVATAR_FRAME_ARTWORKS = {
  tactileFestive: frameTactileFestiveImg,
  animeCel: frameAnimeCelImg,
  obsidian3d: frameObsidian3dImg,
};

export const COLLECTABLE_CARD_ARTWORKS = {
  championTrophy: collectableTrophyImg,
  cyberVisor: collectableVisorImg,
  nitroCore: collectableNitroImg,
};

export const MUSE_FIBER_OVERLAY =
  'repeating-linear-gradient(45deg, rgba(192, 132, 252, 0.08) 0px, rgba(192, 132, 252, 0.08) 2px, transparent 2px, transparent 7px), repeating-linear-gradient(-45deg, rgba(255, 255, 255, 0.04) 0px, rgba(255, 255, 255, 0.04) 2px, transparent 2px, transparent 7px)';

export const RARITY_STYLES: Record<StyleRarity, RarityVisualConfig> = {
  Blue: {
    label: 'Blue',
    color: '#38bdf8',
    secondary: '#0284c7',
    bg: 'rgba(56, 189, 248, 0.16)',
    cardBg: 'linear-gradient(155deg, rgba(14, 165, 233, 0.22) 0%, #091322 56%, #06090f 100%)',
    border: 'rgba(56, 189, 248, 0.65)',
    glow: '0 10px 30px rgba(56, 189, 248, 0.22)',
    badge: 'bg-sky-500/20 text-sky-200 border-sky-400/60',
    accentGradient: 'linear-gradient(90deg, #7dd3fc, #38bdf8, #0ea5e9)',
  },
  Pink: {
    label: 'Pink',
    color: '#f472b6',
    secondary: '#db2777',
    bg: 'rgba(244, 114, 182, 0.17)',
    cardBg: 'linear-gradient(155deg, rgba(236, 72, 153, 0.22) 0%, #1d0c19 58%, #07090f 100%)',
    border: 'rgba(244, 114, 182, 0.68)',
    glow: '0 12px 32px rgba(244, 114, 182, 0.24)',
    badge: 'bg-pink-500/20 text-pink-200 border-pink-400/65',
    accentGradient: 'linear-gradient(90deg, #f9a8d4, #f472b6, #ec4899)',
  },
  Purple: {
    label: 'Purple',
    color: '#c084fc',
    secondary: '#9333ea',
    bg: 'rgba(168, 85, 247, 0.18)',
    cardBg: 'linear-gradient(155deg, rgba(168, 85, 247, 0.24) 0%, #140b22 58%, #07090f 100%)',
    border: 'rgba(192, 132, 252, 0.7)',
    glow: '0 12px 32px rgba(168, 85, 247, 0.28)',
    badge: 'bg-purple-500/25 text-purple-200 border-purple-400/65',
    accentGradient: 'linear-gradient(90deg, #d8b4fe, #c084fc, #9333ea)',
    fiberOverlay: MUSE_FIBER_OVERLAY,
  },
  Gold: {
    label: 'Gold',
    color: '#fbbf24',
    secondary: '#d97706',
    bg: 'rgba(251, 191, 36, 0.18)',
    cardBg: 'linear-gradient(155deg, rgba(251, 191, 36, 0.25) 0%, #1a1205 58%, #07090f 100%)',
    border: 'rgba(251, 191, 36, 0.76)',
    glow: '0 12px 34px rgba(251, 191, 36, 0.28)',
    badge: 'bg-amber-500/25 text-amber-200 border-amber-400/75',
    accentGradient: 'linear-gradient(90deg, #fde047, #fbbf24, #f59e0b)',
  },
  Star: {
    label: 'LGBT Star',
    color: '#ffd60a',
    secondary: '#0a84ff',
    bg: 'rgba(191, 90, 242, 0.2)',
    cardBg:
      'linear-gradient(135deg, rgba(255,59,48,0.18) 0%, rgba(255,149,0,0.16) 20%, rgba(255,214,10,0.15) 40%, rgba(52,199,89,0.16) 60%, rgba(10,132,255,0.18) 80%, rgba(191,90,242,0.22) 100%), #080910',
    border: 'rgba(255, 214, 10, 0.72)',
    glow: '0 12px 38px rgba(191, 90, 242, 0.3), 0 0 22px rgba(10, 132, 255, 0.22)',
    badge: 'text-white border-white/50',
    accentGradient: PRIDE_RAINBOW_GRADIENT,
    rainbowGradient: PRIDE_RAINBOW_GRADIENT,
    isStar: true,
  },
};

export const SLOT_ICON_MAP: Record<StyleSlotTitle, LucideIcon> = {
  'Profile Picture Effect': Sparkles,
  'Level Metrics': Gauge,
  'Profile Banner': PanelTop,
  'Profile Card Banner': CreditCard,
  'Profile Hover Banner': MousePointerClick,
  'Profile Picture Shape': Shapes,
  'Comments Cover': MessageSquare,
  'Profile Background': ImageIcon,
  'Chat Icons': MessageCircle,
  'Arcade Items': Gamepad2,
  Pets: Heart,
};

export const TAG_ICON_MAP: Record<string, LucideIcon> = {
  All: Sparkles,
  'Profile Picture Effect': Sparkles,
  'Level Metrics': Gauge,
  'Profile Banner': PanelTop,
  'Profile Card Banner': CreditCard,
  'Profile Hover Banner': MousePointerClick,
  'Profile Picture Shape': Shapes,
  'Comments Cover': MessageSquare,
  'Profile Background': ImageIcon,
  'Chat Icons': MessageCircle,
  Heart: Heart,
  Luckleaf: Clover,
  Neon: Zap,
  Holo: Layers,
  Prism: Gem,
  Cyber: Cpu,
  Gold: Crown,
  Animated: Play,
  Crest: Shield,
  'Arcade Items': Gamepad2,
  Pets: Heart,
  'TCG Decks': CreditCard,
  'Dice & Odds': Dices,
  'Arena FX': Flame,
  Companions: Star,
};

export const TAG_IMAGE_MAP: Record<string, string> = {
  All: SHATTER_IMAGES.crystal,
  'Profile Picture Effect': SHATTER_IMAGES.portrait,
  'Level Metrics': SHATTER_IMAGES.gaming,
  'Profile Banner': '/assets/banners/banner_4.jpg',
  'Profile Card Banner': '/assets/banners/banner_7.jpg',
  'Profile Hover Banner': '/assets/banners/banner_5.jpg',
  'Profile Picture Shape': SHATTER_IMAGES.crystal,
  'Comments Cover': SHATTER_IMAGES.chat,
  'Profile Background': SHATTER_IMAGES.city,
  'Chat Icons': SHATTER_IMAGES.collectible,
  Heart: SHATTER_IMAGES.creative,
  Luckleaf: SHATTER_IMAGES.arena,
  Neon: SHATTER_IMAGES.portrait,
  Holo: SHATTER_IMAGES.studio,
  Prism: SHATTER_IMAGES.crystal,
  Cyber: ARCADE_CARD_ARTWORKS.cyberDeck,
  Gold: exclusiveSolarImg,
  Animated: STAR_REFERENCE_IMAGE,
  Crest: ARCADE_CARD_ARTWORKS.twinArcana,
  'Arcade Items': ARCADE_CARD_ARTWORKS.cyberDeck,
  Pets: petFoxImg,
  'TCG Decks': ARCADE_CARD_ARTWORKS.tcgTemplate,
  'Dice & Odds': powerupDoubleLuckImg,
  'Arena FX': ARCADE_CARD_ARTWORKS.twinArcana,
  Companions: petDragonImg,
};

export const PROFILE_ELEMENT_TAGS = [
  'All',
  'Profile Picture Effect',
  'Level Metrics',
  'Profile Banner',
  'Profile Card Banner',
  'Profile Hover Banner',
  'Profile Picture Shape',
  'Comments Cover',
  'Profile Background',
  'Chat Icons',
  'Heart',
  'Luckleaf',
  'Neon',
  'Holo',
  'Prism',
  'Gold',
  'Animated',
];

export const ARCADE_PET_TAGS = [
  'All',
  'Arcade Items',
  'Pets',
  'TCG Decks',
  'Dice & Odds',
  'Arena FX',
  'Companions',
  'Gold',
  'Animated',
];

export const LUCISTYLE_UTILITIES: LuciStyleUtility[] = [
  // 1. PROFILE PICTURE EFFECT / FRAMES (Distinct AI Styles: 2D Anime Cel, 3D Obsidian Gold, Tactile Stitched)
  {
    id: 'ls-effect-prism',
    name: 'Sakura Prism Anime Frame',
    slotTitle: 'Profile Picture Effect',
    group: 'profile',
    themeTag: 'Neon',
    rarity: 'Star',
    cost: 290,
    utility: '2D anime cel-shaded prism shard & blossom profile frame with luminous cyan-magenta inked edgework.',
    tags: ['Profile Picture Effect', 'Animated', 'Neon', 'Prism'],
    shares: 4120,
    accentFrom: '#748ffc',
    accentTo: '#ff875c',
    previewTag: 'ANIME CEL',
    previewImage: frameAnimeCelImg,
    effectKind: 'starlight-sparks',
  },
  {
    id: 'ls-effect-gold',
    name: 'Obsidian Amber 3D Frame',
    slotTitle: 'Profile Picture Effect',
    group: 'profile',
    themeTag: 'Gold',
    rarity: 'Gold',
    cost: 210,
    utility: 'Sculpted 3D metallic peach-gold & beveled obsidian frame studded with faceted amber corner gems.',
    tags: ['Profile Picture Effect', 'Gold', 'Animated'],
    shares: 2680,
    accentFrom: '#fde047',
    accentTo: '#f59e0b',
    previewTag: '3D SCULPT',
    previewImage: frameObsidian3dImg,
    effectKind: 'gold-orbit',
  },
  {
    id: 'ls-effect-sakura',
    name: 'Coral Stitch Tactile Frame',
    slotTitle: 'Profile Picture Effect',
    group: 'profile',
    themeTag: 'Holo',
    rarity: 'Pink',
    cost: 135,
    utility: 'Handcrafted scalloped stitched coral & candy-stripe tactile frame inspired by festival collectibles.',
    tags: ['Profile Picture Effect', 'Holo', 'Animated'],
    shares: 1940,
    accentFrom: '#f9a8d4',
    accentTo: '#ec4899',
    previewTag: 'TACTILE CRAFT',
    previewImage: frameTactileFestiveImg,
    effectKind: 'sakura-pulse',
  },

  // 2. LEVEL METRICS
  {
    id: 'ls-metrics-star',
    name: 'Rainbow Spectrum Loop Metrics',
    slotTitle: 'Level Metrics',
    group: 'profile',
    themeTag: 'Prism',
    rarity: 'Star',
    cost: 260,
    utility: 'Full-loop XP gauge & faceted crest badge rendered in glossy blue-purple-pink-coral LGBT gradient.',
    tags: ['Level Metrics', 'Prism', 'Animated'],
    shares: 3490,
    accentFrom: '#748ffc',
    accentTo: '#ff875c',
    previewTag: 'LGBT METRICS',
    previewImage: STAR_REFERENCE_IMAGE,
    metricPreset: 'star-spectrum',
  },
  {
    id: 'ls-metrics-cobalt',
    name: 'Cobalt Voltage Gauge',
    slotTitle: 'Level Metrics',
    group: 'profile',
    themeTag: 'Neon',
    rarity: 'Blue',
    cost: 95,
    utility: 'Sharp sky-cobalt SVG progress loop and electric diamond shield around your LVL counter.',
    tags: ['Level Metrics', 'Neon'],
    shares: 2810,
    accentFrom: '#7dd3fc',
    accentTo: '#0284c7',
    previewTag: 'BLUE GAUGE',
    previewImage: SHATTER_IMAGES.gaming,
    metricPreset: 'cobalt-loop',
  },
  {
    id: 'ls-metrics-gold',
    name: 'Imperial Gold Crest Metrics',
    slotTitle: 'Level Metrics',
    group: 'profile',
    themeTag: 'Gold',
    rarity: 'Gold',
    cost: 220,
    utility: 'Molten gold loop tracker with embossed crest plating and live XP percentage sparkline.',
    tags: ['Level Metrics', 'Gold', 'Crest'],
    shares: 2340,
    accentFrom: '#fde047',
    accentTo: '#d97706',
    previewTag: 'GOLD METRICS',
    previewImage: exclusiveSolarImg,
    metricPreset: 'royal-gold',
  },

  // 3. PROFILE BANNER
  {
    id: 'ls-banner-volt',
    name: 'Storm Volt Spectrum Banner',
    slotTitle: 'Profile Banner',
    group: 'profile',
    themeTag: 'Neon',
    rarity: 'Star',
    cost: 280,
    utility: 'Full-width hero header banner strip with glossy spectrum shimmer across profile headers.',
    tags: ['Profile Banner', 'Neon', 'Animated'],
    shares: 3790,
    accentFrom: '#748ffc',
    accentTo: '#ff875c',
    previewTag: 'STAR BANNER',
    previewImage: '/assets/banners/banner_4.jpg',
    bannerId: 'lightning-storm',
  },
  {
    id: 'ls-banner-crimson',
    name: 'Sovereign Gold Wyrm Banner',
    slotTitle: 'Profile Banner',
    group: 'profile',
    themeTag: 'Gold',
    rarity: 'Gold',
    cost: 240,
    utility: 'Gilded dragon-flame banner artwork spanning the top strip of your profile showcase.',
    tags: ['Profile Banner', 'Gold', 'Animated'],
    shares: 2050,
    accentFrom: '#fbbf24',
    accentTo: '#f59e0b',
    previewTag: 'GOLD BANNER',
    previewImage: '/assets/banners/banner_7.jpg',
    bannerId: 'dragon-flame',
  },

  // 4. PROFILE CARD BANNER
  {
    id: 'ls-cardbanner-muse',
    name: 'Muse Velvet Carbon Card Banner',
    slotTitle: 'Profile Card Banner',
    group: 'profile',
    themeTag: 'Prism',
    rarity: 'Purple',
    cost: 175,
    utility: 'Woven purple fiber backdrop & top trim applied directly onto your sticky Profile Information Card.',
    tags: ['Profile Card Banner', 'Prism', 'Holo'],
    shares: 2630,
    accentFrom: '#d8b4fe',
    accentTo: '#9333ea',
    previewTag: 'PURPLE CARD',
    previewImage: '/assets/banners/banner_3.jpg',
    bannerId: 'music-wave',
  },
  {
    id: 'ls-cardbanner-sakura',
    name: 'Neon Luv Pop Card Banner',
    slotTitle: 'Profile Card Banner',
    group: 'profile',
    themeTag: 'Holo',
    rarity: 'Pink',
    cost: 145,
    utility: 'Vibrant pink comic-pop backdrop pattern wrapping your left sticky Profile Card container.',
    tags: ['Profile Card Banner', 'Holo'],
    shares: 2180,
    accentFrom: '#f9a8d4',
    accentTo: '#db2777',
    previewTag: 'PINK CARD',
    previewImage: '/assets/banners/banner_6.jpg',
    bannerId: 'comic-luv',
  },

  // 5. PROFILE HOVER BANNER
  {
    id: 'ls-hover-sapphire',
    name: 'Sapphire Starlight Hover Banner',
    slotTitle: 'Profile Hover Banner',
    group: 'profile',
    themeTag: 'Holo',
    rarity: 'Blue',
    cost: 120,
    utility: 'Refractive sky-blue hover banner displayed in the header strip whenever users hover your handle.',
    tags: ['Profile Hover Banner', 'Holo', 'Neon'],
    shares: 2410,
    accentFrom: '#7dd3fc',
    accentTo: '#0ea5e9',
    previewTag: 'BLUE HOVER',
    previewImage: '/assets/banners/banner_5.jpg',
    bannerId: 'cosmic-starburst',
  },
  {
    id: 'ls-hover-star',
    name: 'Pride Sparkle Hover Matrix',
    slotTitle: 'Profile Hover Banner',
    group: 'profile',
    themeTag: 'Prism',
    rarity: 'Star',
    cost: 270,
    utility: 'Glossy blue-to-coral sparkle hover banner header & ambient border glow on chat hover.',
    tags: ['Profile Hover Banner', 'Prism', 'Animated'],
    shares: 3320,
    accentFrom: '#748ffc',
    accentTo: '#ff875c',
    previewTag: 'STAR HOVER',
    previewImage: STAR_REFERENCE_IMAGE,
    bannerId: 'prism-spark',
  },

  // 6. PROFILE PICTURE SHAPE (Heart, Luckleaf, Circle, Hex)
  {
    id: 'ls-shape-heart',
    name: 'Heart Silhouette Frame',
    slotTitle: 'Profile Picture Shape',
    group: 'profile',
    themeTag: 'Heart',
    rarity: 'Pink',
    cost: 150,
    utility: 'Precision SVG heart mask transforming your profile avatar across profile, hover card, and chat.',
    tags: ['Profile Picture Shape', 'Heart'],
    shares: 3890,
    accentFrom: '#f9a8d4',
    accentTo: '#ec4899',
    previewTag: 'HEART SHAPE',
    previewImage: SHATTER_IMAGES.portrait,
    shapeKind: 'heart',
  },
  {
    id: 'ls-shape-luckleaf',
    name: '4-Leaf Luckleaf Cutout',
    slotTitle: 'Profile Picture Shape',
    group: 'profile',
    themeTag: 'Luckleaf',
    rarity: 'Gold',
    cost: 215,
    utility: 'Four-leaf clover ("Luckleaf") botanical silhouette mask with gilded border highlight.',
    tags: ['Profile Picture Shape', 'Luckleaf', 'Gold'],
    shares: 2950,
    accentFrom: '#fde047',
    accentTo: '#f59e0b',
    previewTag: 'LUCKLEAF',
    previewImage: SHATTER_IMAGES.arena,
    shapeKind: 'luckleaf',
  },
  {
    id: 'ls-shape-circle',
    name: 'Pure Orbit Circle',
    slotTitle: 'Profile Picture Shape',
    group: 'profile',
    themeTag: 'Neon',
    rarity: 'Blue',
    cost: 65,
    utility: 'Crisp circular portrait mask with cobalt specular rim for clean modern creator profiles.',
    tags: ['Profile Picture Shape', 'Neon'],
    shares: 4520,
    accentFrom: '#7dd3fc',
    accentTo: '#0284c7',
    previewTag: 'CIRCLE SHAPE',
    previewImage: SHATTER_IMAGES.studio,
    shapeKind: 'circle',
  },
  {
    id: 'ls-shape-hex',
    name: 'Prism Cyber Hexagon',
    slotTitle: 'Profile Picture Shape',
    group: 'profile',
    themeTag: 'Prism',
    rarity: 'Purple',
    cost: 165,
    utility: 'Chamfered hexagonal silhouette with woven purple carbon sheen for tactical cyber aesthetics.',
    tags: ['Profile Picture Shape', 'Prism', 'Holo'],
    shares: 2480,
    accentFrom: '#d8b4fe',
    accentTo: '#9333ea',
    previewTag: 'HEX SHAPE',
    previewImage: SHATTER_IMAGES.crystal,
    shapeKind: 'hex',
  },

  // 7. COMMENTS COVER
  {
    id: 'ls-comment-purple',
    name: 'Muse Carbon Comment Cover',
    slotTitle: 'Comments Cover',
    group: 'profile',
    themeTag: 'Prism',
    rarity: 'Purple',
    cost: 155,
    utility: 'Purple fiber-weave thread wrapper, gradient username, and corner glow for all your comments.',
    tags: ['Comments Cover', 'Prism', 'Holo'],
    shares: 2890,
    accentFrom: '#d8b4fe',
    accentTo: '#9333ea',
    previewTag: 'MUSE COVER',
    previewImage: SHATTER_IMAGES.chat,
  },
  {
    id: 'ls-comment-star',
    name: 'Starlight Spectrum Comment Cover',
    slotTitle: 'Comments Cover',
    group: 'profile',
    themeTag: 'Animated',
    rarity: 'Star',
    cost: 275,
    utility: 'Glossy blue-to-coral LGBT gradient top strip & sparkle frame wrapping your discussion replies.',
    tags: ['Comments Cover', 'Animated', 'Neon'],
    shares: 3540,
    accentFrom: '#748ffc',
    accentTo: '#ff875c',
    previewTag: 'STAR COVER',
    previewImage: STAR_REFERENCE_IMAGE,
  },

  // 8. PROFILE BACKGROUND
  {
    id: 'ls-bg-gold',
    name: 'Gilded Skyline Profile Canvas',
    slotTitle: 'Profile Background',
    group: 'profile',
    themeTag: 'Gold',
    rarity: 'Gold',
    cost: 230,
    utility: 'Full-page architectural skyline backdrop bathed in warm luxury gold ambient glow.',
    tags: ['Profile Background', 'Gold', 'Prism'],
    shares: 2140,
    accentFrom: '#fde047',
    accentTo: '#f59e0b',
    previewTag: 'GOLD CANVAS',
    previewImage: SHATTER_IMAGES.city,
  },
  {
    id: 'ls-bg-blue',
    name: 'Midnight Cobalt Grid Canvas',
    slotTitle: 'Profile Background',
    group: 'profile',
    themeTag: 'Neon',
    rarity: 'Blue',
    cost: 90,
    utility: 'Clean deep cobalt neon grid atmosphere wrapping your entire profile page.',
    tags: ['Profile Background', 'Neon'],
    shares: 1980,
    accentFrom: '#7dd3fc',
    accentTo: '#0284c7',
    previewTag: 'BLUE CANVAS',
    previewImage: SHATTER_IMAGES.arena,
  },

  // 9. CHAT ICONS
  {
    id: 'ls-chaticon-star',
    name: 'Prism Sparkle Chat Badge',
    slotTitle: 'Chat Icons',
    group: 'profile',
    themeTag: 'Animated',
    rarity: 'Star',
    cost: 195,
    utility: 'Rainbow-spectrum star crest pinned next to your name in the Chat Bar & hover cards.',
    tags: ['Chat Icons', 'Animated', 'Prism'],
    shares: 3290,
    accentFrom: '#748ffc',
    accentTo: '#ff875c',
    previewTag: 'STAR CHAT ICON',
    previewImage: STAR_REFERENCE_IMAGE,
    chatIconKind: 'star-clover',
  },
  {
    id: 'ls-chaticon-gold',
    name: 'Imperial Crown Chat Emblem',
    slotTitle: 'Chat Icons',
    group: 'profile',
    themeTag: 'Gold',
    rarity: 'Gold',
    cost: 160,
    utility: 'Glowing gold flame-crown emblem distinguishing VIP creators across ChatBar tiles.',
    tags: ['Chat Icons', 'Gold', 'Crest'],
    shares: 2540,
    accentFrom: '#fde047',
    accentTo: '#d97706',
    previewTag: 'GOLD CHAT ICON',
    previewImage: exclusiveSolarImg,
    chatIconKind: 'gold-flame',
  },
  {
    id: 'ls-chaticon-pink',
    name: 'Velvet Heart Chat Sigil',
    slotTitle: 'Chat Icons',
    group: 'profile',
    themeTag: 'Heart',
    rarity: 'Pink',
    cost: 110,
    utility: 'Luminous pink heart sigil badge beside your chat handle in Messages & Intimacy tabs.',
    tags: ['Chat Icons', 'Heart'],
    shares: 2110,
    accentFrom: '#f9a8d4',
    accentTo: '#ec4899',
    previewTag: 'PINK CHAT ICON',
    previewImage: SHATTER_IMAGES.creative,
    chatIconKind: 'pink-heart',
  },

  // 10. ARCADE ITEMS — Collector TCG Cards generated in cyber-poster, volt-frame & legend-hud styles
  {
    id: 'ls-arcade-cyberdeck',
    name: 'Aonik Cyber Foil Card',
    slotTitle: 'Arcade Items',
    group: 'arcade',
    themeTag: 'TCG Decks',
    rarity: 'Star',
    cost: 340,
    utility: 'Limited 2077 cyber-character collector card with corner energy telemetry & holographic foil trim.',
    tags: ['Arcade Items', 'TCG Decks', 'Animated'],
    shares: 4180,
    accentFrom: '#ff2e93',
    accentTo: '#38bdf8',
    previewTag: 'SERIES 2077',
    previewImage: ARCADE_CARD_ARTWORKS.cyberDeck,
    arcadeStat: 'x2.60 DECK FOIL',
    cardSeries: 'SERIES 2077 · AONIK-01',
    cardVariant: 'cyber-poster',
    cardPower: 30,
    cardAtk: 10,
    cardSubtitle: 'CYBER OPERATIVE',
  },
  {
    id: 'ls-arcade-twinarcana',
    name: 'Volt Surge Crest Card',
    slotTitle: 'Arcade Items',
    group: 'arcade',
    themeTag: 'Arena FX',
    rarity: 'Gold',
    cost: 295,
    utility: 'Comic high-voltage lightning crest card energizing Ace Hunter, Slots & Wild Hunt rounds.',
    tags: ['Arcade Items', 'Arena FX', 'Gold', 'TCG Decks'],
    shares: 3670,
    accentFrom: '#facc15',
    accentTo: '#22d3ee',
    previewTag: 'VOLT SURGE 99',
    previewImage: ARCADE_CARD_ARTWORKS.twinArcana,
    arcadeStat: '+24% CRIT ODDS',
    cardSeries: 'VOLT EDITION · CREST-99',
    cardVariant: 'volt-frame',
    cardPower: 99,
    cardAtk: 8,
    cardDef: 6,
    cardSubtitle: 'LIGHTNING VANGUARD',
  },
  {
    id: 'ls-arcade-legendplate',
    name: 'Solaris Legend HUD Card',
    slotTitle: 'Arcade Items',
    group: 'arcade',
    themeTag: 'Dice & Odds',
    rarity: 'Pink',
    cost: 225,
    utility: 'Chamfered pink-violet cosmic TCG HUD plate with ATK 5 / DEF 2 combat stats & jackpot aura.',
    tags: ['Arcade Items', 'TCG Decks', 'Dice & Odds', 'Arena FX'],
    shares: 2940,
    accentFrom: '#f472b6',
    accentTo: '#9333ea',
    previewTag: 'LEGEND 5 / 2',
    previewImage: ARCADE_CARD_ARTWORKS.tcgTemplate,
    arcadeStat: '+18% JACKPOT FOIL',
    cardSeries: 'SOLARIS · LEGEND',
    cardVariant: 'legend-hud',
    cardAtk: 5,
    cardDef: 2,
    cardSubtitle: 'ORBITAL COMMANDER',
  },
  {
    id: 'ls-arcade-prismduelist',
    name: 'Merry Neon Mint Card',
    slotTitle: 'Arcade Items',
    group: 'arcade',
    themeTag: 'TCG Decks',
    rarity: 'Blue',
    cost: 210,
    utility: 'Emerald-cyan street-poster collector card adding precision multiplier shine across Arcade drops.',
    tags: ['Arcade Items', 'TCG Decks', 'Animated'],
    shares: 2510,
    accentFrom: '#34d399',
    accentTo: '#38bdf8',
    previewTag: 'NEON MINT 28',
    previewImage: ARCADE_CARD_ARTWORKS.prismDuelist,
    arcadeStat: '+15% DROP PRECISION',
    cardSeries: 'SERIES 2077 · MINT-28',
    cardVariant: 'cyber-poster',
    cardPower: 28,
    cardAtk: 9,
    cardSubtitle: 'NETRUNNER DUELIST',
  },

  // 11. PETS (5 rarity palette)
  {
    id: 'ls-pet-wyrm',
    name: 'Starlight Spectrum Wyrm',
    slotTitle: 'Pets',
    group: 'arcade',
    themeTag: 'Companions',
    rarity: 'Star',
    cost: 420,
    utility: 'Apex LGBT sparkle-gradient dragon guardian amplifying Wild Hunt wins & passive LSC farm.',
    tags: ['Pets', 'Companions', 'Animated'],
    shares: 4820,
    accentFrom: '#748ffc',
    accentTo: '#ff875c',
    previewTag: 'STAR GUARDIAN',
    previewImage: petDragonImg,
    petStat: '+25% WIN STREAK AURA',
  },
  {
    id: 'ls-pet-lynx',
    name: 'Gilded Chrono Lynx Scout',
    slotTitle: 'Pets',
    group: 'arcade',
    themeTag: 'Companions',
    rarity: 'Gold',
    cost: 250,
    utility: 'Luxury gold lynx scout that tracks jackpot drops and boosts Arcade card bonuses.',
    tags: ['Pets', 'Companions', 'Gold'],
    shares: 2640,
    accentFrom: '#fbbf24',
    accentTo: '#d97706',
    previewTag: 'GOLD SCOUT',
    previewImage: petLynxImg,
    petStat: '+14% DROP RADAR',
  },
  {
    id: 'ls-pet-kitsune',
    name: 'Kitsune V9 Cyber Fox',
    slotTitle: 'Pets',
    group: 'arcade',
    themeTag: 'Companions',
    rarity: 'Purple',
    cost: 195,
    utility: 'Purple fiber-sheen cyber fox companion boosting daily XP synergy across Arcade lobbies.',
    tags: ['Pets', 'Companions', 'Animated'],
    shares: 3910,
    accentFrom: '#c084fc',
    accentTo: '#9333ea',
    previewTag: 'PURPLE FOX',
    previewImage: petFoxImg,
    petStat: '+12% ARCADE XP',
  },
  {
    id: 'ls-pet-owl',
    name: 'Cobalt Signal Owl',
    slotTitle: 'Pets',
    group: 'arcade',
    themeTag: 'Companions',
    rarity: 'Blue',
    cost: 90,
    utility: 'Crisp blue cyber owl companion scanning late-night streams and live dice odds.',
    tags: ['Pets', 'Companions'],
    shares: 1940,
    accentFrom: '#7dd3fc',
    accentTo: '#0284c7',
    previewTag: 'BLUE OWL',
    previewImage: petOwlImg,
    petStat: '+8% NIGHT SYNERGY',
  },
];

export interface MarketSellListing {
  id: string;
  seller: string;
  price: number;
  edition: string;
  listedAt: string;
  isMine?: boolean;
}

export interface MarketSoldEntry {
  id: string;
  buyer: string;
  seller: string;
  price: number;
  soldAt: string;
}

export function getInitialSellListings(item: LuciStyleUtility): MarketSellListing[] {
  return [
    {
      id: `${item.id}-sell-1`,
      seller: '@NovaCraft',
      price: Math.max(25, item.cost - 10),
      edition: '#042',
      listedAt: '4m ago',
    },
    {
      id: `${item.id}-sell-2`,
      seller: '@Vespera',
      price: item.cost,
      edition: '#108',
      listedAt: '19m ago',
    },
    {
      id: `${item.id}-sell-3`,
      seller: '@AetherFox',
      price: item.cost + 25,
      edition: '#219',
      listedAt: '47m ago',
    },
  ];
}

export function getInitialSoldHistory(item: LuciStyleUtility): MarketSoldEntry[] {
  return [
    {
      id: `${item.id}-sold-1`,
      buyer: '@PixelMuse',
      seller: '@KuroStudio',
      price: item.cost,
      soldAt: '3m ago',
    },
    {
      id: `${item.id}-sold-2`,
      buyer: '@Solaris99',
      seller: '@AriaVolt',
      price: Math.max(20, item.cost - 5),
      soldAt: '16m ago',
    },
    {
      id: `${item.id}-sold-3`,
      buyer: '@LuxVibe',
      seller: '@ZenithLab',
      price: item.cost + 15,
      soldAt: '1h ago',
    },
  ];
}
