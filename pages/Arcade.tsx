import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Gamepad2,
  History,
  Coins,
  Bot,
  Zap,
  ShieldCheck,
  Sparkles,
  Play,
  Square,
  Lock,
  Sliders,
  X,
  ArrowRight,
  Loader2,
  Utensils,
  Wifi,
  Moon,
  Heart,
  AlertTriangle,
  Trophy,
  Star,
  Check,
  Clock,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import arcadeHeroBannerImg from '../src/assets/images/arcade_hero_banner_1795359102893.jpg';
import arcadeClownMasterBanner from '../src/assets/images/arcade_clown_master_banner_1795766408310.jpg';
import game3dCrystalsMiner from '../src/assets/images/game_3d_crystals_miner_1795766406545.jpg';
import game3dCoinWheel from '../src/assets/images/game_3d_coin_wheel_1795766406591.jpg';
import game3dNeonDice from '../src/assets/images/game_3d_neon_dice_1795766407526.jpg';
import game3dTreasureCards from '../src/assets/images/game_3d_treasure_cards_1795766408332.jpg';
import game3dCyberSlots from '../src/assets/images/game_3d_cyber_slots_1795766408305.jpg';
import petByteImg from '../src/assets/images/pet_rusty_byte_1795358500233.jpg';
import petOwlImg from '../src/assets/images/pet_neon_owl_1795358499737.jpg';
import petCrabImg from '../src/assets/images/pet_volt_crab_1795358500179.jpg';
import petFoxImg from '../src/assets/images/pet_cyber_fox_1795358500118.jpg';
import petLynxImg from '../src/assets/images/pet_chrono_lynx_1795358500431.jpg';
import petDragonImg from '../src/assets/images/pet_quantum_dragon_1795358500234.jpg';
import powerupDoublePetsImg from '../src/assets/images/powerup_double_pets_1795362818269.jpg';
import powerupDoublePointsImg from '../src/assets/images/powerup_double_points_1795362820862.jpg';
import powerupInsuranceImg from '../src/assets/images/powerup_insurance_1795362821690.jpg';
import powerupDoubleLuckImg from '../src/assets/images/powerup_double_luck_1795362822508.jpg';
import powerupTryAgainImg from '../src/assets/images/powerup_try_again_1795362821936.jpg';
import powerupTurboSurgeImg from '../src/assets/images/powerup_turbo_surge_1795362821294.jpg';
import foodByteKibbleImg from '../src/assets/images/food_byte_kibble_1795362821353.jpg';
import foodNeonBerryImg from '../src/assets/images/food_neon_berry_1795362821575.jpg';
import foodOmegaFeastImg from '../src/assets/images/food_omega_feast_1795362821526.jpg';
import { api } from '../services/api';
import { db } from '../services/db';
import { ContentHeader } from '../components/ContentHeader';
import { JackpotHeader, JackpotPoolType } from '../components/games/JackpotHeader';
import { SynergyParticles } from '../components/games/SynergyParticles';
import { filterByMultiTagsAndQuery, toggleTagSelection } from '../utils/tagFilter';
import { LUCISTYLE_UTILITIES, LuciStyleUtility } from '../utils/lucistyleData';
import { ArcadeTcgCardPreview } from '../components/LuciStyleLiveContainer';
import { useEquippedLuciStyle } from '../services/lucistyleService';
import {
  ARCADE_GAMES_CATALOG,
  ARCADE_PETS_CATALOG,
  ARCADE_PETS_UPDATED_EVENT,
  ArcadePetDef,
  ArcadePetState,
  PET_FOOD_CATALOG,
  PetFoodDef,
  acquirePetByPurchase,
  assignPetToGame,
  buyPetFood,
  checkPetGameSynergy,
  computePetIncomeRates,
  feedPetAndStopDeployment,
  getArcadePetState,
  getPetXpToNextLevel,
  saveArcadePetState,
  unlockGameByPayment,
  getArcadeGameReviews,
  submitArcadeGameReview,
  ArcadeGameReview,
} from '../services/arcadePetService';

type PowerUpKind =
  | 'Double Pets Income'
  | 'Double Points'
  | 'Insurance'
  | 'Double Luck'
  | 'Try Again'
  | 'Power Ups';

interface ArcadePowerUp {
  id: string;
  name: string;
  kind: PowerUpKind;
  shortLabel: string;
  durationSeconds: number;
  durationLabel: string;
  cost: number;
  accentFrom: string;
  accentTo: string;
  badgeText: string;
}

const ARCADE_POWERUPS: ArcadePowerUp[] = [
  {
    id: 'pu-double-pets',
    name: 'Double Pets Income',
    kind: 'Double Pets Income',
    shortLabel: '2x passive farm on all deployed pets',
    durationSeconds: 1800,
    durationLabel: '30m',
    cost: 120,
    accentFrom: '#10b981',
    accentTo: '#06b6d4',
    badgeText: '2X PETS',
  },
  {
    id: 'pu-double-points',
    name: 'Double Points',
    kind: 'Double Points',
    shortLabel: '2x leaderboard & round score',
    durationSeconds: 2700,
    durationLabel: '45m',
    cost: 100,
    accentFrom: '#f59e0b',
    accentTo: '#fb8a55',
    badgeText: '2X SCORE',
  },
  {
    id: 'pu-insurance',
    name: 'Wager Insurance',
    kind: 'Insurance',
    shortLabel: '50% LSC loss protection rebate',
    durationSeconds: 3600,
    durationLabel: '60m',
    cost: 100,
    accentFrom: '#3b82f6',
    accentTo: '#6366f1',
    badgeText: '50% COVER',
  },
  {
    id: 'pu-double-luck',
    name: 'Double Luck',
    kind: 'Double Luck',
    shortLabel: '2x bonus wheel & rare multiplier odds',
    durationSeconds: 1800,
    durationLabel: '30m',
    cost: 200,
    accentFrom: '#22c55e',
    accentTo: '#14b8a6',
    badgeText: '2X ODDS',
  },
  {
    id: 'pu-try-again',
    name: 'Try Again',
    kind: 'Try Again',
    shortLabel: 'Free instant reroll on bust',
    durationSeconds: 1200,
    durationLabel: '20m',
    cost: 50,
    accentFrom: '#ec4899',
    accentTo: '#8b5cf6',
    badgeText: 'REROLL',
  },
  {
    id: 'pu-turbo-surge',
    name: 'Turbo Surge',
    kind: 'Power Ups',
    shortLabel: '+25% global payout surge',
    durationSeconds: 2400,
    durationLabel: '40m',
    cost: 150,
    accentFrom: '#fb8a55',
    accentTo: '#ef4444',
    badgeText: '+25% SURGE',
  },
];

const formatCountdown = (totalSeconds: number) => {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const days = Math.floor(clamped / 86400);
  const hrs = Math.floor((clamped % 86400) / 3600);
  const mins = Math.floor((clamped % 3600) / 60);
  const secs = clamped % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  if (days > 0) return `${days}d ${pad(hrs)}:${pad(mins)}:${pad(secs)}`;
  if (hrs > 0) return `${pad(hrs)}:${pad(mins)}:${pad(secs)}`;
  return `${pad(mins)}:${pad(secs)}`;
};

const PET_IMAGE_MAP: Record<string, string> = {
  'pet-byte': petByteImg,
  'pet-owl': petOwlImg,
  'pet-crab': petCrabImg,
  'pet-fox': petFoxImg,
  'pet-lynx': petLynxImg,
  'pet-dragon': petDragonImg,
};

const POWERUP_IMAGE_MAP: Record<string, string> = {
  'pu-double-pets': powerupDoublePetsImg,
  'pu-double-points': powerupDoublePointsImg,
  'pu-insurance': powerupInsuranceImg,
  'pu-double-luck': powerupDoubleLuckImg,
  'pu-try-again': powerupTryAgainImg,
  'pu-turbo-surge': powerupTurboSurgeImg,
};

const FOOD_IMAGE_MAP: Record<string, string> = {
  'food-kibble': foodByteKibbleImg,
  'food-berry': foodNeonBerryImg,
  'food-feast': foodOmegaFeastImg,
};

const STAR_LGBT_GRADIENT =
  'linear-gradient(125deg, #ff3b30 0%, #ff9500 20%, #ffd60a 40%, #34c759 60%, #0a84ff 80%, #bf5af2 100%)';

const STAR_LGBT_SIX_STOPS = ['#ff3b30', '#ff9500', '#ffd60a', '#34c759', '#0a84ff', '#bf5af2'];

const RARITY_STYLES: Record<
  ArcadePetDef['rarity'],
  {
    label: string;
    badge: string;
    border: string;
    borderHex: string;
    accent: string;
    buttonBg: string;
    buttonText: string;
    isGradient?: boolean;
  }
> = {
  Common: {
    label: 'Blue',
    badge: 'bg-sky-500/20 text-sky-300 border-sky-400/50',
    border: 'border-sky-400/40 hover:border-sky-400/75',
    borderHex: 'rgba(56, 189, 248, 0.55)',
    accent: '#38bdf8',
    buttonBg: 'linear-gradient(90deg, #38bdf8, #3b82f6)',
    buttonText: '#031324',
  },
  Rare: {
    label: 'Pink',
    badge: 'bg-pink-500/20 text-pink-300 border-pink-400/55',
    border: 'border-pink-400/45 hover:border-pink-400/80',
    borderHex: 'rgba(244, 114, 182, 0.58)',
    accent: '#f472b6',
    buttonBg: 'linear-gradient(90deg, #f472b6, #ec4899)',
    buttonText: '#230617',
  },
  Epic: {
    label: 'Purple',
    badge: 'bg-purple-500/20 text-purple-300 border-purple-400/55',
    border: 'border-purple-400/45 hover:border-purple-400/80',
    borderHex: 'rgba(192, 132, 252, 0.6)',
    accent: '#c084fc',
    buttonBg: 'linear-gradient(90deg, #c084fc, #a855f7)',
    buttonText: '#1a062b',
  },
  Legendary: {
    label: 'Gold',
    badge: 'bg-amber-500/25 text-amber-300 border-amber-400/65',
    border: 'border-amber-400/55 hover:border-amber-400/90',
    borderHex: 'rgba(251, 191, 36, 0.7)',
    accent: '#fbbf24',
    buttonBg: 'linear-gradient(90deg, #fde047, #f59e0b)',
    buttonText: '#1c1202',
  },
  Star: {
    label: 'Star',
    badge: 'text-white border-white/55',
    border: 'border-amber-300/60',
    borderHex: 'rgba(255, 214, 10, 0.72)',
    accent: '#ffd60a',
    buttonBg: STAR_LGBT_GRADIENT,
    buttonText: '#ffffff',
    isGradient: true,
  },
};

const FoodIconThumb: React.FC<{ food: PetFoodDef; sizeClass?: string }> = ({
  food,
  sizeClass = 'w-10 h-10',
}) => {
  const [imgError, setImgError] = useState(false);
  const src = FOOD_IMAGE_MAP[food.id];

  if (!src || imgError) {
    return (
      <div
        className={`${sizeClass} rounded-[6px] flex items-center justify-center shrink-0 border border-white/15 bg-[#fb8a55]/20 text-[#fb8a55]`}
      >
        <Utensils size={16} />
      </div>
    );
  }

  return (
    <div className={`${sizeClass} rounded-[6px] shrink-0 border border-white/15 overflow-hidden bg-black/65 shadow-md`}>
      <img
        src={src}
        alt={food.name}
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className="w-full h-full object-cover"
      />
    </div>
  );
};

