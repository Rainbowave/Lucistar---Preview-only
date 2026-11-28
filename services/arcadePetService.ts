export type PetBotVariety = 'Miner Bot' | 'Spin Bot' | 'Card Bot' | 'Vault Bot';

export type GameUnlockSource = 'paid' | 'dropped';

export interface ArcadeGameMeta {
  id: string;
  title: string;
  desc: string;
  multiplier: string;
  category: string;
  unlockCost: number;
}

export interface ArcadePetDef {
  id: string;
  name: string;
  variety: PetBotVariety;
  rarity: 'Common' | 'Rare' | 'Epic' | 'Legendary' | 'Star';
  incomePerMin: number;
  passiveIncomePerMin: number;
  onlineIncomePerMin: number;
  durationSeconds: number;
  durationLabel: string;
  acquireCost: number;
  deployCost: number;
  accentFrom: string;
  accentTo: string;
  botShape: 'fox' | 'owl' | 'crab' | 'lynx' | 'dragon' | 'byte';
  preferredGameIds: string[];
  synergyBonusPct: number;
  synergyLabel: string;
  baseLevel: number;
}

export interface PetFoodDef {
  id: string;
  name: string;
  desc: string;
  cost: number;
  satietyRestore: number;
  healthRestore: number;
  nextRunBonusPct: number;
  accent: string;
}

export interface ExclusivePowerUpDef {
  id: string;
  name: string;
  desc: string;
  badgeText: string;
  durationSeconds: number;
  durationLabel: string;
  accentFrom: string;
  accentTo: string;
}

export interface PetDailyRoutineTask {
  id: string;
  petId: string;
  title: string;
  objective: string;
  urgencyLabel: string;
  runDurationSeconds: number;
  expiresAt: number;
  xpReward: number;
  exclusivePowerUpId: string;
  status: 'assigned' | 'in_progress' | 'ready' | 'completed' | 'expired';
  runEndsAt: number | null;
}

export interface PetDropEvent {
  id: string;
  type: 'game' | 'pet';
  targetId: string;
  title: string;
  gameTitle: string;
  timestamp: number;
}

export interface ArcadePetState {
  acquiredPetIds: string[];
  unlockedGames: Record<string, GameUnlockSource>;
  petAssignments: Record<string, string>; // petId -> gameId
  petActiveTimers: Record<string, number>; // petId -> seconds left
  petAccruedLsc: Record<string, number>;
  passiveAccruedLsc: Record<string, number>;
  onlineAccruedLsc: Record<string, number>;
  petSatiety: Record<string, number>;
  petHealth: Record<string, number>;
  injuredPetIds: string[];
  petFeedBuffPct: Record<string, number>;
  petLevels: Record<string, number>;
  petXp: Record<string, number>;
  foodInventory: Record<string, number>;
  incomeMode: 'online' | 'passive';
  doublePetsRemaining: number;
  recentDrops: PetDropEvent[];
  dailyRoutines: PetDailyRoutineTask[];
  dailyRoutineResetAt: number;
  exclusivePowerUps: Record<string, number>;
  activeExclusivePowerUps: Record<string, number>;
}

export const ARCADE_GAMES_CATALOG: ArcadeGameMeta[] = [
  { id: 'miner', title: 'Time Miner', desc: 'Click & Earn', multiplier: '100PTS', category: 'Instant Win', unlockCost: 120 },
  { id: 'heads', title: 'Flip Fate', desc: 'Heads or Tails', multiplier: '2X', category: 'Risk', unlockCost: 140 },
  { id: 'rps', title: 'Tactical Arena', desc: 'Rock Paper Scissors', multiplier: '2X', category: 'Strategy', unlockCost: 140 },
  { id: 'wheel', title: 'Neon Wheel', desc: 'Spin to Win', multiplier: '10X', category: 'Instant Win', unlockCost: 180 },
  { id: 'guess', title: 'Neural Guess', desc: 'Higher or Lower', multiplier: 'Variable', category: 'Risk', unlockCost: 160 },
  { id: 'dice', title: 'Cosmic Dice', desc: 'Roll the Bones', multiplier: '5X', category: 'Table Games', unlockCost: 180 },
  { id: 'ace', title: 'Ace Hunter', desc: 'Find the Card', multiplier: '3X', category: 'Table Games', unlockCost: 200 },
  { id: 'crypto_slots', title: 'Slot Machine', desc: 'Match Symbols', multiplier: '100X', category: 'Slots', unlockCost: 250 },
  { id: 'roulette', title: 'Roulette', desc: 'Red or Black', multiplier: '14X', category: 'Table Games', unlockCost: 240 },
  { id: 'keno', title: 'Keno Grid', desc: 'Pick Numbers', multiplier: 'Variable', category: 'Instant Win', unlockCost: 190 },
  { id: 'blackjack', title: 'Blackjack', desc: 'Hit or Stand', multiplier: '2.5X', category: 'Table Games', unlockCost: 220 },
  { id: 'mines', title: 'Mines', desc: 'Extraction', multiplier: 'Scaling', category: 'Strategy', unlockCost: 220 },
  { id: 'color', title: 'Color Predict', desc: 'Blue or Red', multiplier: '1.9X', category: 'Risk', unlockCost: 150 },
  { id: 'crazy', title: 'Crazy Times', desc: 'Wheel Bonus', multiplier: '500X', category: 'Instant Win', unlockCost: 300 },
  { id: 'double', title: 'Double Risk', desc: 'Risk it all', multiplier: '2X++', category: 'Risk', unlockCost: 210 },
];

