import { useQuery } from '@tanstack/react-query';
import { useEffect } from 'react';
import { AppState } from 'react-native';

import { LibItem, Template, templates as seedTemplates } from '@/constants/data';
import { useSession } from '@/hooks/useSession';
import { useStore } from '@/hooks/useStore';
import { live } from '@/lib/api/live';
import { queryClient } from '@/lib/api/query';
import type { LibraryEntry } from '@/lib/api/types';

const dayLabel = (iso: string) => {
  const d = new Date(iso);
  return d.toDateString() === new Date().toDateString() ? 'Today' : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
};

const toLibItem = (e: LibraryEntry): LibItem => ({
  id: e.id,
  kind: e.kind,
  title: e.title,
  image: e.image ? { uri: e.image } : undefined,
  date: dayLabel(e.createdAt),
  product: e.title.replace(/ · [^·]*$/, ''),
  files: [e.kind === 'video' ? e.video : e.image].filter((u): u is string => !!u),
});

// Loads live data into the store for every part switched to "live", so screens don't change:
// they keep reading the store, which holds sample data on "mock" and FastAPI data on "live".
// Renders nothing; mounted once in app/_layout.tsx.
export function ApiSync() {
  const { status, user } = useSession();
  const s = useStore();
  const { isLive, signedIn, session, setSession, setSignedIn, setCredits, setPlan, setPlanInfo, setPaysOnWeb, setTemplates, setBrands, setBrandKit, setBrandLoading, replaceLibrary, askedNotifications } = s;
  const authLive = isLive('auth');
  const uid = authLive ? (session?.userId ?? null) : null;
  const creditsLive = isLive('credits');

  // Auth: keep the store in step with the session (sign in, sign out, expired refresh token).
  useEffect(() => {
    if (!authLive) {
      setSession(null);
      return;
    }
    if (status === 'signedIn' && user) {
      setSession({ userId: user.id, email: user.email });
      setSignedIn(true);
    } else if (status === 'signedOut') {
      setSession(null);
      setSignedIn(false);
      queryClient.clear();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authLive, status, user]);

  // Credits and plan: the server changes them (purchases, renewals), never the app.
  const credits = useQuery({ queryKey: ['credits', uid], queryFn: live.credits.get, enabled: creditsLive && !!uid });
  useEffect(() => {
    if (!credits.data) return;
    setCredits(credits.data.credits);
    setPlan(credits.data.plan);
    setPaysOnWeb(!!credits.data.paysOnWeb);
    setPlanInfo({ planSlug: credits.data.planSlug, planName: credits.data.planName, periodEnd: credits.data.periodEnd, creditsLimit: credits.data.creditsLimit });
  }, [credits.data, setCredits, setPlan, setPaysOnWeb, setPlanInfo]);
  useEffect(() => {
    if (!creditsLive || !uid) return;
    return live.credits.watch(() => queryClient.invalidateQueries({ queryKey: ['credits'] }));
  }, [creditsLive, uid]);

  // Templates: which ones are on, their order and which are Pro come from the server once it has them.
  const tpl = useQuery({ queryKey: ['templates'], queryFn: live.templates.list, enabled: isLive('templates') && signedIn, retry: false });
  useEffect(() => {
    if (!tpl.data) return;
    const byId = new Map(seedTemplates.map((t) => [t.id, t]));
    const list: Template[] = [];
    for (const r of tpl.data) {
      const local = byId.get(r.studio === 'ad' ? 'ad-' + r.slug : r.slug);
      if (local) list.push({ ...local, name: r.name, pro: r.pro });
    }
    setTemplates(list.length ? list : seedTemplates);
  }, [tpl.data, setTemplates]);

  // Brand kits (the active one shows on the Brand kit tab).
  const brand = useQuery({ queryKey: ['brand', uid], queryFn: live.brand.list, enabled: isLive('brand') && !!uid });
  useEffect(() => {
    setBrandLoading(isLive('brand') && !!uid && brand.isLoading);
  }, [brand.isLoading, uid, isLive, setBrandLoading]);
  useEffect(() => {
    if (!brand.data) return;
    setBrands(brand.data);
    setBrandKit(brand.data.length > 0);
  }, [brand.data, setBrands, setBrandKit]);

  // Library: what the server has made. Picture links are signed and expire, so read again on return.
  const libraryLive = isLive('jobs');
  const library = useQuery({ queryKey: ['library', uid], queryFn: live.library.list, enabled: libraryLive && !!uid });
  useEffect(() => {
    if (library.data) replaceLibrary(library.data.map(toLibItem));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [library.data]);
  useEffect(() => {
    if (libraryLive && !uid) replaceLibrary([]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [libraryLive, uid]);
  useEffect(() => {
    if (!uid) return;
    const sub = AppState.addEventListener('change', (state) => state === 'active' && void queryClient.invalidateQueries({ queryKey: ['library'] }));
    return () => sub.remove();
  }, [uid]);

  // Push notifications: tell the server this phone's token (again after the permission question).
  const pushLive = isLive('notifications');
  useEffect(() => {
    if (pushLive && uid) live.notifications.register().catch(() => {});
  }, [pushLive, uid, askedNotifications]);

  return null;
}
