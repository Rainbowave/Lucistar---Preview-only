import { useEffect, useState } from 'react';
import {
  LUCISTYLE_UTILITIES,
  LuciStyleUtility,
  StyleSlotTitle,
} from '../utils/lucistyleData';
import { getShatterAvatar } from '../utils/shatterMedia';

export const LUCISTYLE_UPDATED_EVENT = 'lucistyle:updated';
export const PROFILE_PARTNER_UPDATED_EVENT = 'profile_partner:updated';

const STORAGE_KEY = 'lucisin_equipped_lucistyle_v2';
const PARTNER_STORAGE_KEY = 'lucisin_profile_partner_v1';

export type EquippedBySlot = Partial<Record<StyleSlotTitle, string>>;

export const DEFAULT_EQUIPPED_BY_SLOT: EquippedBySlot = {
  'Profile Picture Effect': 'ls-effect-prism',
  'Level Metrics': 'ls-metrics-star',
  'Profile Banner': 'ls-banner-volt',
  'Profile Card Banner': 'ls-cardbanner-muse',
  'Profile Hover Banner': 'ls-hover-star',
  'Profile Picture Shape': 'ls-shape-circle',
  'Comments Cover': 'ls-comment-purple',
  'Profile Background': 'ls-bg-gold',
  'Chat Icons': 'ls-chaticon-star',
  'Arcade Items': 'ls-arcade-cyberdeck',
  Pets: 'ls-pet-wyrm',
};

export function getEquippedBySlot(): EquippedBySlot {
  if (typeof window === 'undefined') return { ...DEFAULT_EQUIPPED_BY_SLOT };
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_EQUIPPED_BY_SLOT };
    const parsed = JSON.parse(raw) as Record<string, string>;
    const validIds = new Set(LUCISTYLE_UTILITIES.map((item) => item.id));
    const cleaned: EquippedBySlot = {};
    (Object.keys(parsed) as StyleSlotTitle[]).forEach((slot) => {
      const id = parsed[slot];
      if (id && validIds.has(id)) {
        cleaned[slot] = id;
      }
    });
    return cleaned;
  } catch {
    return { ...DEFAULT_EQUIPPED_BY_SLOT };
  }
}

export function saveEquippedBySlot(next: EquippedBySlot): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new CustomEvent(LUCISTYLE_UPDATED_EVENT, { detail: next }));
  } catch {
    // Ignore storage quota errors
  }
}

export function isLuciStyleItemEquipped(itemId: string, equipped?: EquippedBySlot): boolean {
  const map = equipped || getEquippedBySlot();
  return Object.values(map).includes(itemId);
}

export function toggleEquipLuciStyleItem(itemId: string): EquippedBySlot {
  const item = LUCISTYLE_UTILITIES.find((u) => u.id === itemId);
  if (!item) return getEquippedBySlot();

  const current = { ...getEquippedBySlot() };
  if (current[item.slotTitle] === item.id) {
    delete current[item.slotTitle];
  } else {
    current[item.slotTitle] = item.id;
  }
  saveEquippedBySlot(current);
  return current;
}

export function equipLuciStyleItem(itemId: string): EquippedBySlot {
  const item = LUCISTYLE_UTILITIES.find((u) => u.id === itemId);
  if (!item) return getEquippedBySlot();
  const current = { ...getEquippedBySlot(), [item.slotTitle]: item.id };
  saveEquippedBySlot(current);
  return current;
}

export function getEquippedUtilityForSlot(
  slotTitle: StyleSlotTitle,
  equipped?: EquippedBySlot
): LuciStyleUtility | null {
  const map = equipped || getEquippedBySlot();
  const id = map[slotTitle];
  if (!id) return null;
  return LUCISTYLE_UTILITIES.find((u) => u.id === id) || null;
}

export function getEquippedMapById(equipped?: EquippedBySlot): Record<string, boolean> {
  const map = equipped || getEquippedBySlot();
  const result: Record<string, boolean> = {};
  Object.values(map).forEach((id) => {
    if (id) result[id] = true;
  });
  return result;
}