export const EXCLUSIVE_POWERUPS_CATALOG: ExclusivePowerUpDef[] = [
  {
    id: 'exp-solar-core',
    name: 'Solar Overdrive',
    desc: '+50% bonus LSC yield across all deployed pets.',
    badgeText: '+50% YIELD',
    durationSeconds: 2700,
    durationLabel: '45m',
    accentFrom: '#facc15',
    accentTo: '#f59e0b',
  },
  {
    id: 'exp-golden-compass',
    name: 'Midas Compass',
    desc: '+35% jackpot entry odds & rare multiplier surge.',
    badgeText: '+35% LUCK',
    durationSeconds: 3600,
    durationLabel: '60m',
    accentFrom: '#fde047',
    accentTo: '#38bdf8',
  },
  {
    id: 'exp-chrono-shield',
    name: 'Chrono Shield',
    desc: 'Freezes pet hunger drain & shields active runs.',
    badgeText: '0% DRAIN',
    durationSeconds: 1800,
    durationLabel: '30m',
    accentFrom: '#34d399',
    accentTo: '#facc15',
  },
];

const PET_ROUTINE_BLUEPRINTS: Record<
  string,
  Array<{
    title: string;
    objective: string;
    urgencyLabel: string;
    windowMinutes: number;
    runDurationSeconds: number;
    xpReward: number;
    exclusivePowerUpId: string;
  }>
> = {
  'pet-byte': [
    {
      title: 'Core Shaft Calibration',
      objective: 'Sync Rusty Byte drill resonance before the shift window closes.',
      urgencyLabel: 'Flash Window',
      windowMinutes: 90,
      runDurationSeconds: 5,
      xpReward: 140,
      exclusivePowerUpId: 'exp-solar-core',
    },
    {
      title: 'Deep Vein Ore Scan',
      objective: 'Sweep lower arcade floor telemetry for bonus shard veins.',
      urgencyLabel: 'Daily Shift',
      windowMinutes: 240,
      runDurationSeconds: 6,
      xpReward: 165,
      exclusivePowerUpId: 'exp-chrono-shield',
    },
  ],
  'pet-owl': [
    {
      title: 'Neon Wheel Alignment',
      objective: 'Calibrate optic sensors to track spin sector momentum.',
      urgencyLabel: 'Flash Window',
      windowMinutes: 110,
      runDurationSeconds: 5,
      xpReward: 175,
      exclusivePowerUpId: 'exp-golden-compass',
    },
  ],
  'pet-crab': [
    {
      title: 'Shell Armor Check',
      objective: 'Verify vault claw hydraulics and stabilize emergency reserves.',
      urgencyLabel: 'Urgent Duty',
      windowMinutes: 75,
      runDurationSeconds: 5,
      xpReward: 185,
      exclusivePowerUpId: 'exp-chrono-shield',
    },
    {
      title: 'Vault Lock Patrol',
      objective: 'Audit Double Risk odds tables during peak arcade traffic.',
      urgencyLabel: 'Daily Shift',
      windowMinutes: 195,
      runDurationSeconds: 6,
      xpReward: 160,
      exclusivePowerUpId: 'exp-golden-compass',
    },
  ],
  'pet-fox': [
    {
      title: 'Cipher Deck Shuffle',
      objective: 'Run tactical card-counting telemetry across Blackjack tables.',
      urgencyLabel: 'Rush Contract',
      windowMinutes: 120,
      runDurationSeconds: 6,
      xpReward: 210,
      exclusivePowerUpId: 'exp-golden-compass',
    },
    {
      title: 'High-Stakes Recon',
      objective: 'Scout dealer shoe patterns before the daily reset.',
      urgencyLabel: 'Daily Shift',
      windowMinutes: 300,
      runDurationSeconds: 7,
      xpReward: 230,
      exclusivePowerUpId: 'exp-solar-core',
    },
  ],
  'pet-lynx': [
    {
      title: 'Chrono Phase Drift',
      objective: 'Synchronize spin timing harmonics inside the Roulette floor.',
      urgencyLabel: 'Flash Window',
      windowMinutes: 95,
      runDurationSeconds: 6,
      xpReward: 240,
      exclusivePowerUpId: 'exp-chrono-shield',
    },
  ],
  'pet-dragon': [
    {
      title: 'Draconic Vault Ignition',
      objective: 'Supercharge high-multiplier chambers for maximum arcade surge.',
      urgencyLabel: 'Apex Mandate',
      windowMinutes: 150,
      runDurationSeconds: 8,
      xpReward: 320,
      exclusivePowerUpId: 'exp-solar-core',
    },
  ],
};

