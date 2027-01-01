import type { RecommendationItem } from "@/components/recommendation-grid";

export const DAILY_DISCOVER_LIMIT = 5;
export const SITE_DAILY_DISCOVER_LIMIT = 100;
export const MAX_REQUEST_LENGTH = 300;

export type DiscoverState = {
  request?: string;
  message?: string;
  error?: string;
  isFallback?: boolean;
  recommendations?: RecommendationItem[];
  remaining?: number;
};
