import shatterPortraitNeon from '@/src/assets/images/shatter_portrait_neon_1794631441239.jpg';
import shatterCrystalAbstract from '@/src/assets/images/shatter_crystal_abstract_1794631441325.jpg';
import shatterCityRain from '@/src/assets/images/shatter_city_rain_1794631442188.jpg';
import shatterComicArt from '@/src/assets/images/shatter_comic_art_1794631442332.jpg';
import shatterTechCollectible from '@/src/assets/images/shatter_tech_collectible_1794631442040.jpg';
import shatterStudioMirror from '@/src/assets/images/shatter_studio_mirror_1794631442140.jpg';
import timelineNeonCity from '@/src/assets/images/timeline_neon_city_1794480594873.jpg';
import liveGamingStudio from '@/src/assets/images/live_gaming_studio_1794622805126.jpg';
import liveDjMusic from '@/src/assets/images/live_dj_music_1794622804295.jpg';
import liveJustChatting from '@/src/assets/images/live_just_chatting_1794622805668.jpg';
import liveCreativeArt from '@/src/assets/images/live_creative_art_1794622805949.jpg';
import liveIrlNightwalk from '@/src/assets/images/live_irl_nightwalk_1794622806589.jpg';
import liveEsportsArena from '@/src/assets/images/live_esports_arena_1794622805806.jpg';
import sideBgPattern from '@/src/assets/images/bg_pattern_yellow_1795363324846.jpg';
import profileCardBgPattern from '@/src/assets/images/profile_card_bg_teal_1795367267889.jpg';

export const SHATTER_IMAGES = {
  portrait: shatterPortraitNeon,
  crystal: shatterCrystalAbstract,
  city: shatterCityRain,
  comic: shatterComicArt,
  collectible: shatterTechCollectible,
  studio: shatterStudioMirror,
  timeline: timelineNeonCity,
  gaming: liveGamingStudio,
  music: liveDjMusic,
  chat: liveJustChatting,
  creative: liveCreativeArt,
  irl: liveIrlNightwalk,
  arena: liveEsportsArena,
  sidePattern: sideBgPattern,
  profileCardPattern: profileCardBgPattern,
};

export const SHATTER_GALLERY: string[] = [
  shatterPortraitNeon,
  shatterCrystalAbstract,
  shatterCityRain,
  shatterComicArt,
  shatterTechCollectible,
  shatterStudioMirror,
  timelineNeonCity,
  liveCreativeArt,
  liveIrlNightwalk,
  liveDjMusic,
  liveGamingStudio,
  liveJustChatting,
  liveEsportsArena,
];

export const SHATTER_AVATARS: string[] = [
  shatterPortraitNeon,
  liveJustChatting,
  liveCreativeArt,
  liveDjMusic,
  liveGamingStudio,
  shatterComicArt,
  shatterTechCollectible,
  liveIrlNightwalk,
];

function hashSeed(seed: string | number = 0): number {
  if (typeof seed === 'number' && Number.isFinite(seed)) {
    return Math.abs(Math.floor(seed));
  }
  const str = String(seed);
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash * 31 + str.charCodeAt(i)) >>> 0;
  }
  return hash;
}

export function getShatterImage(seed: string | number = 0): string {
  return SHATTER_GALLERY[hashSeed(seed) % SHATTER_GALLERY.length];
}

export function getShatterAvatar(seed: string | number = 0): string {
  return SHATTER_AVATARS[hashSeed(seed) % SHATTER_AVATARS.length];
}

export function resolveSafeMediaUrl(url?: string | null, seed: string | number = 0): string {
  if (!url || typeof url !== 'string' || url.trim() === '') {
    return getShatterImage(seed);
  }
  const lower = url.toLowerCase();
  if (lower.includes('picsum.photos') || lower.includes('via.placeholder.com')) {
    return getShatterImage(seed || url);
  }
  return url;
}

export function resolveSafeAvatarUrl(url?: string | null, seed: string | number = 0): string {
  if (!url || typeof url !== 'string' || url.trim() === '') {
    return getShatterAvatar(seed);
  }
  const lower = url.toLowerCase();
  if (lower.includes('picsum.photos') || lower.includes('via.placeholder.com')) {
    return getShatterAvatar(seed || url);
  }
  return url;
}