export const getPetXpToNextLevel = (level: number): number => Math.max(100, level * 100);

export const buildDailyRoutineForPet = (
  petId: string,
  now = Date.now(),
  variantIndex = 0
): PetDailyRoutineTask => {
  const pool = PET_ROUTINE_BLUEPRINTS[petId] || PET_ROUTINE_BLUEPRINTS['pet-byte'];
  const picked = pool[variantIndex % pool.length];
  return {
    id: `routine_${petId}_${now}_${variantIndex}`,
    petId,
    title: picked.title,
    objective: picked.objective,
    urgencyLabel: picked.urgencyLabel,
    runDurationSeconds: picked.runDurationSeconds,
    expiresAt: now + picked.windowMinutes * 60 * 1000,
    xpReward: picked.xpReward,
    exclusivePowerUpId: picked.exclusivePowerUpId,
    status: 'assigned',
    runEndsAt: null,
  };
};

export const createInitialDailyRoutines = (
  petIds: string[],
  now = Date.now()
): PetDailyRoutineTask[] => {
  return petIds.map((petId, idx) => buildDailyRoutineForPet(petId, now, idx));
};

export const PET_FOOD_CATALOG: PetFoodDef[] = [
  {
    id: 'food-kibble',
    name: 'Byte Kibble',
    desc: 'Stops active deployment, restores +45% satiety and +25 HP.',
    cost: 15,
    satietyRestore: 45,
    healthRestore: 25,
    nextRunBonusPct: 10,
    accent: '#10b981',
  },
  {
    id: 'food-berry',
    name: 'Neon Berry',
    desc: 'Halts deployment cleanly, cures minor injuries (+50 HP) & +75% satiety.',
    cost: 35,
    satietyRestore: 75,
    healthRestore: 50,
    nextRunBonusPct: 20,
    accent: '#06b6d4',
  },
  {
    id: 'food-feast',
    name: 'Omega Feast',
    desc: 'Full emergency recovery: 100 HP, cures injury, 100% fullness & +35% buff.',
    cost: 75,
    satietyRestore: 100,
    healthRestore: 100,
    nextRunBonusPct: 35,
    accent: '#f59e0b',
  },
];

export const ARCADE_PETS_CATALOG: ArcadePetDef[] = [
  {
    id: 'pet-byte',
    name: 'Rusty Byte',
    variety: 'Miner Bot',
    rarity: 'Common',
    incomePerMin: 12,
    passiveIncomePerMin: 12,
    onlineIncomePerMin: 22,
    durationSeconds: 7200,
    durationLabel: '2h 00m',
    acquireCost: 150,
    deployCost: 40,
    accentFrom: '#38bdf8',
    accentTo: '#3b82f6',
    botShape: 'byte',
    preferredGameIds: ['miner', 'mines', 'keno'],
    synergyBonusPct: 50,
    synergyLabel: 'Overclocked Drill',
    baseLevel: 3,
  },
  {
    id: 'pet-owl',
    name: 'Neon Owl',
    variety: 'Spin Bot',
    rarity: 'Rare',
    incomePerMin: 24,
    passiveIncomePerMin: 24,
    onlineIncomePerMin: 44,
    durationSeconds: 14400,
    durationLabel: '4h 00m',
    acquireCost: 320,
    deployCost: 85,
    accentFrom: '#f472b6',
    accentTo: '#ec4899',
    botShape: 'owl',
    preferredGameIds: ['wheel', 'crazy', 'crypto_slots'],
    synergyBonusPct: 50,
    synergyLabel: 'Spin Resonance',
    baseLevel: 5,
  },
  {
    id: 'pet-crab',
    name: 'Volt Crab',
    variety: 'Vault Bot',
    rarity: 'Rare',
    incomePerMin: 28,
    passiveIncomePerMin: 28,
    onlineIncomePerMin: 52,
    durationSeconds: 14400,
    durationLabel: '4h 00m',
    acquireCost: 380,
    deployCost: 95,
    accentFrom: '#f472b6',
    accentTo: '#db2777',
    botShape: 'crab',
    preferredGameIds: ['double', 'heads', 'color'],
    synergyBonusPct: 50,
    synergyLabel: 'Vault Hedge',
    baseLevel: 6,
  },
  {
    id: 'pet-fox',
    name: 'Cyber Fox',
    variety: 'Card Bot',
    rarity: 'Epic',
    incomePerMin: 42,
    passiveIncomePerMin: 42,
    onlineIncomePerMin: 76,
    durationSeconds: 21600,
    durationLabel: '6h 00m',
    acquireCost: 540,
    deployCost: 150,
    accentFrom: '#c084fc',
    accentTo: '#9333ea',
    botShape: 'fox',
    preferredGameIds: ['blackjack', 'ace', 'dice'],
    synergyBonusPct: 50,
    synergyLabel: 'Deck Intuition',
    baseLevel: 8,
  },
  {
    id: 'pet-lynx',
    name: 'Chrono Lynx',
    variety: 'Spin Bot',
    rarity: 'Legendary',
    incomePerMin: 50,
    passiveIncomePerMin: 50,
    onlineIncomePerMin: 92,
    durationSeconds: 28800,
    durationLabel: '8h 00m',
    acquireCost: 680,
    deployCost: 190,
    accentFrom: '#fbbf24',
    accentTo: '#f59e0b',
    botShape: 'lynx',
    preferredGameIds: ['roulette', 'wheel', 'crypto_slots'],
    synergyBonusPct: 60,
    synergyLabel: 'Chrono Edge',
    baseLevel: 10,
  },
  {
    id: 'pet-dragon',
    name: 'Quantum Dragon',
    variety: 'Vault Bot',
    rarity: 'Star',
    incomePerMin: 75,
    passiveIncomePerMin: 75,
    onlineIncomePerMin: 140,
    durationSeconds: 43200,
    durationLabel: '12h 00m',
    acquireCost: 950,
    deployCost: 280,
    accentFrom: '#758bfd',
    accentTo: '#ff875c',
    botShape: 'dragon',
    preferredGameIds: ['crazy', 'mines', 'roulette'],
    synergyBonusPct: 75,
    synergyLabel: 'Draconic Surge',
    baseLevel: 14,
  },
];

