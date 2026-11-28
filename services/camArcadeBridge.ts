export type CamArcadeGameId = 'flip' | 'dice' | 'wheel';

export interface CamArcadeRoundItem {
  id: string;
  game: string;
  source: 'Random Cam' | 'Arcade';
  bet: number;
  multiplier: number;
  payout: number;
  won: boolean;
  timestamp: number;
}

export interface CamArcadeBridgeState {
  activeGame: CamArcadeGameId;
  betAmount: number;
  flipChoice: 'HEADS' | 'TAILS';
  diceTarget: 'under45' | 'over50' | 'lucky75';
  camConnected: boolean;
  partnerName?: string;
  recentRounds: CamArcadeRoundItem[];
}

export const CAM_ARCADE_UPDATED_EVENT = 'cam_arcade_updated';
const STORAGE_KEY = 'lucisin_cam_arcade_sync_v1';

const DEFAULT_STATE: CamArcadeBridgeState = {
  activeGame: 'flip',
  betAmount: 25,
  flipChoice: 'HEADS',
  diceTarget: 'over50',
  camConnected: false,
  partnerName: undefined,
  recentRounds: [],
};

export function getCamArcadeState(): CamArcadeBridgeState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_STATE };
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_STATE,
      ...parsed,
      recentRounds: Array.isArray(parsed?.recentRounds) ? parsed.recentRounds : [],
    };
  } catch {
    return { ...DEFAULT_STATE };
  }
}

export function saveCamArcadeState(
  patch: Partial<CamArcadeBridgeState>
): CamArcadeBridgeState {
  const current = getCamArcadeState();
  const next: CamArcadeBridgeState = {
    ...current,
    ...patch,
    recentRounds: patch.recentRounds ?? current.recentRounds,
  };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore storage quota failures
  }
  window.dispatchEvent(new CustomEvent(CAM_ARCADE_UPDATED_EVENT, { detail: next }));
  return next;
}

export function recordCamArcadeRound(round: CamArcadeRoundItem): CamArcadeBridgeState {
  const current = getCamArcadeState();
  const nextRounds = [round, ...current.recentRounds].slice(0, 12);
  return saveCamArcadeState({ recentRounds: nextRounds });
}