const PetPortrait: React.FC<{ pet: ArcadePetDef; sizeClass?: string }> = ({
  pet,
  sizeClass = 'w-16 h-16',
}) => {
  const [imgError, setImgError] = useState(false);
  const src = PET_IMAGE_MAP[pet.id];

  if (!src || imgError) {
    return (
      <div
        className={`${sizeClass} rounded-[6px] flex items-center justify-center shrink-0 border border-white/15 shadow-lg font-black text-white text-sm tracking-tight`}
        style={{ background: `linear-gradient(135deg, ${pet.accentFrom}44, ${pet.accentTo}33)` }}
      >
        {pet.name
          .split(' ')
          .map((w) => w[0])
          .join('')
          .slice(0, 2)}
      </div>
    );
  }

  return (
    <div
      className={`${sizeClass} rounded-[6px] shrink-0 border border-white/15 shadow-lg relative overflow-hidden bg-black/60`}
    >
      <img
        src={src}
        alt={pet.name}
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className="w-full h-full object-cover"
      />
    </div>
  );
};

const PowerUpLaunchpadCard: React.FC<{
  item: ArcadePowerUp;
  isActive: boolean;
  remainingSec: number;
  onToggle: (item: ArcadePowerUp) => void;
}> = ({ item, isActive, remainingSec, onToggle }) => {
  const [imgError, setImgError] = useState(false);
  const iconSrc = POWERUP_IMAGE_MAP[item.id];

  return (
    <div
      className="relative overflow-hidden bg-[#151820] rounded-[10px] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all"
      style={{
        boxShadow: isActive ? `0 8px 24px ${item.accentFrom}24` : undefined,
      }}
    >
      {/* 1. Icon + Title + Description */}
      <div className="flex items-center gap-3.5 min-w-0 flex-1">
        <div
          className="rounded-[9px] p-[1.5px] shrink-0"
          style={{ background: `linear-gradient(135deg, ${item.accentFrom}, ${item.accentTo})` }}
        >
          <div className="w-12 h-12 rounded-[7px] overflow-hidden bg-[#1a1e28] flex items-center justify-center">
            {iconSrc && !imgError ? (
              <img
                src={iconSrc}
                alt={item.name}
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="w-full h-full object-cover"
              />
            ) : item.kind === 'Double Pets Income' ? (
              <Bot size={20} style={{ color: item.accentFrom }} />
            ) : item.kind === 'Insurance' ? (
              <ShieldCheck size={20} style={{ color: item.accentFrom }} />
            ) : (
              <Zap size={20} fill="currentColor" style={{ color: item.accentFrom }} />
            )}
          </div>
        </div>

        <div className="min-w-0 flex-1 space-y-0.5">
          <h3 className="text-sm font-black text-white uppercase tracking-tight truncate">
            {item.name}
          </h3>
          <p className="text-xs text-gray-400 leading-snug truncate">
            {item.shortLabel}
          </p>
        </div>
      </div>

      {/* 2. Timer, Cost & Activation Action */}
      <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 shrink-0">
        <div className="rounded-[7px] bg-[#232836] px-3 py-2 flex items-center gap-2">
          <Clock size={11} className="text-[#fb8a55]" />
          <span className="text-xs font-black text-white tabular-nums">
            {item.durationLabel}
          </span>
        </div>

        <div className="rounded-[7px] bg-[#232836] px-3 py-2 flex items-center gap-1.5">
          <Coins size={11} className="text-yellow-400" />
          <span className="text-xs font-black text-yellow-400 tabular-nums">
            {item.cost} LSC
          </span>
        </div>

        <button
          type="button"
          onClick={() => onToggle(item)}
          title={isActive ? 'Click to deactivate power-up' : `Activate ${item.name} for ${item.cost} LSC`}
          className={`py-2 px-4 rounded-[8px] text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer shadow-lg hover:opacity-95 active:scale-[0.99] tabular-nums whitespace-nowrap min-w-[126px] ${
            isActive
              ? 'bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300'
              : ''
          }`}
          style={
            !isActive
              ? {
                  background: `linear-gradient(90deg, ${item.accentFrom}, ${item.accentTo})`,
                  color: '#14161e',
                }
              : undefined
          }
        >
          {isActive ? (
            <>
              <Clock size={13} /> {formatCountdown(remainingSec)}
            </>
          ) : (
            <>
              <Zap size={13} fill="currentColor" /> Activate
            </>
          )}
        </button>
      </div>
    </div>
  );
};

interface GameCardProps {
  id: string;
  title: string;
  desc: string;
  image: string;
  multiplier: string;
  category: string;
  unlockCost?: number;
  unlockSource?: 'paid' | 'dropped';
  activePet?: ArcadePetDef;
  synergyBonusPct?: number;
  isPromoted?: boolean;
}

const GAME_CARD_THEMES = [
  {
    accent: '#7dd3fc',
    buttonBg: '#93c5fd',
    border: 'rgba(125, 211, 252, 0.85)',
    glow: '0 12px 30px rgba(56, 189, 248, 0.22)',
  },
  {
    accent: '#a3e635',
    buttonBg: '#84cc16',
    border: 'rgba(163, 230, 53, 0.85)',
    glow: '0 12px 30px rgba(132, 204, 22, 0.22)',
  },
  {
    accent: '#d8b4fe',
    buttonBg: '#c084fc',
    border: 'rgba(192, 132, 252, 0.85)',
    glow: '0 12px 30px rgba(168, 85, 247, 0.24)',
  },
  {
    accent: '#fde047',
    buttonBg: '#facc15',
    border: 'rgba(250, 204, 21, 0.88)',
    glow: '0 12px 30px rgba(250, 204, 21, 0.22)',
  },
  {
    accent: '#fb7185',
    buttonBg: '#f43f5e',
    border: 'rgba(251, 113, 133, 0.85)',
    glow: '0 12px 30px rgba(244, 63, 94, 0.22)',
  },
  {
    accent: '#fdba74',
    buttonBg: '#fb8a55',
    border: 'rgba(251, 138, 85, 0.9)',
    glow: '0 12px 30px rgba(251, 138, 85, 0.25)',
  },
];

const GAME_CARD_META_BY_ID: Record<
  string,
  { offPct: number; plays: number; rating: string; themeIdx: number; blurb: string }
> = {
  miner: { offPct: 15, plays: 124, rating: '4.5', themeIdx: 0, blurb: 'Crack quantum crystals faster to stack instant LSC rewards.' },
  heads: { offPct: 30, plays: 84, rating: '4.8', themeIdx: 2, blurb: 'Call cosmic heads or tails in high-speed coin flip duels.' },
  rps: { offPct: 10, plays: 96, rating: '4.7', themeIdx: 1, blurb: 'Outsmart rival bots in tactical three-round cyber battles.' },
  wheel: { offPct: 15, plays: 148, rating: '4.9', themeIdx: 0, blurb: 'Spin the luminous jackpot wheel for multi-x payouts.' },
  guess: { offPct: 5, plays: 102, rating: '4.0', themeIdx: 3, blurb: 'Predict neural spikes higher or lower to climb the ladder.' },
  dice: { offPct: 20, plays: 112, rating: '4.6', themeIdx: 5, blurb: 'Roll charged dice under the neon dome for 5X combos.' },
  ace: { offPct: 35, plays: 96, rating: '4.7', themeIdx: 4, blurb: 'Track the glowing Ace across rapid holographic shuffles.' },
  crypto_slots: { offPct: 25, plays: 186, rating: '5.0', themeIdx: 2, blurb: 'Align rare cyber relics to trigger the 100X reel surge.' },
  roulette: { offPct: 15, plays: 132, rating: '4.6', themeIdx: 4, blurb: 'Lock your sector on crimson or obsidian for 14X returns.' },
  keno: { offPct: 10, plays: 74, rating: '4.4', themeIdx: 1, blurb: 'Select lucky grid coordinates as energy nodes ignite.' },
  blackjack: { offPct: 5, plays: 118, rating: '4.8', themeIdx: 3, blurb: 'Hit, double, or stand against the cyber dealer at 21.' },
  mines: { offPct: 30, plays: 142, rating: '4.9', themeIdx: 0, blurb: 'Extract hidden gems tile by tile while dodging traps.' },
  color: { offPct: 15, plays: 88, rating: '4.3', themeIdx: 5, blurb: 'Read the chromatic wave and ride winning streak multipliers.' },
  crazy: { offPct: 35, plays: 210, rating: '5.0', themeIdx: 2, blurb: 'Unlock bonus rounds up to 500X inside the mega wheel.' },
  double: { offPct: 10, plays: 91, rating: '4.5', themeIdx: 3, blurb: 'Double down every victorious flip before cashing out.' },
};

const ARCADE_GAME_3D_IMAGE_MAP: Record<string, string> = {
  miner: game3dCrystalsMiner,
  mines: game3dCrystalsMiner,
  keno: game3dCrystalsMiner,
  heads: game3dCoinWheel,
  wheel: game3dCoinWheel,
  crazy: game3dCoinWheel,
  rps: game3dNeonDice,
  guess: game3dNeonDice,
  dice: game3dNeonDice,
  ace: game3dTreasureCards,
  blackjack: game3dTreasureCards,
  double: game3dTreasureCards,
  crypto_slots: game3dCyberSlots,
  roulette: game3dCyberSlots,
  color: game3dCyberSlots,
};

const GameCard: React.FC<GameCardProps> = ({
  id,
  title,
  desc,
  image,
  multiplier,
  category,
  unlockSource,
  activePet,
  synergyBonusPct = 0,
  isPromoted = false,
}) => {
  const navigate = useNavigate();
  const isUnlocked = Boolean(unlockSource);
  const meta = GAME_CARD_META_BY_ID[id] || {
    offPct: 15,
    plays: 90,
    rating: '4.6',
    themeIdx: 0,
    blurb: desc,
  };

  return (
    <div
      onClick={() => navigate(`/arcade/${id}`)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && navigate(`/arcade/${id}`)}
      className="relative rounded-[12px] overflow-hidden bg-[#1a1e28] cursor-pointer group transition-all duration-300 hover:-translate-y-1 flex flex-col justify-between min-h-[244px]"
    >
      {/* Full-bleed Saturated 3D Portrait Artwork */}
      <img
        src={image}
        alt={title}
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover object-center saturate-125 group-hover:scale-105 transition-transform duration-500"
      />

      {/* Top & Deep Lower Gradient Scrim */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'linear-gradient(180deg, rgba(21,24,32,0.36) 0%, rgba(21,24,32,0.08) 42%, rgba(21,24,32,0.78) 72%, rgba(21,24,32,0.97) 100%)',
        }}
      />

      {synergyBonusPct > 0 && activePet && (
        <SynergyParticles
          rarity={activePet.rarity}
          primaryColor={activePet.accentFrom}
          secondaryColor="#fbbf24"
          density="compact"
        />
      )}

      {/* Top-Right Tags Only (no middle discount badge) */}
      <div className="relative z-20 flex items-center justify-end gap-1.5 p-2.5">
        {isPromoted && (
          <span className="px-1.5 py-0.5 rounded-[4px] bg-[#fb8a55] text-[#14161e] text-[8px] font-black uppercase tracking-wider">
            Promoted
          </span>
        )}
        {activePet ? (
          <span className="px-1.5 py-0.5 rounded-[4px] bg-[#151820]/85 text-[8px] font-black uppercase text-emerald-300 truncate max-w-[88px]">
            {activePet.name.split(' ')[0]} · Live
          </span>
        ) : isUnlocked ? (
          <span className="px-1.5 py-0.5 rounded-[4px] bg-[#151820]/85 text-[8px] font-black uppercase text-gray-200 truncate max-w-[88px]">
            {category}
          </span>
        ) : (
          <span className="px-1.5 py-0.5 rounded-[4px] bg-[#151820]/85 text-[8px] font-black uppercase text-gray-300">
            {multiplier}
          </span>
        )}
      </div>

      {/* Lower Content Stack: White Game Name + Stats (no Play Now or Favorite buttons inside card) */}
      <div className="relative z-20 mt-auto p-3 pt-6 flex items-end justify-between gap-2">
        <div className="min-w-0">
          <h3 className="text-base font-black text-white tracking-tight leading-tight truncate drop-shadow">
            {title}
          </h3>
          <p className="text-[10px] text-gray-300 truncate mt-0.5">{desc}</p>
        </div>

        <div className="flex items-center gap-2 text-[10px] font-black text-white tabular-nums shrink-0">
          <span className="inline-flex items-center gap-0.5">
            <Trophy size={11} className="text-[#fb8a55]" />
            <span>{meta.plays}</span>
          </span>
          <span className="inline-flex items-center gap-0.5">
            <Star size={11} className="text-[#facc15]" fill="currentColor" />
            <span>{meta.rating}</span>
          </span>
        </div>
      </div>
    </div>
  );
};