export const checkPetGameSynergy = (pet: ArcadePetDef, gameId?: string) => {
  if (!gameId) {
    return { hasSynergy: false, multiplier: 1, bonusPct: 0, label: '' };
  }
  const hasSynergy = pet.preferredGameIds.includes(gameId);
  return {
    hasSynergy,
    multiplier: hasSynergy ? 1 + pet.synergyBonusPct / 100 : 1,
    bonusPct: hasSynergy ? pet.synergyBonusPct : 0,
    label: hasSynergy ? pet.synergyLabel : '',
  };
};

export const computePetIncomeRates = (
  pet: ArcadePetDef,
  options: {
    gameId?: string;
    isGameUnlocked?: boolean;
    doublePets?: boolean;
    isOnline?: boolean;
    feedBuffPct?: number;
    solarOverdriveActive?: boolean;
  }
) => {
  const synergy = options.isGameUnlocked
    ? checkPetGameSynergy(pet, options.gameId)
    : { hasSynergy: false, multiplier: 1, bonusPct: 0, label: '' };
  const petMult = options.doublePets ? 2 : 1;
  const buffMult = 1 + (options.feedBuffPct || 0) / 100;
  const solarMult = options.solarOverdriveActive ? 1.5 : 1;
  const totalMult = petMult * synergy.multiplier * buffMult * solarMult;

  const passiveRatePerMin = Math.round(pet.passiveIncomePerMin * totalMult);
  const onlineRatePerMin = Math.round(pet.onlineIncomePerMin * totalMult);
  const activeRatePerMin = options.isOnline ? onlineRatePerMin : passiveRatePerMin;

  return {
    passiveRatePerMin,
    onlineRatePerMin,
    activeRatePerMin,
    synergy,
  };
};

const STORAGE_KEY = 'lucisin_arcade_pets_v4';
export const ARCADE_PETS_UPDATED_EVENT = 'arcade-pets-updated';

const INITIAL_NOW = Date.now();

const DEFAULT_STATE: ArcadePetState = {
  acquiredPetIds: ['pet-byte', 'pet-crab', 'pet-fox'],
  unlockedGames: {
    miner: 'paid',
    blackjack: 'dropped',
    double: 'dropped',
  },
  petAssignments: {
    'pet-byte': 'miner',
    'pet-crab': 'double',
    'pet-fox': 'blackjack',
  },
  petActiveTimers: {
    'pet-byte': 5400,
  },
  petAccruedLsc: {
    'pet-byte': 24,
    'pet-crab': 0,
    'pet-fox': 0,
  },
  passiveAccruedLsc: {
    'pet-byte': 10,
    'pet-crab': 0,
    'pet-fox': 0,
  },
  onlineAccruedLsc: {
    'pet-byte': 14,
    'pet-crab': 0,
    'pet-fox': 0,
  },
  petSatiety: {
    'pet-byte': 78,
    'pet-crab': 46,
    'pet-fox': 92,
  },
  petHealth: {
    'pet-byte': 92,
    'pet-crab': 28,
    'pet-fox': 96,
  },
  injuredPetIds: ['pet-crab'],
  petFeedBuffPct: {},
  petLevels: {
    'pet-byte': 3,
    'pet-crab': 6,
    'pet-fox': 8,
  },
  petXp: {
    'pet-byte': 160,
    'pet-crab': 290,
    'pet-fox': 540,
  },
  foodInventory: {
    'food-kibble': 3,
    'food-berry': 1,
    'food-feast': 0,
  },
  incomeMode: 'online',
  doublePetsRemaining: 0,
  recentDrops: [],
  dailyRoutines: createInitialDailyRoutines(['pet-byte', 'pet-crab', 'pet-fox'], INITIAL_NOW),
  dailyRoutineResetAt: INITIAL_NOW + 24 * 60 * 60 * 1000,
  exclusivePowerUps: {
    'exp-solar-core': 1,
  },
  activeExclusivePowerUps: {},
};

