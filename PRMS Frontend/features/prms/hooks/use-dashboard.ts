import { useQuery } from '@tanstack/react-query';
import { dashboardApi } from '@/lib/prms-api';
import { queryKeys } from '@/lib/api';

export function useDashboardStats() {
  return useQuery({
    queryKey: queryKeys.dashboardStats,
    queryFn: () => dashboardApi.getStats(),
    staleTime: 1 * 60 * 1000,
    refetchInterval: 2 * 60 * 1000,
  });
}

/**
 * Fetches real monthly procurement trend data from the backend.
 * `months` controls how many months of history to request (default 6).
 * No mock or fallback values — returns actual PostgreSQL counts.
 */
export function useDashboardTrends(months = 6) {
  return useQuery({
    queryKey: queryKeys.dashboardTrends(months),
    queryFn: () => dashboardApi.getTrends(months),
    staleTime: 5 * 60 * 1000,
    retry: 1,
  });
}
