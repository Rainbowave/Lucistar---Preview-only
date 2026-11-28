import { useEffect, useState } from 'react';

export const CREATOR_STREAK_UPDATED_EVENT = 'creator_streak:updated';
const STREAK_STORAGE_KEY = 'lucisin_creator_streak_v1';

export interface CreatorStreakTier {
  label: 'Spark' | 'Blaze' | 'Inferno' | 'Eternal';
  color: string;
  bg: string;
  glow: string;
  nextMilestone: number | null;
}

export interface CreatorStreakRecord {
  currentStreak: number;
  longestStreak: number;
  lastCheckInDate: string;
  weekActivity: boolean[];
}

export interface CreatorStreakState extends CreatorStreakRecord {
  checkedInToday: boolean;
  tier: CreatorStreakTier;
}

function getTodayDateString(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getYesterdayDateString(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function getStreakTier(days: number): CreatorStreakTier {
  if (days >= 30) {
    return {
      label: 'Eternal',
      color: '#22d3ee',
      bg: 'rgba(34, 211, 238, 0.16)',
      glow: '0 0 18px rgba(34, 211, 238, 0.25)',
      nextMilestone: null,
    };
  }
  if (days >= 14) {
    return {
      label: 'Inferno',
      color: '#ec4899',
      bg: 'rgba(236, 72, 153, 0.18)',
      glow: '0 0 18px rgba(236, 72, 153, 0.24)',
      nextMilestone: 30,
    };
  }
  if (days >= 7) {
    return {
      label: 'Blaze',
      color: '#fb8a55',
      bg: 'rgba(251, 138, 85, 0.18)',
      glow: '0 0 18px rgba(251, 138, 85, 0.24)',
      nextMilestone: 14,
    };
  }
  return {
    label: 'Spark',
    color: '#fbbf24',
    bg: 'rgba(251, 191, 36, 0.16)',
    glow: '0 0 16px rgba(251, 191, 36, 0.2)',
    nextMilestone: 7,
  };
}

function getSeededStreakDays(seed: string): number {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return 6 + (hash % 29); // 6 to 34 consecutive active days
}

function buildWeekActivity(streak: number, checkedInToday: boolean): boolean[] {
  const filledCount = Math.min(7, Math.max(1, streak));
  const arr = Array(7).fill(false);
  const endIdx = checkedInToday ? 6 : 5;
  for (let i = 0; i < filledCount; i++) {
    const idx = endIdx - i;
    if (idx >= 0) arr[idx] = true;
  }
  return arr;
}

function readAllStreakRecords(): Record<string, CreatorStreakRecord> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = localStorage.getItem(STREAK_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Record<string, CreatorStreakRecord>) : {};
  } catch {
    return {};
  }
}

function writeAllStreakRecords(map: Record<string, CreatorStreakRecord>): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STREAK_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // Ignore quota errors
  }
}

export function getCreatorStreakState(
  userKey: string,
  overrideDays?: number
): CreatorStreakState {
  const key = (userKey || 'creator').toLowerCase().replace(/^@/, '');
  const today = getTodayDateString();
  const yesterday = getYesterdayDateString();
  const all = readAllStreakRecords();
  const existing = all[key];

  if (existing) {
    const isBroken =
      existing.lastCheckInDate !== today && existing.lastCheckInDate !== yesterday;
    const currentStreak = isBroken ? 1 : existing.currentStreak;
    const checkedInToday = existing.lastCheckInDate === today;
    const longestStreak = Math.max(existing.longestStreak, currentStreak);
    return {
      currentStreak,
      longestStreak,
      lastCheckInDate: existing.lastCheckInDate,
      checkedInToday,
      weekActivity: buildWeekActivity(currentStreak, checkedInToday),
      tier: getStreakTier(currentStreak),
    };
  }

  const baseDays =
    typeof overrideDays === 'number' && overrideDays > 0
      ? overrideDays
      : getSeededStreakDays(key);

  return {
    currentStreak: baseDays,
    longestStreak: Math.max(baseDays, baseDays + 4),
    lastCheckInDate: yesterday,
    checkedInToday: false,
    weekActivity: buildWeekActivity(baseDays, false),
    tier: getStreakTier(baseDays),
  };
}

export function checkInCreatorStreak(
  userKey: string,
  overrideDays?: number
): CreatorStreakState {
  const key = (userKey || 'creator').toLowerCase().replace(/^@/, '');
  const today = getTodayDateString();
  const current = getCreatorStreakState(key, overrideDays);

  if (current.checkedInToday) {
    return current;
  }

  const nextStreak = current.currentStreak + 1;
  const nextLongest = Math.max(current.longestStreak, nextStreak);
  const record: CreatorStreakRecord = {
    currentStreak: nextStreak,
    longestStreak: nextLongest,
    lastCheckInDate: today,
    weekActivity: buildWeekActivity(nextStreak, true),
  };

  const all = readAllStreakRecords();
  all[key] = record;
  writeAllStreakRecords(all);

  const nextState: CreatorStreakState = {
    ...record,
    checkedInToday: true,
    tier: getStreakTier(nextStreak),
  };

  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent(CREATOR_STREAK_UPDATED_EVENT, {
        detail: { key, state: nextState },
      })
    );
  }

  return nextState;
}

export function useCreatorStreak(userKey: string, overrideDays?: number) {
  const [streakState, setStreakState] = useState<CreatorStreakState>(() =>
    getCreatorStreakState(userKey, overrideDays)
  );

  useEffect(() => {
    setStreakState(getCreatorStreakState(userKey, overrideDays));
    const sync = () => setStreakState(getCreatorStreakState(userKey, overrideDays));
    window.addEventListener(CREATOR_STREAK_UPDATED_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(CREATOR_STREAK_UPDATED_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, [userKey, overrideDays]);

  const checkInToday = () => {
    const updated = checkInCreatorStreak(userKey, overrideDays);
    setStreakState(updated);
    return updated;
  };

  return { streakState, checkInToday };
}