export const getArcadePetState = (): ArcadePetState => {
  try {
    const raw =
      localStorage.getItem(STORAGE_KEY) ||
      localStorage.getItem('lucisin_arcade_pets_v3') ||
      localStorage.getItem('lucisin_arcade_pets_v2');
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw);
    const hasHealthField = Boolean(parsed?.petHealth);
    const acquiredPetIds = Array.isArray(parsed?.acquiredPetIds)
      ? hasHealthField
        ? parsed.acquiredPetIds
        : Array.from(new Set([...parsed.acquiredPetIds, 'pet-crab']))
      : DEFAULT_STATE.acquiredPetIds;
    const now = Date.now();
    const dailyRoutines: PetDailyRoutineTask[] =
      Array.isArray(parsed?.dailyRoutines) && parsed.dailyRoutines.length > 0
        ? parsed.dailyRoutines
        : createInitialDailyRoutines(acquiredPetIds, now);

    return {
      ...DEFAULT_STATE,
      ...parsed,
      acquiredPetIds,
      unlockedGames: parsed?.unlockedGames
        ? { ...DEFAULT_STATE.unlockedGames, ...parsed.unlockedGames }
        : DEFAULT_STATE.unlockedGames,
      petAssignments: parsed?.petAssignments
        ? { ...DEFAULT_STATE.petAssignments, ...parsed.petAssignments }
        : DEFAULT_STATE.petAssignments,
      petActiveTimers: parsed?.petActiveTimers || DEFAULT_STATE.petActiveTimers,
      petAccruedLsc: parsed?.petAccruedLsc || DEFAULT_STATE.petAccruedLsc,
      passiveAccruedLsc: parsed?.passiveAccruedLsc || DEFAULT_STATE.passiveAccruedLsc,
      onlineAccruedLsc: parsed?.onlineAccruedLsc || DEFAULT_STATE.onlineAccruedLsc,
      petSatiety: parsed?.petSatiety || DEFAULT_STATE.petSatiety,
      petHealth: parsed?.petHealth || DEFAULT_STATE.petHealth,
      injuredPetIds: Array.isArray(parsed?.injuredPetIds)
        ? parsed.injuredPetIds
        : DEFAULT_STATE.injuredPetIds,
      petFeedBuffPct: parsed?.petFeedBuffPct || {},
      petLevels: parsed?.petLevels || DEFAULT_STATE.petLevels,
      petXp: parsed?.petXp || DEFAULT_STATE.petXp,
      foodInventory: parsed?.foodInventory || DEFAULT_STATE.foodInventory,
      incomeMode: parsed?.incomeMode === 'passive' ? 'passive' : 'online',
      recentDrops: Array.isArray(parsed?.recentDrops) ? parsed.recentDrops : [],
      dailyRoutines,
      dailyRoutineResetAt: parsed?.dailyRoutineResetAt || DEFAULT_STATE.dailyRoutineResetAt,
      exclusivePowerUps: parsed?.exclusivePowerUps || DEFAULT_STATE.exclusivePowerUps,
      activeExclusivePowerUps: parsed?.activeExclusivePowerUps || {},
    };
  } catch {
    return DEFAULT_STATE;
  }
};

export const saveArcadePetState = (next: ArcadePetState) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new CustomEvent(ARCADE_PETS_UPDATED_EVENT, { detail: next }));
  } catch {
    // Ignore storage quota errors in restricted frames
  }
};

export const buyPetFood = (
  state: ArcadePetState,
  foodId: string,
  quantity = 1
): { ok: boolean; cost: number; state: ArcadePetState } => {
  const food = PET_FOOD_CATALOG.find((f) => f.id === foodId);
  if (!food) return { ok: false, cost: 0, state };
  const totalCost = food.cost * quantity;
  const next: ArcadePetState = {
    ...state,
    foodInventory: {
      ...state.foodInventory,
      [foodId]: (state.foodInventory[foodId] || 0) + quantity,
    },
  };
  saveArcadePetState(next);
  return { ok: true, cost: totalCost, state: next };
};

/**
 * Feeds an acquired pet using Pet Food from inventory.
 * If the pet is currently deployed, feeding immediately stops the deployment process,
 * restores satiety, applies a next-run buff, and preserves accrued passive/online LSC.
 */