export function useEquippedLuciStyle() {
  const [equippedBySlot, setEquippedBySlot] = useState<EquippedBySlot>(() => getEquippedBySlot());

  useEffect(() => {
    const sync = () => setEquippedBySlot(getEquippedBySlot());
    window.addEventListener(LUCISTYLE_UPDATED_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(LUCISTYLE_UPDATED_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const equippedMapById = getEquippedMapById(equippedBySlot);

  const getSlotItem = (slotTitle: StyleSlotTitle): LuciStyleUtility | null =>
    getEquippedUtilityForSlot(slotTitle, equippedBySlot);

  return {
    equippedBySlot,
    equippedMapById,
    getSlotItem,
    toggleEquip: (id: string) => setEquippedBySlot(toggleEquipLuciStyleItem(id)),
    equipItem: (id: string) => setEquippedBySlot(equipLuciStyleItem(id)),
  };
}

// ==========================================
// PROFILE PARTNER COMPONENT STORAGE & CATALOG
// ==========================================

export type RelationshipPreset =
  | 'Partner'
  | 'Soulmate'
  | 'Duo'
  | 'Bestie'
  | 'Co-Creator'
  | 'Rival'
  | 'Custom';

export interface PartnerProfileCandidate {
  username: string;
  displayName: string;
  avatarUrl: string;
  level: number;
  roleTag: string;
}

export interface PreviousBondRecord {
  username: string;
  displayName: string;
  avatarUrl: string;
  relationship: RelationshipPreset;
  period: string;
}

export interface ProfilePartnerConfig {
  partnerUsername: string;
  partnerDisplayName: string;
  partnerAvatarUrl: string;
  partnerLevel: number;
  relationship: RelationshipPreset;
  customRelationshipLabel: string;
  sinceLabel: string;
  previousBond?: PreviousBondRecord;
}

export const RELATIONSHIP_OPTIONS: Array<{
  id: RelationshipPreset;
  label: string;
  accent: string;
  subtitle: string;
}> = [
  { id: 'Partner', label: 'Partner', accent: '#fb8a55', subtitle: 'Romantic / Main Partner' },
  { id: 'Soulmate', label: 'Soulmate', accent: '#e879f9', subtitle: 'Bonded Across Realms' },
  { id: 'Duo', label: 'Duo', accent: '#38bdf8', subtitle: 'Arcade & Stream Duo' },
  { id: 'Bestie', label: 'Bestie', accent: '#fbbf24', subtitle: 'Inner Circle Best Friend' },
  { id: 'Co-Creator', label: 'Co-Creator', accent: '#fb8a55', subtitle: 'Studio Collab Partner' },
  { id: 'Rival', label: 'Rival', accent: '#c084fc', subtitle: 'Friendly Arena Rival' },
  { id: 'Custom', label: 'Custom', accent: '#34d399', subtitle: 'Write your own bond title' },
];

export const PARTNER_CANDIDATES: PartnerProfileCandidate[] = [
  {
    username: 'sarahnoir',
    displayName: 'Sarah Noir',
    avatarUrl: getShatterAvatar('chat_m1'),
    level: 58,
    roleTag: 'Visual Muse',
  },
  {
    username: 'neonrider',
    displayName: 'Neon Rider',
    avatarUrl: getShatterAvatar('chat_m2'),
    level: 49,
    roleTag: 'Arcade Ace',
  },
  {
    username: 'lunawave',
    displayName: 'Luna Wave',
    avatarUrl: getShatterAvatar('chat_m7'),
    level: 61,
    roleTag: 'Synth Creator',
  },
  {
    username: 'cyberfox',
    displayName: 'Cyber Fox',
    avatarUrl: getShatterAvatar('chat_m5'),
    level: 53,
    roleTag: 'Illustration Pro',
  },
  {
    username: 'scarletmuse',
    displayName: 'Scarlet Muse',
    avatarUrl: getShatterAvatar('chat_i5'),
    level: 64,
    roleTag: 'Intimacy VIP',
  },
];

function getDefaultPartnerConfig(profileUsername: string): ProfilePartnerConfig {
  const clean = profileUsername.toLowerCase();
  const fallback =
    PARTNER_CANDIDATES.find((c) => c.username.toLowerCase() !== clean) || PARTNER_CANDIDATES[0];
  const prevFallback =
    PARTNER_CANDIDATES.find(
      (c) => c.username.toLowerCase() !== clean && c.username !== fallback.username
    ) || PARTNER_CANDIDATES[1];
  return {
    partnerUsername: fallback.username,
    partnerDisplayName: fallback.displayName,
    partnerAvatarUrl: fallback.avatarUrl,
    partnerLevel: fallback.level,
    relationship: 'Partner',
    customRelationshipLabel: '',
    sinceLabel: '2026',
    previousBond: {
      username: prevFallback.username,
      displayName: prevFallback.displayName,
      avatarUrl: prevFallback.avatarUrl,
      relationship: 'Co-Creator',
      period: '2024 – 2025',
    },
  };
}

export function getProfilePartnerConfig(profileUsername: string): ProfilePartnerConfig {
  const key = profileUsername.toLowerCase() || 'default';
  if (typeof window === 'undefined') return getDefaultPartnerConfig(key);
  try {
    const raw = localStorage.getItem(PARTNER_STORAGE_KEY);
    if (!raw) return getDefaultPartnerConfig(key);
    const parsed = JSON.parse(raw) as Record<string, ProfilePartnerConfig>;
    return parsed[key] || getDefaultPartnerConfig(key);
  } catch {
    return getDefaultPartnerConfig(key);
  }
}

export function saveProfilePartnerConfig(
  profileUsername: string,
  config: ProfilePartnerConfig
): void {
  const key = profileUsername.toLowerCase() || 'default';
  if (typeof window === 'undefined') return;
  try {
    const raw = localStorage.getItem(PARTNER_STORAGE_KEY);
    const parsed: Record<string, ProfilePartnerConfig> = raw ? JSON.parse(raw) : {};
    parsed[key] = config;
    localStorage.setItem(PARTNER_STORAGE_KEY, JSON.stringify(parsed));
    window.dispatchEvent(new CustomEvent(PROFILE_PARTNER_UPDATED_EVENT, { detail: { key, config } }));
  } catch {
    // Ignore storage errors
  }
}

export function useProfilePartner(profileUsername: string) {
  const [partnerConfig, setPartnerConfig] = useState<ProfilePartnerConfig>(() =>
    getProfilePartnerConfig(profileUsername)
  );

  useEffect(() => {
    setPartnerConfig(getProfilePartnerConfig(profileUsername));
    const sync = () => setPartnerConfig(getProfilePartnerConfig(profileUsername));
    window.addEventListener(PROFILE_PARTNER_UPDATED_EVENT, sync);
    return () => window.removeEventListener(PROFILE_PARTNER_UPDATED_EVENT, sync);
  }, [profileUsername]);

  const updatePartnerConfig = (next: ProfilePartnerConfig) => {
    setPartnerConfig(next);
    saveProfilePartnerConfig(profileUsername, next);
  };

  return { partnerConfig, updatePartnerConfig };
}
