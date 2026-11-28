/**
 * Mobile Haptic Vibration Feedback Utility
 * Uses the Web Vibration API (navigator.vibrate) to provide tactile feedback
 * for mobile users when liking, commenting, reacting, or interacting with posts.
 */

export type HapticPattern =
  | 'tap'
  | 'like'
  | 'unlike'
  | 'dislike'
  | 'comment'
  | 'success'
  | 'warning';

const HAPTICS_STORAGE_KEY = 'lucisin_haptics_enabled';

const PATTERNS: Record<HapticPattern, number | number[]> = {
  tap: 10,
  like: [14, 24, 18],
  unlike: 8,
  dislike: [18, 16],
  comment: [12, 22, 12],
  success: [16, 28, 24],
  warning: [22, 36, 22],
};

export function isHapticsSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof navigator !== 'undefined' &&
    typeof navigator.vibrate === 'function'
  );
}

export function isMobileOrTouchDevice(): boolean {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return false;
  }

  const hasCoarsePointer =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(pointer: coarse)').matches;

  const hasTouchPoints =
    'ontouchstart' in window || (navigator.maxTouchPoints ?? 0) > 0;

  const isMobileUA =
    /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
      navigator.userAgent || ''
    );

  return hasCoarsePointer || hasTouchPoints || isMobileUA;
}

export function isHapticsEnabled(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    const stored = window.localStorage.getItem(HAPTICS_STORAGE_KEY);
    if (stored === 'false') return false;
  } catch {
    // Ignore storage access errors
  }
  return true;
}

export function setHapticsEnabled(enabled: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(HAPTICS_STORAGE_KEY, enabled ? 'true' : 'false');
  } catch {
    // Ignore storage access errors
  }
}

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Triggers a short tactile vibration on supported mobile/touch devices.
 * Safely no-ops on unsupported browsers, desktop environments without vibration,
 * or when the user has disabled haptics or prefers reduced motion.
 */
export function triggerHaptic(pattern: HapticPattern = 'tap'): boolean {
  if (!isHapticsEnabled()) return false;
  if (prefersReducedMotion()) return false;
  if (!isHapticsSupported()) return false;
  if (!isMobileOrTouchDevice()) return false;

  try {
    return navigator.vibrate(PATTERNS[pattern]);
  } catch {
    return false;
  }
}

export const haptics = {
  tap: () => triggerHaptic('tap'),
  like: () => triggerHaptic('like'),
  unlike: () => triggerHaptic('unlike'),
  dislike: () => triggerHaptic('dislike'),
  comment: () => triggerHaptic('comment'),
  success: () => triggerHaptic('success'),
  warning: () => triggerHaptic('warning'),
  trigger: triggerHaptic,
  isSupported: isHapticsSupported,
  isEnabled: isHapticsEnabled,
  setEnabled: setHapticsEnabled,
};
