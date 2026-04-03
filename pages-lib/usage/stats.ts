import type { UsageStatsResponse } from "@/pages/api/usage/stats";
import { withQueryParams } from "@/shared/utils";
import useSWR, { preload } from "swr";

export const defaultDays = 7;

const fetcher = async ([url, days]: [
  string,
  number | undefined,
]): Promise<UsageStatsResponse> => {
  const response = await fetch(withQueryParams(url, { days }));
  const body: UsageStatsResponse = await response.json();
  return body;
};

export function useStats(params: { days?: number } = {}) {
  return useSWR(["/api/usage/stats", params.days], fetcher);
}

export function preloadStats(params: { days?: number } = {}) {
  preload(["/api/usage/stats", params.days], fetcher);
}
