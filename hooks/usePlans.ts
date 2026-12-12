import { useQuery } from '@tanstack/react-query';

import { plansApi } from '@/lib/api';

/** Public price lists from the backend: GET /plans and GET /plans/credit-packs. Cached for a while. */
export function usePlans() {
  return useQuery({ queryKey: ['plans'], queryFn: plansApi.listPlans, staleTime: 5 * 60_000 });
}

export function useCreditPacks() {
  return useQuery({ queryKey: ['credit-packs'], queryFn: plansApi.listCreditPacks, staleTime: 5 * 60_000 });
}