export const feedPetAndStopDeployment = (
  state: ArcadePetState,
  petId: string,
  foodId: string
): {
  ok: boolean;
  stoppedDeployment: boolean;
  healedInjury: boolean;
  bankedLsc: number;
  state: ArcadePetState;
  error?: string;
} => {
  if (!state.acquiredPetIds.includes(petId)) {
    return { ok: false, stoppedDeployment: false, healedInjury: false, bankedLsc: 0, state, error: 'Acquire this pet first.' };
  }
  const food = PET_FOOD_CATALOG.find((f) => f.id === foodId);
  if (!food) {
    return { ok: false, stoppedDeployment: false, healedInjury: false, bankedLsc: 0, state, error: 'Food item not found.' };
  }
  const stock = state.foodInventory[foodId] || 0;
  if (stock <= 0) {
    return { ok: false, stoppedDeployment: false, healedInjury: false, bankedLsc: 0, state, error: `Out of ${food.name}. Buy it below to feed.` };
  }

  const wasDeployed = (state.petActiveTimers[petId] || 0) > 0;
  const nextTimers = { ...state.petActiveTimers };
  if (wasDeployed) {
    delete nextTimers[petId];
  }

  const currentSatiety = state.petSatiety[petId] ?? 80;
  const nextSatiety = Math.min(100, currentSatiety + food.satietyRestore);
  const currentHealth = state.petHealth?.[petId] ?? 100;
  const nextHealth = Math.min(100, currentHealth + food.healthRestore);
  const wasInjured = (state.injuredPetIds || []).includes(petId);
  const healedInjury = wasInjured && nextHealth >= 50;
  const nextInjured = healedInjury
    ? state.injuredPetIds.filter((id) => id !== petId)
    : state.injuredPetIds || [];

  const bankedLsc = Math.floor(state.petAccruedLsc[petId] || 0);

  const next: ArcadePetState = {
    ...state,
    petActiveTimers: nextTimers,
    foodInventory: {
      ...state.foodInventory,
      [foodId]: stock - 1,
    },
    petSatiety: {
      ...state.petSatiety,
      [petId]: nextSatiety,
    },
    petHealth: {
      ...(state.petHealth || {}),
      [petId]: nextHealth,
    },
    injuredPetIds: nextInjured,
    petFeedBuffPct: {
      ...state.petFeedBuffPct,
      [petId]: Math.max(state.petFeedBuffPct[petId] || 0, food.nextRunBonusPct),
    },
  };
  saveArcadePetState(next);
  return {
    ok: true,
    stoppedDeployment: wasDeployed,
    healedInjury,
    bankedLsc,
    state: next,
  };
};

export const assignPetToGame = (
  state: ArcadePetState,
  petId: string,
  gameId: string
): { ok: boolean; state: ArcadePetState; error?: string } => {
  if (!state.acquiredPetIds.includes(petId)) {
    return { ok: false, state, error: 'Acquire this pet first before assigning it to a game.' };
  }
  const unlockStatus = state.unlockedGames[gameId];
  if (!unlockStatus) {
    return {
      ok: false,
      state,
      error: 'Arcade Item locked. Pay for this Arcade game or earn it as a Drop while playing.',
    };
  }
  const next: ArcadePetState = {
    ...state,
    petAssignments: {
      ...state.petAssignments,
      [petId]: gameId,
    },
  };
  saveArcadePetState(next);
  return { ok: true, state: next };
};

export const unlockGameByPayment = (
  state: ArcadePetState,
  gameId: string
): { ok: boolean; cost: number; state: ArcadePetState } => {
  const game = ARCADE_GAMES_CATALOG.find((g) => g.id === gameId);
  if (!game) return { ok: false, cost: 0, state };
  if (state.unlockedGames[gameId]) return { ok: true, cost: 0, state };

  const next: ArcadePetState = {
    ...state,
    unlockedGames: {
      ...state.unlockedGames,
      [gameId]: 'paid',
    },
  };
  saveArcadePetState(next);
  return { ok: true, cost: game.unlockCost, state: next };
};

export const acquirePetByPurchase = (
  state: ArcadePetState,
  petId: string
): { ok: boolean; cost: number; state: ArcadePetState } => {
  const pet = ARCADE_PETS_CATALOG.find((p) => p.id === petId);
  if (!pet) return { ok: false, cost: 0, state };
  if (state.acquiredPetIds.includes(petId)) return { ok: true, cost: 0, state };

  const hasRoutine = state.dailyRoutines.some((r) => r.petId === petId);
  const nextRoutines = hasRoutine
    ? state.dailyRoutines
    : [...state.dailyRoutines, buildDailyRoutineForPet(petId)];

  const next: ArcadePetState = {
    ...state,
    acquiredPetIds: [...state.acquiredPetIds, petId],
    petLevels: {
      ...state.petLevels,
      [petId]: state.petLevels?.[petId] ?? pet.baseLevel,
    },
    petXp: {
      ...(state.petXp || {}),
      [petId]: state.petXp?.[petId] ?? 0,
    },
    dailyRoutines: nextRoutines,
  };
  saveArcadePetState(next);
  return { ok: true, cost: pet.acquireCost, state: next };
};