const ArcadeItemsSection: React.FC = () => {
  const navigate = useNavigate();
  const { equippedMapById, toggleEquip } = useEquippedLuciStyle();
  const collectorItems: LuciStyleUtility[] = useMemo(
    () => LUCISTYLE_UTILITIES.filter((item) => item.slotTitle === 'Arcade Items'),
    []
  );

  return (
    <div className="pt-8 border-t border-white/10 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl md:text-2xl font-black uppercase tracking-tight text-white flex items-center gap-2">
            <Sparkles size={20} className="text-[#fb8a55]" /> Arcade Items
          </h2>
          <p className="text-gray-400 text-xs mt-0.5">
            Collectible items &amp; live table boosts ready to equip inside the arcade deck.
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('/shop')}
          className="px-3.5 py-2 rounded-[6px] bg-[#232836] hover:bg-[#2d3344] text-[10px] font-black uppercase tracking-wider text-white flex items-center gap-1.5 self-start sm:self-auto transition-colors cursor-pointer whitespace-nowrap"
        >
          <span>Explore LuciStyle</span>
          <ArrowRight size={12} className="text-[#fb8a55]" />
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {collectorItems.map((card) => {
          const isEquipped = Boolean(equippedMapById[card.id]);

          return (
            <ArcadeTcgCardPreview
              key={card.id}
              item={card}
              size="md"
              showCardFooter
              isEquipped={isEquipped}
              onToggleEquip={toggleEquip}
              onOpenDetail={(id) => navigate(`/lucistyle/${id}`)}
            />
          );
        })}
      </div>
    </div>
  );
};

const ARCADE_CATEGORIES = ['All', 'Slots', 'Table Games', 'Strategy', 'Instant Win', 'Risk'];
const POWERUP_FILTERS: Array<'All' | PowerUpKind> = [
  'All',
  'Double Pets Income',
  'Double Points',
  'Insurance',
  'Double Luck',
  'Try Again',
  'Power Ups',
];

