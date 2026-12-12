import { QueryClient } from '@tanstack/react-query';

// One client for the whole app, so the store can refresh data after a change.
export const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 30_000, retry: 1 } },
});
