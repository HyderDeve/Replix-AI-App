import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

import { live } from '@/lib/api/live';
import type { JobStatus } from '@/lib/api/types';

const settled = (j: JobStatus) => j.status === 'done' || j.status === 'failed' || !!j.review;

// Follows server jobs (live mode): asks the server to make each one, then reads them every few
// seconds (and on realtime changes) until all are done, failed or waiting at "Check your scenes".
// Coming back to the app asks the server to carry on: a job whose maker stopped is taken over.
// Batch photoshoots follow several jobs at once; the result is them all put together.
export function useLiveJobs(jobIds: string[] | undefined) {
  const key = jobIds?.join(',') ?? '';
  const [jobs, setJobs] = useState<Record<string, JobStatus>>({});

  useEffect(() => {
    const ids = key ? key.split(',') : [];
    if (!ids.length) return;
    let stopped = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const open = new Set(ids);
    const read = async (id: string) => {
      try {
        const j = await live.jobs.get(id);
        if (stopped) return;
        setJobs((x) => ({ ...x, [id]: j }));
        if (settled(j)) open.delete(id);
      } catch {
        // A missed read is retried on the next poll.
      }
    };
    const poll = async () => {
      await Promise.all([...open].map(read));
      if (!stopped && open.size) timer = setTimeout(poll, 2500);
    };
    // Photos and ads are made during this call (it can take a minute); videos are handed off.
    const run = (id: string) => live.jobs.run(id).catch(() => {}).then(() => read(id));
    ids.forEach(run);
    poll();
    const unwatch = ids.map((id) => live.jobs.watch(id, () => void read(id)));
    const sub = AppState.addEventListener('change', (s) => {
      if (s === 'active' && !stopped) [...open].forEach(run);
    });
    return () => {
      stopped = true;
      clearTimeout(timer);
      unwatch.forEach((u) => u());
      sub.remove();
    };
  }, [key]);

  const ids = key ? key.split(',') : [];
  const list = ids.map((id) => jobs[id]).filter((j): j is JobStatus => !!j);
  if (!ids.length || list.length < ids.length) return { job: list.length === 1 && ids.length === 1 ? list[0] : null };
  // All of them, as one: done once every job settled; failed only if nothing came out.
  const allSettled = list.every(settled);
  const outputs = list.flatMap((j) => j.outputs);
  const job: JobStatus = {
    id: ids[0],
    status: !allSettled ? 'running' : list.every((j) => j.status === 'failed') ? 'failed' : list.some((j) => j.review) ? 'running' : 'done',
    progress: list.reduce((n, j) => n + (settled(j) ? 1 : j.progress), 0) / list.length,
    refunded: list.some((j) => j.refunded),
    error: list.find((j) => j.error)?.error ?? null,
    outputs,
    ...(list[0].review ? { review: list[0].review } : {}),
  };
  return { job };
}

// One job (every studio except Batch).
export function useLiveJob(jobId: string | undefined) {
  return useLiveJobs(jobId ? [jobId] : undefined);
}