export default function Arcade() {
  const navigate = useNavigate();
  const petsSectionRef = useRef<HTMLDivElement>(null);
  const powerUpsSectionRef = useRef<HTMLDivElement>(null);

  const [points, setPoints] = useState(2500);
  const [activeGames, setActiveGames] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState('All');
  const [includedTags, setIncludedTags] = useState<string[]>([]);
  const [excludedTags, setExcludedTags] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const onBalanceUpdated = (e: any) => {
      if (typeof e?.detail?.newBalance === 'number') {
        setPoints(e.detail.newBalance);
      }
    };
    window.addEventListener('balance_updated', onBalanceUpdated);
    return () => {
      window.removeEventListener('balance_updated', onBalanceUpdated);
    };
  }, []);

  // Game Review Modal State
  const [reviewGameId, setReviewGameId] = useState<string | null>(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewTags, setReviewTags] = useState<string[]>(['Fast Rounds']);
  const [reviewComment, setReviewComment] = useState('');
  const [gameReviews, setGameReviews] = useState<ArcadeGameReview[]>([]);

  useEffect(() => {
    if (reviewGameId) {
      setGameReviews(getArcadeGameReviews(reviewGameId));
      setReviewRating(5);
      setReviewComment('');
    }
  }, [reviewGameId]);

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewGameId || !reviewComment.trim()) return;
    const updated = submitArcadeGameReview(reviewGameId, {
      author: 'CreativeSoul',
      rating: reviewRating,
      tags: reviewTags,
      comment: reviewComment,
    });
    setGameReviews(updated);
    setReviewComment('');
  };

  // Daily & Weekly Jackpot Banner State
  const [dailyJackpotPool, setDailyJackpotPool] = useState(2500);
  const [weeklyJackpotPool, setWeeklyJackpotPool] = useState(25000);
  const [dailyEntries, setDailyEntries] = useState(0);
  const [weeklyEntries, setWeeklyEntries] = useState(0);
  const [dailySecondsLeft, setDailySecondsLeft] = useState(27320);
  const [weeklySecondsLeft, setWeeklySecondsLeft] = useState(411164);
  const [jackpotFeedback, setJackpotFeedback] = useState<'daily' | 'weekly' | null>(null);

  // Persistent Pet Management State
  const [petState, setPetState] = useState<ArcadePetState>(() => getArcadePetState());
  const [assignModalPetId, setAssignModalPetId] = useState<string | null>(null);
  const [feedModalPetId, setFeedModalPetId] = useState<string | null>(null);
  const [assignmentFeedback, setAssignmentFeedback] = useState<string | null>(null);
  const [selectedFoodId, setSelectedFoodId] = useState<string>(PET_FOOD_CATALOG[0].id);
  const [restoredBarPetIds, setRestoredBarPetIds] = useState<Record<string, number>>({});

  // Arcade Power-Ups State (with live timers when activated)
  const [activePowerUpFilter, setActivePowerUpFilter] = useState<'All' | PowerUpKind>('All');
  const [powerUpTimers, setPowerUpTimers] = useState<Record<string, number>>(() => {
    const initial = getArcadePetState();
    return {
      'pu-double-points': 2700,
      ...(initial.doublePetsRemaining > 0 ? { 'pu-double-pets': initial.doublePetsRemaining } : {}),
    };
  });

  const isDoublePetsActive = (powerUpTimers['pu-double-pets'] || 0) > 0;
  const isSolarOverdriveActive = (petState.activeExclusivePowerUps?.['exp-solar-core'] || 0) > 0;
  const petMultiplier = isDoublePetsActive ? 2 : 1;
  const isOnlineIncomeMode = petState.incomeMode !== 'passive';

  // Listen for external drops triggered during GameDetail rounds
  useEffect(() => {
    const handleSync = (e: Event) => {
      const custom = e as CustomEvent<ArcadePetState>;
      if (custom.detail) setPetState(custom.detail);
      else setPetState(getArcadePetState());
    };
    window.addEventListener(ARCADE_PETS_UPDATED_EVENT, handleSync);
    return () => window.removeEventListener(ARCADE_PETS_UPDATED_EVENT, handleSync);
  }, []);

  // Live 1-second tick for Jackpots, Power-Ups, and Active Pet Bots
  useEffect(() => {
    const interval = setInterval(() => {
      setDailySecondsLeft((prev) => (prev > 0 ? prev - 1 : 86400));
      setWeeklySecondsLeft((prev) => (prev > 0 ? prev - 1 : 604800));

      setPowerUpTimers((prev) => {
        const next: Record<string, number> = {};
        let changed = false;
        for (const [id, secs] of Object.entries(prev)) {
          if (secs > 1) {
            next[id] = secs - 1;
            changed = true;
          } else if (secs === 1) {
            changed = true;
          }
        }
        return changed ? next : prev;
      });

      setPetState((prev) => {
        let changed = false;
        const nextTimers: Record<string, number> = {};
        const nextAccrued: Record<string, number> = { ...prev.petAccruedLsc };
        const nextPassive: Record<string, number> = { ...prev.passiveAccruedLsc };
        const nextOnline: Record<string, number> = { ...prev.onlineAccruedLsc };
        const nextSatiety: Record<string, number> = { ...prev.petSatiety };
        const nextActiveExclusive: Record<string, number> = {};
        const onlineMode = prev.incomeMode !== 'passive';
        const solarActive = (prev.activeExclusivePowerUps?.['exp-solar-core'] || 0) > 0;
        const shieldActive = (prev.activeExclusivePowerUps?.['exp-chrono-shield'] || 0) > 0;

        for (const [expId, secs] of Object.entries(prev.activeExclusivePowerUps || {})) {
          if (secs > 1) {
            nextActiveExclusive[expId] = secs - 1;
            changed = true;
          } else if (secs === 1) {
            changed = true;
          }
        }

        for (const pet of ARCADE_PETS_CATALOG) {
          const secs = prev.petActiveTimers[pet.id] || 0;
          const assignedGameId = prev.petAssignments[pet.id];
          const gameUnlocked = Boolean(assignedGameId && prev.unlockedGames[assignedGameId]);
          if (secs > 0 && prev.acquiredPetIds.includes(pet.id) && gameUnlocked) {
            changed = true;
            if (secs > 1) nextTimers[pet.id] = secs - 1;
            const { activeRatePerMin } = computePetIncomeRates(pet, {
              gameId: assignedGameId,
              isGameUnlocked: gameUnlocked,
              doublePets: isDoublePetsActive,
              isOnline: onlineMode,
              feedBuffPct: prev.petFeedBuffPct[pet.id] || 0,
              solarOverdriveActive: solarActive,
            });
            const perSecYield = activeRatePerMin / 60;
            nextAccrued[pet.id] = (nextAccrued[pet.id] || 0) + perSecYield;
            if (onlineMode) {
              nextOnline[pet.id] = (nextOnline[pet.id] || 0) + perSecYield;
            } else {
              nextPassive[pet.id] = (nextPassive[pet.id] || 0) + perSecYield;
            }
            if (!shieldActive) {
              const curSat = nextSatiety[pet.id] ?? 80;
              nextSatiety[pet.id] = Math.max(10, Number((curSat - 0.04).toFixed(2)));
            }
          }
        }

        if (!changed) return prev;
        const nextState: ArcadePetState = {
          ...prev,
          petActiveTimers: nextTimers,
          petAccruedLsc: nextAccrued,
          passiveAccruedLsc: nextPassive,
          onlineAccruedLsc: nextOnline,
          petSatiety: nextSatiety,
          doublePetsRemaining: powerUpTimers['pu-double-pets'] || 0,
          activeExclusivePowerUps: nextActiveExclusive,
        };
        saveArcadePetState(nextState);
        return nextState;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isDoublePetsActive, powerUpTimers]);

  useEffect(() => {
    const init = async () => {
      try {
        const wallet = await api.get<any>('/wallet');
        if (wallet?.balance) setPoints(wallet.balance);

        const settings: any = db.getSiteSettings();
        const gameConfigs = settings.configs?.arcade?.games || {};

        const ALL_GAMES = ARCADE_GAMES_CATALOG.map((meta) => ({
          ...meta,
          image: ARCADE_GAME_3D_IMAGE_MAP[meta.id] || game3dCoinWheel,
        }));

        const visible = ALL_GAMES.filter((g) => {
          const conf = gameConfigs[g.id];
          return conf ? conf.enabled : true;
        });

        setActiveGames(visible);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    init();
  }, []);

  const handleToggleInclude = (tagId: string) => {
    const { nextList, nextOther } = toggleTagSelection(includedTags, excludedTags, tagId);
    setIncludedTags(nextList);
    setExcludedTags(nextOther);
    setActiveFilter(nextList.length === 0 && nextOther.length === 0 ? 'All' : '');
  };

  const handleToggleExclude = (tagId: string) => {
    const { nextList, nextOther } = toggleTagSelection(excludedTags, includedTags, tagId);
    setExcludedTags(nextList);
    setIncludedTags(nextOther);
    setActiveFilter(nextList.length === 0 && nextOther.length === 0 ? 'All' : '');
  };

  const handleClearTags = () => {
    setIncludedTags([]);
    setExcludedTags([]);
    setActiveFilter('All');
  };

  const handleEnterJackpotPool = (pool: JackpotPoolType, quantity = 1) => {
    const unitFee = pool === 'weekly' ? 100 : 25;
    const totalCost = unitFee * quantity;
    if (points < totalCost) return;
    setPoints((prev) => prev - totalCost);
    if (pool === 'weekly') {
      setWeeklyEntries((prev) => prev + quantity);
      setWeeklyJackpotPool((prev) => prev + totalCost);
    } else {
      setDailyEntries((prev) => prev + quantity);
      setDailyJackpotPool((prev) => prev + totalCost);
    }
    setJackpotFeedback(pool);
    setTimeout(() => setJackpotFeedback(null), 2000);
  };

  // Pet Management Actions
  const handleAcquirePet = (pet: ArcadePetDef) => {
    if (points < pet.acquireCost) {
      setAssignmentFeedback(`Need ${pet.acquireCost} LSC to acquire ${pet.name}.`);
      setTimeout(() => setAssignmentFeedback(null), 3000);
      return;
    }
    const res = acquirePetByPurchase(petState, pet.id);
    if (res.ok) {
      setPoints((prev) => prev - res.cost);
      setPetState(res.state);
      setAssignmentFeedback(`${pet.name} acquired! Assign it to an unlocked or dropped Arcade game.`);
      setTimeout(() => setAssignmentFeedback(null), 3500);
    }
  };

  const handleAssignPetToGame = (petId: string, gameId: string) => {
    const res = assignPetToGame(petState, petId, gameId);
    if (!res.ok) {
      setAssignmentFeedback(res.error || 'Cannot assign to locked game.');
      setTimeout(() => setAssignmentFeedback(null), 3500);
      return;
    }
    setPetState(res.state);
    setAssignModalPetId(null);
    const gameTitle = ARCADE_GAMES_CATALOG.find((g) => g.id === gameId)?.title || gameId;
    const pet = ARCADE_PETS_CATALOG.find((p) => p.id === petId);
    const synergy = pet ? checkPetGameSynergy(pet, gameId) : null;
    setAssignmentFeedback(
      synergy?.hasSynergy
        ? `${pet?.name} assigned to ${gameTitle} — Active Bonus: +${synergy.bonusPct}% (${synergy.label})!`
        : `${pet?.name || 'Pet'} assigned to ${gameTitle}. Ready to deploy!`
    );
    setTimeout(() => setAssignmentFeedback(null), 3500);
  };

  const handlePayForGameBotSlot = (gameId: string) => {
    const game = ARCADE_GAMES_CATALOG.find((g) => g.id === gameId);
    if (!game) return;
    if (points < game.unlockCost) {
      setAssignmentFeedback(`Need ${game.unlockCost} LSC to pay for ${game.title} Arcade Item access (or earn a Drop while playing).`);
      setTimeout(() => setAssignmentFeedback(null), 3500);
      return;
    }
    const res = unlockGameByPayment(petState, gameId);
    if (res.ok) {
      setPoints((prev) => prev - res.cost);
      if (assignModalPetId) {
        const assigned = assignPetToGame(res.state, assignModalPetId, gameId);
        setPetState(assigned.state);
        setAssignModalPetId(null);
      } else {
        setPetState(res.state);
      }
      setAssignmentFeedback(`${game.title} Arcade Item unlocked!`);
      setTimeout(() => setAssignmentFeedback(null), 3000);
    }
  };

  const handleTogglePetDeploy = (pet: ArcadePetDef) => {
    const isAcquired = petState.acquiredPetIds.includes(pet.id);
    if (!isAcquired) return;

    const isRunning = (petState.petActiveTimers[pet.id] || 0) > 0;
    if (isRunning) {
      const nextTimers = { ...petState.petActiveTimers };
      delete nextTimers[pet.id];
      const next = { ...petState, petActiveTimers: nextTimers };
      saveArcadePetState(next);
      setPetState(next);
      return;
    }

    const assignedGameId = petState.petAssignments[pet.id];
    const unlockSource = assignedGameId ? petState.unlockedGames[assignedGameId] : undefined;
    if (!assignedGameId || !unlockSource) {
      setAssignModalPetId(pet.id);
      setAssignmentFeedback(`Assign ${pet.name} to a Paid or Dropped Arcade game before deploying.`);
      setTimeout(() => setAssignmentFeedback(null), 3500);
      return;
    }

    const petHealth = petState.petHealth?.[pet.id] ?? 100;
    const isInjured = (petState.injuredPetIds || []).includes(pet.id) || petHealth < 50;
    if (isInjured) {
      setFeedModalPetId(pet.id);
      setAssignmentFeedback(`${pet.name} is injured (${Math.round(petHealth)}% HP). Feed to heal above 50% HP before deploying.`);
      setTimeout(() => setAssignmentFeedback(null), 4000);
      return;
    }

    if (points >= pet.deployCost) {
      setPoints((prev) => prev - pet.deployCost);
    }
    const next: ArcadePetState = {
      ...petState,
      petActiveTimers: {
        ...petState.petActiveTimers,
        [pet.id]: pet.durationSeconds,
      },
    };
    saveArcadePetState(next);
    setPetState(next);
  };

  const handleBuyPetFood = (food: PetFoodDef) => {
    if (points < food.cost) {
      setAssignmentFeedback(`Need ${food.cost} LSC to purchase ${food.name}.`);
      setTimeout(() => setAssignmentFeedback(null), 3000);
      return;
    }
    const res = buyPetFood(petState, food.id, 1);
    if (res.ok) {
      setPoints((prev) => prev - res.cost);
      setPetState(res.state);
      setSelectedFoodId(food.id);
      setAssignmentFeedback(`Purchased +1 ${food.name} (${food.cost} LSC).`);
      setTimeout(() => setAssignmentFeedback(null), 3200);
    }
  };

  const triggerBarRestoreFeedback = (petId: string) => {
    const stamp = Date.now();
    setRestoredBarPetIds((prev) => ({ ...prev, [petId]: stamp }));
    setTimeout(() => {
      setRestoredBarPetIds((prev) => {
        if (prev[petId] !== stamp) return prev;
        const next = { ...prev };
        delete next[petId];
        return next;
      });
    }, 950);
  };

  const handleFeedPet = (pet: ArcadePetDef, foodIdOverride?: string, closeModal = false) => {
    const food = PET_FOOD_CATALOG.find((f) => f.id === (foodIdOverride || selectedFoodId)) || PET_FOOD_CATALOG[0];
    setSelectedFoodId(food.id);
    const res = feedPetAndStopDeployment(petState, pet.id, food.id);
    if (!res.ok) {
      setAssignmentFeedback(res.error || 'Unable to feed pet.');
      setTimeout(() => setAssignmentFeedback(null), 3200);
      return;
    }
    setPetState(res.state);
    triggerBarRestoreFeedback(pet.id);
    if (closeModal) {
      setFeedModalPetId(null);
    }
    setAssignmentFeedback(
      res.stoppedDeployment
        ? `Fed ${food.name} to ${pet.name}: active deployment stopped, +${res.bankedLsc} LSC banked, +${food.healthRestore} HP${res.healedInjury ? ' (Injury Healed!)' : ''}, +${food.nextRunBonusPct}% yield buff!`
        : `Fed ${food.name} to ${pet.name}: +${food.satietyRestore}% food, +${food.healthRestore} HP${res.healedInjury ? ' (Injury Healed!)' : ''}, +${food.nextRunBonusPct}% run buff active!`
    );
    setTimeout(() => setAssignmentFeedback(null), 4200);
  };

  const handleBuyAndFeedPet = (pet: ArcadePetDef, food: PetFoodDef) => {
    const owned = petState.foodInventory[food.id] || 0;
    if (owned > 0) {
      handleFeedPet(pet, food.id, true);
      return;
    }
    if (points < food.cost) {
      setAssignmentFeedback(`Need ${food.cost} LSC to buy ${food.name}.`);
      setTimeout(() => setAssignmentFeedback(null), 3200);
      return;
    }
    const buyRes = buyPetFood(petState, food.id, 1);
    if (!buyRes.ok) return;
    setPoints((prev) => prev - buyRes.cost);
    const feedRes = feedPetAndStopDeployment(buyRes.state, pet.id, food.id);
    if (feedRes.ok) {
      setPetState(feedRes.state);
      triggerBarRestoreFeedback(pet.id);
      setSelectedFoodId(food.id);
      setFeedModalPetId(null);
      setAssignmentFeedback(
        feedRes.stoppedDeployment
          ? `Bought & fed ${food.name} to ${pet.name}: deployment stopped, +${feedRes.bankedLsc} LSC banked, +${food.healthRestore} HP${feedRes.healedInjury ? ' (Injury Healed!)' : ''}!`
          : `Bought & fed ${food.name} to ${pet.name}: +${food.satietyRestore}% food & +${food.healthRestore} HP${feedRes.healedInjury ? ' (Injury Healed!)' : ''}!`
      );
      setTimeout(() => setAssignmentFeedback(null), 4200);
    }
  };

  const handleSetIncomeMode = (mode: 'online' | 'passive') => {
    const next: ArcadePetState = {
      ...petState,
      incomeMode: mode,
    };
    saveArcadePetState(next);
    setPetState(next);
  };

  const handleClaimPet = (petId: string) => {
    const amount = Math.floor(petState.petAccruedLsc[petId] || 0);
    if (amount <= 0) return;
    setPoints((prev) => prev + amount);
    const next: ArcadePetState = {
      ...petState,
      petAccruedLsc: {
        ...petState.petAccruedLsc,
        [petId]: (petState.petAccruedLsc[petId] || 0) - amount,
      },
      passiveAccruedLsc: {
        ...petState.passiveAccruedLsc,
        [petId]: 0,
      },
      onlineAccruedLsc: {
        ...petState.onlineAccruedLsc,
        [petId]: 0,
      },
    };
    saveArcadePetState(next);
    setPetState(next);
  };

  const totalClaimablePetsLsc = useMemo(
    () => Math.floor(Object.values(petState.petAccruedLsc).reduce((acc, v) => acc + v, 0)),
    [petState.petAccruedLsc]
  );

  const totalPassiveAccrued = useMemo(
    () => Math.floor(Object.values(petState.passiveAccruedLsc).reduce((acc, v) => acc + v, 0)),
    [petState.passiveAccruedLsc]
  );

  const totalOnlineAccrued = useMemo(
    () => Math.floor(Object.values(petState.onlineAccruedLsc).reduce((acc, v) => acc + v, 0)),
    [petState.onlineAccruedLsc]
  );

  const handleClaimAllPets = () => {
    if (totalClaimablePetsLsc <= 0) return;
    setPoints((prev) => prev + totalClaimablePetsLsc);
    const next: ArcadePetState = {
      ...petState,
      petAccruedLsc: {},
      passiveAccruedLsc: {},
      onlineAccruedLsc: {},
    };
    saveArcadePetState(next);
    setPetState(next);
  };

  const handleTogglePowerUp = (pu: ArcadePowerUp) => {
    const isRunning = (powerUpTimers[pu.id] || 0) > 0;
    if (isRunning) {
      setPowerUpTimers((prev) => {
        const next = { ...prev };
        delete next[pu.id];
        return next;
      });
      if (pu.id === 'pu-double-pets') {
        const nextPet = { ...petState, doublePetsRemaining: 0 };
        saveArcadePetState(nextPet);
        setPetState(nextPet);
      }
      return;
    }
    if (points >= pu.cost) {
      setPoints((prev) => prev - pu.cost);
    }
    setPowerUpTimers((prev) => ({ ...prev, [pu.id]: pu.durationSeconds }));
    if (pu.id === 'pu-double-pets') {
      const nextPet = { ...petState, doublePetsRemaining: pu.durationSeconds };
      saveArcadePetState(nextPet);
      setPetState(nextPet);
    }
  };

  const activePetBotsList = useMemo(() => {
    return ARCADE_PETS_CATALOG.filter(
      (pet) =>
        petState.acquiredPetIds.includes(pet.id) &&
        (petState.petActiveTimers[pet.id] || 0) > 0 &&
        petState.petAssignments[pet.id] &&
        petState.unlockedGames[petState.petAssignments[pet.id]]
    ).map((pet) => {
      const gameId = petState.petAssignments[pet.id];
      const game = ARCADE_GAMES_CATALOG.find((g) => g.id === gameId);
      const rates = computePetIncomeRates(pet, {
        gameId,
        isGameUnlocked: true,
        doublePets: isDoublePetsActive,
        isOnline: isOnlineIncomeMode,
        feedBuffPct: petState.petFeedBuffPct[pet.id] || 0,
        solarOverdriveActive: isSolarOverdriveActive,
      });
      return {
        pet,
        gameId,
        gameTitle: game?.title || gameId,
        remaining: petState.petActiveTimers[pet.id] || 0,
        ratePerMin: rates.activeRatePerMin,
        passiveRatePerMin: rates.passiveRatePerMin,
        onlineRatePerMin: rates.onlineRatePerMin,
        hasSynergy: rates.synergy.hasSynergy,
        bonusPct: rates.synergy.bonusPct,
        synergyLabel: rates.synergy.label,
      };
    });
  }, [petState, isDoublePetsActive, isOnlineIncomeMode]);

  const totalActiveRatePerMin = useMemo(
    () => activePetBotsList.reduce((acc, item) => acc + item.ratePerMin, 0),
    [activePetBotsList]
  );

  const totalPassiveRatePerMin = useMemo(
    () => activePetBotsList.reduce((acc, item) => acc + item.passiveRatePerMin, 0),
    [activePetBotsList]
  );

  const totalOnlineRatePerMin = useMemo(
    () => activePetBotsList.reduce((acc, item) => acc + item.onlineRatePerMin, 0),
    [activePetBotsList]
  );

  const promotedGameIds = useMemo(() => {
    const ids = new Set<string>(['miner', 'crazy', 'crypto_slots']);
    activePetBotsList.forEach((b) => ids.add(b.gameId));
    return ids;
  }, [activePetBotsList]);

  const filteredGames = useMemo(() => {
    const base = filterByMultiTagsAndQuery(activeGames, includedTags, excludedTags, searchQuery);
    return [...base].sort((a, b) => {
      const aActive = activePetBotsList.some((p) => p.gameId === a.id) ? 2 : promotedGameIds.has(a.id) ? 1 : 0;
      const bActive = activePetBotsList.some((p) => p.gameId === b.id) ? 2 : promotedGameIds.has(b.id) ? 1 : 0;
      return bActive - aActive;
    });
  }, [activeGames, includedTags, excludedTags, searchQuery, activePetBotsList, promotedGameIds]);

  const filteredPets = ARCADE_PETS_CATALOG;

  const filteredPowerUps = useMemo(() => {
    if (activePowerUpFilter === 'All') return ARCADE_POWERUPS;
    return ARCADE_POWERUPS.filter((u) => u.kind === activePowerUpFilter);
  }, [activePowerUpFilter]);

  const modalPet = assignModalPetId ? ARCADE_PETS_CATALOG.find((p) => p.id === assignModalPetId) : null;
  const feedModalPet = feedModalPetId ? ARCADE_PETS_CATALOG.find((p) => p.id === feedModalPetId) : null;

  const [heroBannerError, setHeroBannerError] = useState(false);

  return (
    <div className="w-full min-h-full bg-[#151820] flex flex-col pb-24 overflow-x-clip">
      <ContentHeader
        title="Arcade"
        icon={Gamepad2}
        stats={[
          { label: 'Active Games', value: activeGames.length.toString() },
          { label: 'Balance', value: `${points.toLocaleString()} LSC` },
        ]}
        userStats={[
          { label: 'My Balance', value: `${points.toLocaleString()} LSC`, color: 'text-yellow-500' },
        ]}
        tags={ARCADE_CATEGORIES.map((f) => ({
          id: f,
          label: f,
          count: activeGames.filter((g) => f === 'All' || g.category === f).length.toString(),
        }))}
        activeTag={activeFilter}
        includedTags={includedTags}
        excludedTags={excludedTags}
        onTagClick={(tag) => (tag === 'All' ? handleClearTags() : handleToggleInclude(tag))}
        onToggleIncludeTag={handleToggleInclude}
        onToggleExcludeTag={handleToggleExclude}
        onClearTags={handleClearTags}
        onAddTag={() => {}}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onCreateClick={() => {}}
        createLabel="Arcade Floor"
        bgImage={arcadeClownMasterBanner}
        heroContent={
          <div className="relative min-h-[290px] pt-6 pb-0 px-4 md:px-6 overflow-hidden flex flex-col justify-between gap-5">
            {/* Clown Master Animated Skin Arcade Backdrop */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden">
              {!heroBannerError ? (
                <img
                  src={arcadeClownMasterBanner}
                  alt="Clown Master Animated Arcade Banner"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroBannerError(true)}
                  className="arcade-banner-skin w-full h-full object-cover object-center opacity-75"
                />
              ) : (
                <img
                  src={arcadeHeroBannerImg}
                  alt="Arcade Lounge Banner"
                  referrerPolicy="no-referrer"
                  className="arcade-banner-skin w-full h-full object-cover opacity-55"
                />
              )}
              {/* Animated Holographic Skin Sheen Sweep */}
              <div
                className="arcade-skin-sheen absolute inset-y-0 -left-1/3 w-2/3 pointer-events-none bg-gradient-to-r from-transparent via-amber-300/25 to-fuchsia-400/20"
              />
              {/* Pulsing Clown Master Stage Glow Vignette */}
              <div className="arcade-skin-aura absolute inset-0 bg-gradient-to-b from-[#151820]/50 via-violet-950/35 to-[#151820]" />
            </div>

            {/* Top Banner Header Row */}
            <div className="relative z-10 flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-[6px] bg-brand-mixed text-white flex items-center justify-center shadow-lg shrink-0">
                    <Gamepad2 size={18} />
                  </div>
                  <div>
                    <h1 className="text-xl md:text-2xl font-black text-white tracking-tight leading-none">
                      Arcade Floor
                    </h1>
                    <div className="flex items-center gap-2 text-xs text-gray-300 mt-1">
                      <span className="tabular-nums">{activeGames.length} Games</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{activePetBotsList.length} Active Bots</span>
                      <span aria-hidden="true">·</span>
                      <span className="text-yellow-400 font-bold tabular-nums">
                        {points.toLocaleString()} LSC
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <div className="bg-[#1a1e28]/90 backdrop-blur-md px-3.5 py-2 rounded-[6px] text-right">
                  <div className="text-[9px] font-bold uppercase tracking-wider text-gray-400">Balance</div>
                  <div className="text-xs font-black text-yellow-400 tabular-nums">
                    {points.toLocaleString()} LSC
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('/arcade/history')}
                  className="bg-[#232836] hover:bg-[#fb8a55] text-gray-200 hover:text-[#14161e] px-3.5 py-2.5 rounded-[6px] text-[10px] font-black uppercase tracking-wider transition-all flex items-center gap-1.5 whitespace-nowrap shadow-md cursor-pointer"
                >
                  <History size={13} /> History
                </button>
              </div>
            </div>

            {/* Separated One Daily & One Weekly Generated-Artwork Jackpot Banners */}
            <div className="relative z-10 w-full">
              <JackpotHeader
                points={points}
                dailyPool={dailyJackpotPool}
                weeklyPool={weeklyJackpotPool}
                dailyEntries={dailyEntries}
                weeklyEntries={weeklyEntries}
                dailySecondsLeft={dailySecondsLeft}
                weeklySecondsLeft={weeklySecondsLeft}
                feedback={jackpotFeedback}
                onEnterPool={handleEnterJackpotPool}
              />
            </div>
          </div>
        }
      />

      <div className="p-4 md:p-6 pb-8 space-y-8">
        {/* 1. ACTIVE PET BOTS STATUS INDICATOR + SHORTCUT BAR */}
        <div className="bg-[#1a1e28] rounded-[12px] p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => navigate('/arcade/history')}
                className="bg-[#232836] hover:bg-white hover:text-[#14161e] text-gray-200 px-3.5 py-2 rounded-[7px] text-[10px] font-black uppercase tracking-wider transition-all flex items-center gap-2 cursor-pointer whitespace-nowrap"
              >
                <History size={13} /> History
              </button>

              <button
                type="button"
                onClick={() => petsSectionRef.current?.scrollIntoView({ behavior: 'smooth' })}
                className="bg-emerald-500/20 hover:bg-emerald-500 text-emerald-300 hover:text-[#14161e] px-3.5 py-2 rounded-[7px] text-[10px] font-black uppercase tracking-wider transition-all flex items-center gap-2 cursor-pointer whitespace-nowrap"
              >
                <Bot size={13} /> Pet Manager ({activePetBotsList.length} Active)
              </button>

              <button
                type="button"
                onClick={() => powerUpsSectionRef.current?.scrollIntoView({ behavior: 'smooth' })}
                className="bg-[#fb8a55]/20 hover:bg-[#fb8a55] text-[#fb8a55] hover:text-[#14161e] px-3.5 py-2 rounded-[7px] text-[10px] font-black uppercase tracking-wider transition-all flex items-center gap-2 cursor-pointer whitespace-nowrap"
              >
                <Sparkles size={13} /> Power-Ups
              </button>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-[7px] bg-[#232836]">
                <span className="text-[10px] font-black text-emerald-400">★</span>
                <span className="text-[10px] font-black uppercase tracking-wider text-gray-200 tabular-nums">
                  {activePetBotsList.length > 0
                    ? `${activePetBotsList.length} Active Bots · +${totalActiveRatePerMin} LSC/min`
                    : 'No Active Pet Bots'}
                </span>
              </div>

              {totalClaimablePetsLsc > 0 && (
                <button
                  type="button"
                  onClick={handleClaimAllPets}
                  className="px-3.5 py-1.5 rounded-[7px] bg-gradient-to-r from-emerald-400 to-emerald-500 hover:opacity-95 text-[#14161e] text-[10px] font-black uppercase tracking-wider transition-all flex items-center gap-1 cursor-pointer whitespace-nowrap"
                >
                  <Coins size={12} /> Claim +{totalClaimablePetsLsc} LSC
                </button>
              )}
            </div>
          </div>

          {activePetBotsList.length > 0 && (
            <div className="pt-2.5 border-t border-white/10">
              <div className="flex items-center gap-2.5 overflow-x-auto no-scrollbar snap-x snap-mandatory pb-1">
                {activePetBotsList.map(({ pet, gameTitle, remaining, ratePerMin, hasSynergy, bonusPct }) => (
                  <div
                    key={pet.id}
                    className={`relative overflow-hidden shrink-0 snap-start inline-flex items-center gap-2 px-3.5 py-2 rounded-[8px] text-[10px] ${
                      hasSynergy ? 'bg-amber-500/15' : 'bg-[#232836]'
                    }`}
                  >
                    {hasSynergy && (
                      <SynergyParticles
                        rarity={pet.rarity}
                        primaryColor={pet.accentFrom}
                        secondaryColor="#fbbf24"
                        density="compact"
                      />
                    )}
                    <span className="relative z-10 text-emerald-400 font-black">★</span>
                    <span className="relative z-10 font-black text-white uppercase whitespace-nowrap">{pet.name}</span>
                    <span className="relative z-10 text-gray-400 whitespace-nowrap">farming</span>
                    <span className="relative z-10 font-black text-[#fb8a55] uppercase whitespace-nowrap">{gameTitle}</span>
                    {hasSynergy && (
                      <span className="relative z-10 inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-amber-400/20 text-amber-300 text-[8px] font-black uppercase tracking-wider whitespace-nowrap">
                        <Sparkles size={9} /> +{bonusPct}% SYN
                      </span>
                    )}
                    <span className="relative z-10 font-mono text-emerald-300 tabular-nums whitespace-nowrap">+{ratePerMin}/m</span>
                    <span className="relative z-10 font-mono text-gray-400 tabular-nums whitespace-nowrap">({formatCountdown(remaining)})</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* 2. FEATURED ARCADE FLOOR */}
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-[6px] bg-[#fb8a55]/20 border border-[#fb8a55]/50 text-[#fb8a55] flex items-center justify-center shrink-0">
                <Gamepad2 size={16} />
              </span>
              <div>
                <h2 className="text-sm md:text-base font-black text-white uppercase tracking-wider leading-none">
                  {activeFilter === 'All' ? 'Featured Arcade Floor' : `${activeFilter} Category`}
                </h2>
                <span className="text-[10px] font-bold text-gray-400 mt-1 block">
                  Interactive games with live synergy &amp; crypto drops
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setReviewGameId(filteredGames[0]?.id || 'miner')}
                className="px-3 py-1.5 rounded-[5px] bg-[#fb8a55] hover:bg-[#ffa57a] text-black text-[10px] font-black uppercase tracking-wider flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <Star size={12} fill="currentColor" /> Arcade Review
              </button>
              <span className="px-3 py-1.5 rounded-[5px] bg-white/[0.04] border border-white/10 text-xs text-gray-300 font-mono font-bold uppercase tracking-wider tabular-nums">
                {filteredGames.length} Games
              </span>
            </div>
          </div>

          {loading ? (
            <div className="flex justify-center py-20">
              <Loader2 className="animate-spin text-brand-500" size={40} />
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
              {filteredGames.map((game) => {
                const runningMatch = activePetBotsList.find((b) => b.gameId === game.id);
                return (
                  <GameCard
                    key={game.id}
                    {...game}
                    unlockSource={petState.unlockedGames[game.id]}
                    activePet={runningMatch?.pet}
                    synergyBonusPct={runningMatch?.hasSynergy ? runningMatch.bonusPct : 0}
                    isPromoted={promotedGameIds.has(game.id)}
                  />
                );
              })}
              {filteredGames.length === 0 && (
                <div className="col-span-full py-20 text-center text-gray-500 font-bold uppercase tracking-widest text-xs border-2 border-dashed border-dark-700 rounded-[5px]">
                  No games found in this category.
                </div>
              )}
            </div>
          )}
        </div>

        {/* 3. PET MANAGEMENT MODULE */}
        <div ref={petsSectionRef} className="pt-8 border-t border-white/10 space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="text-xl md:text-2xl font-black uppercase tracking-tight text-white flex items-center gap-2">
                  <Bot size={22} className="text-emerald-400" /> Arcade Pet Management
                </h2>
                {isDoublePetsActive && (
                  <span className="px-2.5 py-1 rounded-[4px] bg-emerald-500/20 text-emerald-300 text-[10px] font-black uppercase tracking-widest">
                    2X Pets Income Active
                  </span>
                )}
              </div>
              <p className="text-gray-400 text-xs mt-0.5">
                Deploy acquired pets on Arcade games to farm passive &amp; online LSC automatically.
              </p>
            </div>

            {/* Right-Side Online & Passive Income Stats + Mode Toggle */}
            <div className="flex flex-wrap items-center gap-2.5">
              {totalClaimablePetsLsc > 0 && (
                <button
                  type="button"
                  onClick={handleClaimAllPets}
                  className="px-3.5 py-2 rounded-[6px] bg-emerald-500 hover:bg-emerald-400 text-[#14161e] text-[10px] font-black uppercase tracking-wider transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                >
                  <Coins size={12} /> Claim +{totalClaimablePetsLsc} LSC
                </button>
              )}

              <button
                type="button"
                onClick={() => handleSetIncomeMode('online')}
                className={`px-3 py-2 rounded-[6px] text-[10px] font-black uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer tabular-nums whitespace-nowrap ${
                  isOnlineIncomeMode
                    ? 'bg-emerald-500 text-[#14161e]'
                    : 'bg-[#1a1e28] text-gray-300 hover:text-white'
                }`}
              >
                <Wifi size={12} />
                <span>Online {totalOnlineRatePerMin}/m</span>
                <span className={isOnlineIncomeMode ? 'text-[#14161e]/80' : 'text-emerald-300'}>
                  +{totalOnlineAccrued} LSC
                </span>
              </button>

              <button
                type="button"
                onClick={() => handleSetIncomeMode('passive')}
                className={`px-3 py-2 rounded-[6px] text-[10px] font-black uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer tabular-nums whitespace-nowrap ${
                  !isOnlineIncomeMode
                    ? 'bg-amber-400 text-[#14161e]'
                    : 'bg-[#1a1e28] text-gray-300 hover:text-white'
                }`}
              >
                <Moon size={12} />
                <span>Passive {totalPassiveRatePerMin}/m</span>
                <span className={!isOnlineIncomeMode ? 'text-[#14161e]/80' : 'text-amber-300'}>
                  +{totalPassiveAccrued} LSC
                </span>
              </button>
            </div>
          </div>

          {assignmentFeedback && (
            <div className="bg-emerald-500/15 text-emerald-200 px-4 py-2.5 rounded-[6px] text-xs font-bold flex items-center justify-between gap-3">
              <span>{assignmentFeedback}</span>
              <button type="button" onClick={() => setAssignmentFeedback(null)} className="text-emerald-300 hover:text-white cursor-pointer">
                <X size={14} />
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredPets.map((pet) => {
              const isAcquired = petState.acquiredPetIds.includes(pet.id);
              const assignedGameId = petState.petAssignments[pet.id];
              const assignedGame = ARCADE_GAMES_CATALOG.find((g) => g.id === assignedGameId);
              const isAssignedGameUnlocked = Boolean(assignedGameId && petState.unlockedGames[assignedGameId]);
              const remaining = petState.petActiveTimers[pet.id] || 0;
              const isRunning = isAcquired && remaining > 0 && isAssignedGameUnlocked;
              const claimable = Math.floor(petState.petAccruedLsc[pet.id] || 0);

              const petLevel = petState.petLevels?.[pet.id] ?? pet.baseLevel;
              const petXpVal = petState.petXp?.[pet.id] ?? 0;
              const petXpMax = getPetXpToNextLevel(petLevel);
              const xpPct = Math.max(8, Math.min(100, Math.round((petXpVal / Math.max(1, petXpMax)) * 100)));
              const runPct = isRunning
                ? Math.max(6, Math.min(100, Math.round((remaining / pet.durationSeconds) * 100)))
                : xpPct;
              const progressPct = isRunning ? runPct : isAcquired ? xpPct : 47;
              const totalSegments = 18;
              const filledSegments = Math.max(1, Math.round((progressPct / 100) * totalSegments));
              const starLgbtStops = STAR_LGBT_SIX_STOPS;

              const petHealth = Math.round(petState.petHealth?.[pet.id] ?? 100);
              const isInjured =
                isAcquired && ((petState.injuredPetIds || []).includes(pet.id) || petHealth < 50);
              const satiety = Math.round(petState.petSatiety[pet.id] ?? 80);
              const feedBuff = petState.petFeedBuffPct[pet.id] || 0;
              const rarityStyle = RARITY_STYLES[pet.rarity];
              const isStarRarity = Boolean(rarityStyle.isGradient);

              const { passiveRatePerMin, onlineRatePerMin, activeRatePerMin, synergy } =
                computePetIncomeRates(pet, {
                  gameId: assignedGameId,
                  isGameUnlocked: isAssignedGameUnlocked,
                  doublePets: isDoublePetsActive,
                  isOnline: isOnlineIncomeMode,
                  feedBuffPct: feedBuff,
                  solarOverdriveActive: isSolarOverdriveActive,
                });
              const hasActiveSynergy = isAcquired && isAssignedGameUnlocked && synergy.hasSynergy;
              const preferredGameNames = pet.preferredGameIds.map((id) => ({
                id,
                title: ARCADE_GAMES_CATALOG.find((g) => g.id === id)?.title || id,
                matched: isAssignedGameUnlocked && assignedGameId === id,
              }));

              const cardInner = (
                <div
                  className={`relative overflow-hidden bg-[#1a1e28] rounded-[12px] p-4 flex flex-col justify-between gap-3.5 h-full transition-all`}
                  style={
                    !isStarRarity && !isInjured && isAcquired
                      ? { boxShadow: `0 12px 30px ${rarityStyle.accent}1f` }
                      : undefined
                  }
                >
                  {/* Rarity-colored Floating Synergy Particles */}
                  {(isAcquired || hasActiveSynergy) && (
                    <SynergyParticles
                      rarity={pet.rarity}
                      density={hasActiveSynergy ? 'card' : 'compact'}
                    />
                  )}

                  {/* Image-2 Glossy Spectrum Wash for Star Rarity */}
                  {isStarRarity && (
                    <div
                      className="pointer-events-none absolute -top-12 -right-12 w-40 h-40 rounded-full opacity-20 blur-2xl"
                      style={{ background: STAR_LGBT_GRADIENT }}
                    />
                  )}

                  {/* Injured Overlay */}
                  {isInjured && (
                    <div
                      className="pointer-events-none absolute inset-0 z-10 rounded-[12px]"
                      style={{
                        background:
                          'repeating-linear-gradient(-45deg, rgba(244,63,94,0.08), rgba(244,63,94,0.08) 10px, transparent 10px, transparent 20px)',
                        boxShadow: 'inset 0 0 38px rgba(244,63,94,0.28)',
                      }}
                    />
                  )}

                  {/* 1. Header Row: Portrait + Name + Rarity-Colored Kind + Level on Top Right + 1-Line Description */}
                  <div className="relative z-20 flex items-start gap-3.5">
                    <div
                      className="relative rounded-[10px] p-[2px] shrink-0"
                      style={{
                        background: isInjured
                          ? '#f43f5e'
                          : isStarRarity
                            ? STAR_LGBT_GRADIENT
                            : rarityStyle.borderHex,
                      }}
                    >
                      <div className="rounded-[8px] overflow-hidden bg-[#0a0b0f]">
                        <PetPortrait pet={pet} sizeClass="w-14 h-14" />
                      </div>
                      {isInjured && (
                        <span className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 px-1.5 py-0.5 rounded-[3px] bg-rose-600 text-white text-[8px] font-black uppercase tracking-wider shadow-md whitespace-nowrap flex items-center gap-0.5">
                          <AlertTriangle size={8} /> Injured
                        </span>
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-baseline gap-2 min-w-0 flex-wrap">
                          <h3 className="text-base font-black text-white uppercase tracking-tight truncate">
                            {pet.name}
                          </h3>
                          <span
                            className={`text-[11px] font-black uppercase tracking-wider shrink-0 ${
                              isStarRarity ? 'bg-clip-text text-transparent' : ''
                            }`}
                            style={
                              isStarRarity
                                ? { backgroundImage: STAR_LGBT_GRADIENT }
                                : { color: rarityStyle.accent }
                            }
                          >
                            {pet.variety}
                          </span>
                        </div>

                        <span className="px-2 py-0.5 rounded-[5px] bg-[#232836] text-[10px] font-black text-white tabular-nums shrink-0 whitespace-nowrap">
                          LVL {petLevel}
                        </span>
                      </div>

                      <p className="text-[11px] text-gray-400 truncate mt-0.5">
                        {pet.synergyLabel} · +{pet.synergyBonusPct}% synergy ({preferredGameNames.map((g) => g.title).join(', ')})
                      </p>

                      <div className="flex items-center gap-1.5 mt-1 text-[11px] font-bold truncate">
                        <span
                          className="shrink-0"
                          style={{ color: isInjured ? '#fb7185' : rarityStyle.accent }}
                        >
                          ★
                        </span>
                        <span
                          className="truncate"
                          style={{
                            color: isInjured
                              ? '#fda4af'
                              : isRunning
                                ? '#34d399'
                                : rarityStyle.accent,
                          }}
                        >
                          {isInjured
                            ? `Injured · ${petHealth}% HP`
                            : isRunning
                              ? `Active · ${assignedGame?.title || 'Arena'}`
                              : isAcquired
                                ? `Synergy Ready · +${pet.synergyBonusPct}%`
                                : 'Available to Acquire'}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* 2. Income Metric Readout + Food & Health Icons on Right Side */}
                  <div className="relative z-20 pt-1 pb-0.5">
                    <div className="pointer-events-none absolute -top-2 left-1 opacity-[0.09] text-white">
                      <Coins size={54} strokeWidth={1.5} />
                    </div>
                    <div className="relative flex items-center justify-between gap-2">
                      <div>
                        <div className="text-2xl font-black text-white tracking-tight tabular-nums leading-none">
                          +{activeRatePerMin}{' '}
                          <span className="text-sm font-black" style={{ color: rarityStyle.accent }}>
                            LSC/MIN
                          </span>
                        </div>
                        <div className="text-[11px] font-semibold text-gray-400 mt-1 flex items-center gap-2 tabular-nums">
                          <span>{isOnlineIncomeMode ? 'Online Yield' : 'Passive Yield'}</span>
                          {hasActiveSynergy && (
                            <span className="text-amber-300 font-black">· +{synergy.bonusPct}% SYN</span>
                          )}
                          {isAcquired && claimable > 0 && (
                            <button
                              type="button"
                              onClick={() => handleClaimPet(pet.id)}
                              className="px-2 py-0.5 rounded-[4px] bg-emerald-500/20 hover:bg-emerald-500 text-emerald-300 hover:text-[#14161e] text-[9px] font-black uppercase tracking-wider transition-all cursor-pointer tabular-nums shrink-0 whitespace-nowrap"
                            >
                              Claim +{claimable}
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Health & Food Icons Inline on Right Side of Income */}
                      <div className="flex items-center gap-1.5 shrink-0">
                        <div
                          className="px-2.5 py-1.5 rounded-[6px] bg-[#232836] flex items-center gap-1.5 tabular-nums"
                          title="Pet Health"
                        >
                          <Heart
                            size={12}
                            fill="currentColor"
                            className={isInjured ? 'text-rose-400' : 'text-emerald-400'}
                          />
                          <span className={`text-xs font-black ${isInjured ? 'text-rose-300' : 'text-white'}`}>
                            {petHealth}%
                          </span>
                        </div>

                        {isAcquired ? (
                          <button
                            type="button"
                            onClick={() => setFeedModalPetId(pet.id)}
                            title="Open Feed Pet Menu"
                            className="px-2.5 py-1.5 rounded-[6px] bg-[#232836] hover:bg-[#2d3344] flex items-center gap-1.5 transition-colors cursor-pointer tabular-nums"
                          >
                            <Utensils size={12} className="text-[#fb8a55]" />
                            <span className="text-xs font-black text-white">{satiety}%</span>
                          </button>
                        ) : (
                          <div
                            className="px-2.5 py-1.5 rounded-[6px] bg-[#232836] flex items-center gap-1.5 tabular-nums"
                            title="Satiety"
                          >
                            <Utensils size={12} className="text-[#fb8a55]" />
                            <span className="text-xs font-black text-white">{satiety}%</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* 3. Segmented Progress Bar + Percentage Chip & XP Readout */}
                  <div className="relative z-20 space-y-2">
                    <div className="flex items-center gap-1" aria-label={`Progress ${progressPct}%`}>
                      {Array.from({ length: totalSegments }).map((_, segIdx) => {
                        const isLit = segIdx < filledSegments;
                        const starColor =
                          starLgbtStops[Math.min(starLgbtStops.length - 1, Math.floor((segIdx / totalSegments) * starLgbtStops.length))];
                        return (
                          <span
                            key={segIdx}
                            className="h-2.5 flex-1 rounded-[2px] transition-all"
                            style={{
                              backgroundColor: !isLit
                                ? 'rgba(255,255,255,0.1)'
                                : isInjured
                                  ? '#f43f5e'
                                  : isStarRarity
                                    ? starColor
                                    : rarityStyle.accent,
                            }}
                          />
                        );
                      })}
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <span className="px-2.5 py-0.5 rounded-[5px] bg-[#232836] text-[11px] font-black text-white tabular-nums">
                        {progressPct}%
                      </span>
                      <span className="text-[11px] font-bold text-gray-400 tabular-nums truncate">
                        {isRunning
                          ? `${formatCountdown(remaining)} left`
                          : isAcquired
                            ? `${petXpVal} / ${petXpMax} XP`
                            : `Base LVL ${pet.baseLevel} · ${pet.durationLabel}`}
                      </span>
                    </div>
                  </div>

                  {/* 4. 1-Column Grid Deploy Action & Left-Aligned Arcade Game Selector (no "Swap" word) */}
                  <div className="relative z-20 grid grid-cols-1 gap-2 pt-0.5">
                    {isAcquired && (
                      <button
                        type="button"
                        onClick={() => setAssignModalPetId(pet.id)}
                        className="w-full py-2 px-3 rounded-[7px] bg-[#232836] hover:bg-[#2d3344] flex items-center justify-start gap-2 text-xs font-black uppercase tracking-wider text-white transition-colors cursor-pointer"
                      >
                        <Sliders size={12} style={{ color: rarityStyle.accent }} className="shrink-0" />
                        <span className="truncate">
                          {assignedGame && isAssignedGameUnlocked ? assignedGame.title : 'Select Arcade Game'}
                        </span>
                      </button>
                    )}

                    {isAcquired ? (
                      <button
                        type="button"
                        onClick={() =>
                          isInjured ? setFeedModalPetId(pet.id) : handleTogglePetDeploy(pet)
                        }
                        className={`w-full py-2.5 px-4 rounded-[8px] text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer shadow-lg hover:opacity-95 active:scale-[0.99] whitespace-nowrap ${
                          isInjured
                            ? 'bg-rose-500 text-white'
                            : isRunning
                              ? 'bg-red-500/20 hover:bg-red-500/30 text-red-200'
                              : ''
                        }`}
                        style={
                          !isInjured && !isRunning
                            ? {
                                background: rarityStyle.buttonBg,
                                color: rarityStyle.buttonText,
                              }
                            : undefined
                        }
                      >
                        {isInjured ? (
                          <>
                            <AlertTriangle size={13} /> Feed & Heal ({petHealth}% HP)
                          </>
                        ) : isRunning ? (
                          <>
                            <Square size={12} fill="currentColor" /> Recall · {formatCountdown(remaining)}
                          </>
                        ) : (
                          <>
                            {isStarRarity ? (
                              <Sparkles size={13} />
                            ) : (
                              <Play size={12} fill="currentColor" />
                            )}
                            Deploy · {pet.deployCost} LSC
                          </>
                        )}
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleAcquirePet(pet)}
                        className="w-full py-2.5 px-4 rounded-[8px] text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer shadow-lg hover:opacity-95 active:scale-[0.99]"
                        style={{
                          background: rarityStyle.buttonBg,
                          color: rarityStyle.buttonText,
                        }}
                      >
                        {isStarRarity ? <Sparkles size={13} /> : <Coins size={13} />}
                        Acquire · {pet.acquireCost} LSC
                      </button>
                    )}
                  </div>
                </div>
              );

              if (isStarRarity && !isInjured) {
                return (
                  <div
                    key={pet.id}
                    className="relative rounded-[14px] p-[2px] shadow-xl"
                    style={{
                      background: STAR_LGBT_GRADIENT,
                      boxShadow: '0 14px 36px rgba(240, 98, 216, 0.25)',
                    }}
                  >
                    {cardInner}
                  </div>
                );
              }

              return (
                <div key={pet.id} className="h-full">
                  {cardInner}
                </div>
              );
            })}
          </div>
        </div>

        {/* 4. ARCADE POWERS IN SEPARATED CONTAINER */}
        <section
          ref={powerUpsSectionRef}
          className="rounded-[14px] bg-[#1a1e28] p-5 md:p-6 shadow-2xl space-y-6"
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-white/10">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-[8px] bg-[#fb8a55]/15 text-[#fb8a55] flex items-center justify-center shrink-0">
                <Zap size={18} fill="currentColor" />
              </div>
              <div>
                <h2 className="text-xl md:text-2xl font-black uppercase tracking-tight text-white">
                  Arcade Powers
                </h2>
                <p className="text-gray-400 text-xs mt-0.5">
                  Timed Arcade boosters &amp; pet routine powers — activation turns straight into the live countdown timer.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              {POWERUP_FILTERS.map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setActivePowerUpFilter(f)}
                  className={`px-3 py-1.5 rounded-[5px] text-[10px] font-black uppercase tracking-wider whitespace-nowrap transition-all cursor-pointer ${
                    activePowerUpFilter === f
                      ? 'bg-[#fb8a55] text-[#14161e]'
                      : 'bg-[#232836] text-gray-300 hover:text-white'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3">
            {filteredPowerUps.map((item) => {
              const remaining = powerUpTimers[item.id] || 0;
              const isActive = remaining > 0;

              return (
                <PowerUpLaunchpadCard
                  key={item.id}
                  item={item}
                  isActive={isActive}
                  remainingSec={remaining}
                  onToggle={handleTogglePowerUp}
                />
              );
            })}
          </div>
        </section>

        {/* 5. ARCADE ITEMS */}
        <ArcadeItemsSection />
      </div>

      {/* GAME BOT ASSIGNMENT MODAL */}
      {modalPet && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="w-full max-w-2xl bg-[#1a1e28] rounded-[10px] shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
            <div className="p-4 border-b border-white/10 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <PetPortrait pet={modalPet} sizeClass="w-12 h-12" />
                <div>
                  <h3 className="text-sm font-black uppercase tracking-wider text-white">
                    Assign {modalPet.name} to Arcade Game
                  </h3>
                  <p className="text-[11px] text-gray-400">
                    Only games you paid for or earned via in-game Drops can receive a pet bot.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setAssignModalPetId(null)}
                className="p-2 rounded-[5px] text-gray-400 hover:text-white hover:bg-white/10"
              >
                <X size={16} />
              </button>
            </div>

            <div className="p-4 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[...ARCADE_GAMES_CATALOG]
                .sort((a, b) => {
                  const aPreferred = modalPet.preferredGameIds.includes(a.id) ? 1 : 0;
                  const bPreferred = modalPet.preferredGameIds.includes(b.id) ? 1 : 0;
                  return bPreferred - aPreferred;
                })
                .map((game) => {
                  const unlockSrc = petState.unlockedGames[game.id];
                  const isCurrentlyAssigned = petState.petAssignments[modalPet.id] === game.id;
                  const isSynergyMatch = modalPet.preferredGameIds.includes(game.id);

                  return (
                    <div
                      key={game.id}
                      className={`p-3 rounded-[6px] border flex flex-col justify-between gap-3 ${
                        unlockSrc
                          ? isCurrentlyAssigned
                            ? isSynergyMatch
                              ? 'bg-amber-950/30 border-amber-400/70'
                              : 'bg-emerald-950/30 border-emerald-500/60'
                            : isSynergyMatch
                              ? 'bg-[#191612] border-amber-500/40'
                              : 'bg-[#1a1e28] border-white/15'
                          : isSynergyMatch
                            ? 'bg-[#232836] border-amber-500/25'
                            : 'bg-[#151820] border-white/5'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="text-xs font-black text-white uppercase flex items-center gap-1.5">
                            {game.title}
                            {isSynergyMatch && (
                              <Sparkles size={11} className="text-amber-400 shrink-0" />
                            )}
                          </div>
                          <div className="text-[10px] text-gray-400">{game.category}</div>
                          {isSynergyMatch && (
                            <div className="text-[9px] font-black text-amber-300 uppercase tracking-wider mt-1">
                              Synergy +{modalPet.synergyBonusPct}% · {modalPet.synergyLabel}
                            </div>
                          )}
                        </div>
                        {unlockSrc ? (
                          <span
                            className={`px-2 py-0.5 rounded text-[9px] font-black uppercase shrink-0 ${
                              unlockSrc === 'dropped'
                                ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40'
                                : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                            }`}
                          >
                            {unlockSrc === 'dropped' ? 'Dropped' : 'Paid'}
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded bg-white/5 text-gray-400 text-[9px] font-black uppercase flex items-center gap-1 shrink-0">
                            <Lock size={9} /> Locked
                          </span>
                        )}
                      </div>

                      {unlockSrc ? (
                        <button
                          type="button"
                          onClick={() => handleAssignPetToGame(modalPet.id, game.id)}
                          className={`w-full py-2 rounded-[4px] text-[10px] font-black uppercase tracking-wider transition-all ${
                            isCurrentlyAssigned
                              ? isSynergyMatch
                                ? 'bg-amber-400 text-black'
                                : 'bg-emerald-500 text-black'
                              : isSynergyMatch
                                ? 'bg-amber-400 hover:bg-amber-300 text-black'
                                : 'bg-white hover:bg-emerald-400 text-black'
                          }`}
                        >
                          {isCurrentlyAssigned
                            ? isSynergyMatch
                              ? 'Synergy Active Here'
                              : 'Assigned Here'
                            : isSynergyMatch
                              ? `Assign (+${modalPet.synergyBonusPct}% Synergy)`
                              : `Assign ${modalPet.name}`}
                        </button>
                    ) : (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handlePayForGameBotSlot(game.id)}
                          className="flex-1 py-2 rounded-[4px] bg-[#fb8a55] hover:bg-orange-400 text-black text-[9px] font-black uppercase tracking-wider transition-all"
                        >
                          Pay {game.unlockCost} LSC
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setAssignModalPetId(null);
                            navigate(`/arcade/${game.id}`);
                          }}
                          className="px-2.5 py-2 rounded-[4px] bg-white/10 hover:bg-white/20 text-gray-200 text-[9px] font-black uppercase tracking-wider transition-all"
                        >
                          Play Drop
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* FEED PET MENU MODAL (FOOD ITEMS, GENERATED ICONS, PRICES, HP RECOVERY) */}
      {feedModalPet && (() => {
        const feedPetHealth = Math.round(petState.petHealth?.[feedModalPet.id] ?? 100);
        const feedPetSatiety = Math.round(petState.petSatiety[feedModalPet.id] ?? 80);
        const feedPetInjured =
          (petState.injuredPetIds || []).includes(feedModalPet.id) || feedPetHealth < 50;
        const feedPetRunning = (petState.petActiveTimers[feedModalPet.id] || 0) > 0;

        return (
          <div className="fixed inset-0 z-[95] flex items-center justify-center bg-[#151820]/85 backdrop-blur-sm p-4">
            <div className="w-full max-w-xl bg-[#1a1e28] rounded-[10px] shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
              <div className="p-4 border-b border-white/10 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <PetPortrait pet={feedModalPet} sizeClass="w-12 h-12" />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-black uppercase tracking-wider text-white truncate">
                        Feed {feedModalPet.name}
                      </h3>
                      <span
                        className={`px-1.5 py-0.5 rounded-[3px] border text-[8px] font-black uppercase ${
                          RARITY_STYLES[feedModalPet.rarity].badge
                        }`}
                        style={
                          RARITY_STYLES[feedModalPet.rarity].isGradient
                            ? { background: STAR_LGBT_GRADIENT, borderColor: 'rgba(255,255,255,0.55)', color: '#ffffff' }
                            : undefined
                        }
                      >
                        {RARITY_STYLES[feedModalPet.rarity].label}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 text-[11px] font-bold mt-1">
                      <span className={feedPetInjured ? 'text-rose-400' : 'text-emerald-400'}>
                        HP: {feedPetHealth}%
                      </span>
                      <span className="text-gray-600">·</span>
                      <span className="text-[#fb8a55]">Food: {feedPetSatiety}%</span>
                      <span className="text-gray-600">·</span>
                      <span className="text-yellow-400 tabular-nums">
                        Balance: {points.toLocaleString()} LSC
                      </span>
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setFeedModalPetId(null)}
                  className="p-2 rounded-[5px] text-gray-400 hover:text-white hover:bg-white/10 shrink-0"
                >
                  <X size={16} />
                </button>
              </div>

              {(feedPetInjured || feedPetRunning) && (
                <div
                  className={`px-4 py-2.5 border-b text-[11px] font-bold flex items-center gap-2 ${
                    feedPetInjured
                      ? 'bg-rose-500/15 border-rose-500/30 text-rose-200'
                      : 'bg-amber-500/15 border-amber-500/30 text-amber-200'
                  }`}
                >
                  <AlertTriangle size={14} className="shrink-0" />
                  <span>
                    {feedPetInjured
                      ? 'Injured pet: restoring Health to 50% HP or higher clears the injury so it can deploy again.'
                      : 'Active deployment will stop cleanly upon feeding, banking accrued LSC and queueing a next-run buff.'}
                  </span>
                </div>
              )}

              <div className="p-4 overflow-y-auto space-y-3">
                {PET_FOOD_CATALOG.map((food) => {
                  const owned = petState.foodInventory[food.id] || 0;
                  const canAfford = points >= food.cost;
                  return (
                    <div
                      key={food.id}
                      className="p-3.5 rounded-[8px] bg-[#232836] hover:bg-[#2d3344] transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="flex items-start gap-3 min-w-0">
                        <FoodIconThumb food={food} sizeClass="w-14 h-14" />
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-sm font-black text-white uppercase tracking-tight">
                              {food.name}
                            </span>
                            <span className="px-1.5 py-0.5 rounded-[3px] bg-yellow-500/15 border border-yellow-400/40 text-yellow-300 text-[9px] font-mono font-black tabular-nums">
                              {food.cost} LSC
                            </span>
                            <span className="text-[10px] font-mono font-bold text-gray-400 tabular-nums">
                              Stock: x{owned}
                            </span>
                          </div>
                          <p className="text-[11px] text-gray-400 mt-0.5">{food.desc}</p>
                          <div className="flex flex-wrap items-center gap-2 mt-1.5 text-[9px] font-black uppercase tracking-wider">
                            <span className="text-[#fb8a55]">+{food.satietyRestore}% Food</span>
                            <span className="text-emerald-400">+{food.healthRestore} HP</span>
                            <span className="text-cyan-300">+{food.nextRunBonusPct}% Next Run Yield</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          disabled={!canAfford}
                          onClick={() => handleBuyPetFood(food)}
                          className={`px-3 py-2 rounded-[5px] text-[10px] font-black uppercase tracking-wider transition-all tabular-nums whitespace-nowrap ${
                            canAfford
                              ? 'bg-[#232836] hover:bg-[#2d3344] text-white cursor-pointer'
                              : 'bg-[#1a1e28] text-gray-600 cursor-not-allowed'
                          }`}
                        >
                          Buy {food.cost} LSC
                        </button>
                        <button
                          type="button"
                          disabled={owned === 0 && !canAfford}
                          onClick={() => handleBuyAndFeedPet(feedModalPet, food)}
                          className={`px-3.5 py-2 rounded-[5px] text-[10px] font-black uppercase tracking-wider transition-all tabular-nums whitespace-nowrap ${
                            owned > 0
                              ? 'bg-[#fb8a55] hover:bg-orange-400 text-[#14161e] cursor-pointer'
                              : canAfford
                                ? 'bg-emerald-500 hover:bg-emerald-400 text-[#14161e] cursor-pointer'
                                : 'bg-[#1a1e28] text-gray-600 cursor-not-allowed'
                          }`}
                        >
                          {owned > 0
                            ? feedPetRunning
                              ? 'Feed & Stop'
                              : 'Feed Now'
                            : `Buy & Feed (${food.cost})`}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        );
      })()}

      {/* Arcade Game Review Modal */}
      {reviewGameId && (() => {
        const targetGame = activeGames.find((g) => g.id === reviewGameId) || activeGames[0];
        return (
          <div className="fixed inset-0 z-[130] bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
            <div className="w-full max-w-lg rounded-[10px] bg-[#1a1e28] shadow-2xl overflow-hidden animate-in fade-in zoom-in-95">
              <div className="p-4 border-b border-white/10 flex items-center justify-between bg-[#232836]">
                <div className="flex items-center gap-2.5">
                  <Star size={18} className="text-[#fb8a55]" fill="currentColor" />
                  <div>
                    <h3 className="text-sm font-black uppercase tracking-wider text-white">
                      Arcade Review · {targetGame?.title || reviewGameId}
                    </h3>
                    <p className="text-[11px] text-gray-400">
                      Share your gameplay score and inspect player reviews
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setReviewGameId(null)}
                  className="p-1.5 rounded bg-[#1a1e28] text-gray-300 hover:text-white cursor-pointer"
                >
                  <X size={16} />
                </button>
              </div>

              <div className="p-4 space-y-4 max-h-[75vh] overflow-y-auto">
                <form onSubmit={handleSubmitReview} className="space-y-3 bg-[#151820] rounded-[8px] p-3.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-black uppercase tracking-wider text-gray-300">
                      Your Rating
                    </span>
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setReviewRating(star)}
                          className="p-1 cursor-pointer"
                          aria-label={`Rate ${star} stars`}
                        >
                          <Star
                            size={18}
                            className={star <= reviewRating ? 'text-yellow-400' : 'text-gray-600'}
                            fill={star <= reviewRating ? 'currentColor' : 'none'}
                          />
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {['Fast Rounds', 'Fair Odds', 'Great Art', 'High Multiplier'].map((tag) => {
                      const active = reviewTags.includes(tag);
                      return (
                        <button
                          key={tag}
                          type="button"
                          onClick={() =>
                            setReviewTags((prev) =>
                              prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
                            )
                          }
                          className={`px-2.5 py-1 rounded-[4px] text-[10px] font-bold uppercase cursor-pointer whitespace-nowrap ${
                            active
                              ? 'bg-[#fb8a55] text-[#14161e]'
                              : 'bg-[#232836] text-gray-300'
                          }`}
                        >
                          {tag}
                        </button>
                      );
                    })}
                  </div>

                  <textarea
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    rows={3}
                    placeholder="Write your review of payouts, speed, or multipliers..."
                    className="w-full rounded-[5px] bg-[#232836] p-2.5 text-xs text-white placeholder:text-gray-400 outline-none"
                  />

                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={!reviewComment.trim()}
                      className="px-4 py-2 rounded-[5px] bg-[#fb8a55] hover:bg-[#ffa57a] disabled:opacity-40 text-black text-[11px] font-black uppercase tracking-wider cursor-pointer"
                    >
                      Post Review
                    </button>
                  </div>
                </form>

                <div className="space-y-2.5">
                  <div className="text-[11px] font-black uppercase tracking-wider text-gray-400">
                    Recent Player Reviews ({gameReviews.length})
                  </div>
                  {gameReviews.map((rev) => (
                    <div key={rev.id} className="p-3 rounded-[8px] bg-[#232836] space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-black text-white">{rev.author}</span>
                        <div className="flex items-center gap-2">
                          <span className="flex items-center gap-0.5 text-yellow-400 font-bold tabular-nums">
                            <Star size={11} fill="currentColor" /> {rev.rating}.0
                          </span>
                          <span className="text-[10px] text-gray-500">{rev.date}</span>
                        </div>
                      </div>
                      <p className="text-xs text-gray-300 leading-relaxed">{rev.comment}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