export const startPetDailyRoutine = (
  state: ArcadePetState,
  taskId: string
): { ok: boolean; state: ArcadePetState; error?: string } => {
  const now = Date.now();
  const task = state.dailyRoutines.find((r) => r.id === taskId);
  if (!task) return { ok: false, state, error: 'Routine task not found.' };
  if (now >= task.expiresAt) return { ok: false, state, error: 'Task window expired. Refresh daily routines.' };
  if ((state.injuredPetIds || []).includes(task.petId) || (state.petHealth?.[task.petId] ?? 100) < 50) {
    return { ok: false, state, error: 'Heal this pet above 50% HP before running its daily routine.' };
  }
  if (task.status !== 'assigned') return { ok: false, state, error: 'Task already started or completed.' };

  const next: ArcadePetState = {
    ...state,
    dailyRoutines: state.dailyRoutines.map((r) =>
      r.id === taskId
        ? { ...r, status: 'in_progress', runEndsAt: now + r.runDurationSeconds * 1000 }
        : r
    ),
  };
  saveArcadePetState(next);
  return { ok: true, state: next };
};

export const claimPetDailyRoutine = (
  state: ArcadePetState,
  taskId: string
): {
  ok: boolean;
  xpGranted: number;
  leveledUp: boolean;
  newLevel: number;
  exclusiveItem: ExclusivePowerUpDef | null;
  state: ArcadePetState;
  error?: string;
} => {
  const task = state.dailyRoutines.find((r) => r.id === taskId);
  if (!task) {
    return { ok: false, xpGranted: 0, leveledUp: false, newLevel: 1, exclusiveItem: null, state, error: 'Task not found.' };
  }
  if (task.status !== 'ready') {
    return { ok: false, xpGranted: 0, leveledUp: false, newLevel: 1, exclusiveItem: null, state, error: 'Complete the routine timer first.' };
  }

  const pet = ARCADE_PETS_CATALOG.find((p) => p.id === task.petId);
  let level = state.petLevels?.[task.petId] ?? pet?.baseLevel ?? 1;
  let xp = (state.petXp?.[task.petId] ?? 0) + task.xpReward;
  let leveledUp = false;

  while (xp >= getPetXpToNextLevel(level)) {
    xp -= getPetXpToNextLevel(level);
    level += 1;
    leveledUp = true;
  }

  const exclusiveItem =
    EXCLUSIVE_POWERUPS_CATALOG.find((e) => e.id === task.exclusivePowerUpId) ||
    EXCLUSIVE_POWERUPS_CATALOG[0];

  const next: ArcadePetState = {
    ...state,
    petLevels: {
      ...state.petLevels,
      [task.petId]: level,
    },
    petXp: {
      ...(state.petXp || {}),
      [task.petId]: xp,
    },
    exclusivePowerUps: {
      ...(state.exclusivePowerUps || {}),
      [exclusiveItem.id]: ((state.exclusivePowerUps || {})[exclusiveItem.id] || 0) + 1,
    },
    activeExclusivePowerUps: {
      ...(state.activeExclusivePowerUps || {}),
      [exclusiveItem.id]: exclusiveItem.durationSeconds,
    },
    dailyRoutines: state.dailyRoutines.map((r) =>
      r.id === taskId ? { ...r, status: 'completed', runEndsAt: null } : r
    ),
  };
  saveArcadePetState(next);
  return {
    ok: true,
    xpGranted: task.xpReward,
    leveledUp,
    newLevel: level,
    exclusiveItem,
    state: next,
  };
};

export const refreshPetDailyRoutines = (state: ArcadePetState): ArcadePetState => {
  const now = Date.now();
  const seedShift = Math.floor(now / 1000) % 5;
  const next: ArcadePetState = {
    ...state,
    dailyRoutines: state.acquiredPetIds.map((petId, idx) =>
      buildDailyRoutineForPet(petId, now, idx + seedShift + 1)
    ),
    dailyRoutineResetAt: now + 24 * 60 * 60 * 1000,
  };
  saveArcadePetState(next);
  return next;
};

export const activateExclusivePowerUp = (
  state: ArcadePetState,
  powerUpId: string
): { ok: boolean; item?: ExclusivePowerUpDef; state: ArcadePetState; error?: string } => {
  const item = EXCLUSIVE_POWERUPS_CATALOG.find((e) => e.id === powerUpId);
  if (!item) return { ok: false, state, error: 'Exclusive item not found.' };
  const owned = (state.exclusivePowerUps || {})[powerUpId] || 0;
  if (owned <= 0) {
    return { ok: false, state, error: `Complete Pet Daily Routines to earn ${item.name}.` };
  }

  const next: ArcadePetState = {
    ...state,
    exclusivePowerUps: {
      ...(state.exclusivePowerUps || {}),
      [powerUpId]: owned - 1,
    },
    activeExclusivePowerUps: {
      ...(state.activeExclusivePowerUps || {}),
      [powerUpId]: item.durationSeconds,
    },
  };
  saveArcadePetState(next);
  return { ok: true, item, state: next };
};

