import { useQuery, useQueryClient } from '@tanstack/react-query';

import { useStore } from '@/hooks/useStore';

import { live } from '@/lib/api/live';

// Name, email and avatar of the signed-in person. Sample values when auth isn't live (review mode).
export function useProfile() {
  const { session, isLive } = useStore();
  const on = isLive('auth') && !!session;
  const q = useQuery({ queryKey: ['profile', session?.userId], queryFn: live.profile.get, enabled: on });
  const qc = useQueryClient();
  if (!on) return { name: 'John Smith', email: 'you@yourstore.com', avatarUrl: null as string | null, live: false, refresh: () => {} };
  return {
    name: q.data?.name || session?.email?.split('@')[0] || '',
    email: session?.email ?? '',
    avatarUrl: q.data?.avatarUrl ?? null,
    live: true,
    refresh: () => qc.invalidateQueries({ queryKey: ['profile'] }),
  };
}
