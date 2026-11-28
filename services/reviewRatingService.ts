import { useEffect, useState } from 'react';

export type ReviewCategory = 'collection' | 'randomCam' | 'commission';

export interface CategoryReviewStats {
  collection: { sum: number; count: number };
  randomCam: { sum: number; count: number };
  commission: { sum: number; count: number };
  lastRatedCategory?: ReviewCategory;
  lastRatedScore?: number;
}

const STORAGE_KEY = 'lucisin_category_reviews_v1';
export const REVIEWS_UPDATED_EVENT = 'lucisin:reviews_updated';

const DEFAULT_STATS: CategoryReviewStats = {
  collection: { sum: 48, count: 10 }, // 4.8
  randomCam: { sum: 49, count: 10 }, // 4.9
  commission: { sum: 47, count: 10 }, // 4.7
};

export function getCategoryReviewStats(): CategoryReviewStats {
  if (typeof window === 'undefined') return DEFAULT_STATS;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATS;
    const parsed = JSON.parse(raw) as Partial<CategoryReviewStats>;
    return {
      collection: parsed.collection?.count ? parsed.collection : DEFAULT_STATS.collection,
      randomCam: parsed.randomCam?.count ? parsed.randomCam : DEFAULT_STATS.randomCam,
      commission: parsed.commission?.count ? parsed.commission : DEFAULT_STATS.commission,
      lastRatedCategory: parsed.lastRatedCategory,
      lastRatedScore: parsed.lastRatedScore,
    };
  } catch {
    return DEFAULT_STATS;
  }
}

export function formatCategoryRating(bucket: { sum: number; count: number }): string {
  if (!bucket || bucket.count <= 0) return '0.0';
  return (bucket.sum / bucket.count).toFixed(1);
}

export function getOverallReviewScore(stats: CategoryReviewStats): string {
  const totalSum = stats.collection.sum + stats.randomCam.sum + stats.commission.sum;
  const totalCount = stats.collection.count + stats.randomCam.count + stats.commission.count;
  if (totalCount <= 0) return '4.8';
  return (totalSum / totalCount).toFixed(1);
}

export function submitCategoryReview(category: ReviewCategory, stars: number): CategoryReviewStats {
  const clamped = Math.max(1, Math.min(5, Math.round(stars)));
  const current = getCategoryReviewStats();
  const next: CategoryReviewStats = {
    ...current,
    [category]: {
      sum: current[category].sum + clamped,
      count: current[category].count + 1,
    },
    lastRatedCategory: category,
    lastRatedScore: clamped,
  };
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      window.dispatchEvent(new CustomEvent(REVIEWS_UPDATED_EVENT, { detail: next }));
    } catch {
      // ignore storage errors
    }
  }
  return next;
}

export function useCategoryReviewStats() {
  const [stats, setStats] = useState<CategoryReviewStats>(() => getCategoryReviewStats());

  useEffect(() => {
    const sync = (e: Event) => {
      const custom = e as CustomEvent<CategoryReviewStats>;
      if (custom?.detail) setStats(custom.detail);
      else setStats(getCategoryReviewStats());
    };
    window.addEventListener(REVIEWS_UPDATED_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(REVIEWS_UPDATED_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  return {
    stats,
    collectionRating: formatCategoryRating(stats.collection),
    randomCamRating: formatCategoryRating(stats.randomCam),
    commissionRating: formatCategoryRating(stats.commission),
    overallRating: getOverallReviewScore(stats),
    submitReview: (category: ReviewCategory, stars: number) =>
      setStats(submitCategoryReview(category, stars)),
  };
}