/**
 * Triggered when a user completes a round in GameDetail.tsx.
 * Grants a chance to drop the played game's Arcade Item (if not yet unlocked) or an unacquired Pet!
 */
export const rollGameplayDrop = (playedGameId: string): PetDropEvent | null => {
  const state = getArcadePetState();
  const game = ARCADE_GAMES_CATALOG.find((g) => g.id === playedGameId);
  const gameTitle = game?.title || playedGameId;

  const isGameLocked = !state.unlockedGames[playedGameId];
  const unacquiredPets = ARCADE_PETS_CATALOG.filter((p) => !state.acquiredPetIds.includes(p.id));

  // Higher drop chance on locked games so playing feels rewarding
  const roll = Math.random();
  if (isGameLocked && roll < 0.45) {
    const drop: PetDropEvent = {
      id: `drop_${Date.now()}`,
      type: 'game',
      targetId: playedGameId,
      title: `${gameTitle} Arcade Item`,
      gameTitle,
      timestamp: Date.now(),
    };
    const next: ArcadePetState = {
      ...state,
      unlockedGames: {
        ...state.unlockedGames,
        [playedGameId]: 'dropped',
      },
      recentDrops: [drop, ...state.recentDrops].slice(0, 12),
    };
    saveArcadePetState(next);
    return drop;
  }

  if (unacquiredPets.length > 0 && roll < 0.28) {
    const picked = unacquiredPets[Math.floor(Math.random() * unacquiredPets.length)];
    const drop: PetDropEvent = {
      id: `drop_${Date.now()}`,
      type: 'pet',
      targetId: picked.id,
      title: `${picked.name} (${picked.rarity})`,
      gameTitle,
      timestamp: Date.now(),
    };
    const nextRoutines = state.dailyRoutines.some((r) => r.petId === picked.id)
      ? state.dailyRoutines
      : [...state.dailyRoutines, buildDailyRoutineForPet(picked.id)];
    const next: ArcadePetState = {
      ...state,
      acquiredPetIds: [...state.acquiredPetIds, picked.id],
      dailyRoutines: nextRoutines,
      recentDrops: [drop, ...state.recentDrops].slice(0, 12),
    };
    saveArcadePetState(next);
    return drop;
  }

  return null;
};

export interface ArcadeGameReview {
  id: string;
  gameId: string;
  author: string;
  rating: number;
  tags: string[];
  comment: string;
  date: string;
}

const REVIEWS_STORAGE_KEY = 'lucisin_arcade_game_reviews_v1';

const DEFAULT_GAME_REVIEWS: Record<string, ArcadeGameReview[]> = {
  miner: [
    {
      id: 'rev-1',
      gameId: 'miner',
      author: 'Sarah_Noir',
      rating: 5,
      tags: ['Fast Rounds', 'Fair Odds'],
      comment: 'Super snappy 100 LSC cycles and pairs nicely with Rusty Byte for steady passive mining.',
      date: '2h ago',
    },
    {
      id: 'rev-2',
      gameId: 'miner',
      author: 'VoltCraft',
      rating: 4,
      tags: ['Great Art'],
      comment: 'Love stacking hourly drops right after activating Double Points.',
      date: '1d ago',
    },
  ],
};

export const getArcadeGameReviews = (gameId: string): ArcadeGameReview[] => {
  try {
    const raw = localStorage.getItem(REVIEWS_STORAGE_KEY);
    const parsed: Record<string, ArcadeGameReview[]> = raw ? JSON.parse(raw) : {};
    if (Array.isArray(parsed[gameId]) && parsed[gameId].length > 0) {
      return parsed[gameId];
    }
  } catch {
    // ignore storage errors
  }
  return (
    DEFAULT_GAME_REVIEWS[gameId] || [
      {
        id: `default-${gameId}-1`,
        gameId,
        author: 'Sarah_Noir',
        rating: 5,
        tags: ['High Multiplier', 'Fast Rounds'],
        comment: 'Responsive arcade loop with consistent multipliers and clean visual feedback.',
        date: '3h ago',
      },
    ]
  );
};

export const submitArcadeGameReview = (
  gameId: string,
  payload: { author: string; rating: number; tags: string[]; comment: string }
): ArcadeGameReview[] => {
  const existing = getArcadeGameReviews(gameId);
  const newReview: ArcadeGameReview = {
    id: `rev-${Date.now()}`,
    gameId,
    author: payload.author || 'Player',
    rating: Math.max(1, Math.min(5, payload.rating)),
    tags: payload.tags,
    comment: payload.comment.trim(),
    date: 'Just now',
  };
  const nextForGame = [newReview, ...existing];
  try {
    const raw = localStorage.getItem(REVIEWS_STORAGE_KEY);
    const parsed: Record<string, ArcadeGameReview[]> = raw ? JSON.parse(raw) : {};
    parsed[gameId] = nextForGame;
    localStorage.setItem(REVIEWS_STORAGE_KEY, JSON.stringify(parsed));
  } catch {
    // ignore storage errors
  }
  return nextForGame;
};

