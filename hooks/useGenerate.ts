import { router } from 'expo-router';

import { live } from '@/lib/api/live';
import { ServerError } from '@/lib/api/types';
import { checkPrompt } from '@/lib/compliance/moderation';
import { Job, useStore } from '@/hooks/useStore';
import { say } from '@/components/ui';

// Every "Make …" button goes through here: not enough credits → 57 sheet, otherwise spend and go to the making screen.
// Live mode (DEV menu: jobs = live): the server takes the credits and starts the job; the making screen follows it.
export function useGenerate() {
  const { credits, spend, setJob, askedNotifications, hasProduct, isLive, product, products } = useStore();
  const toMaking = (job: Job) => {
    const isVideo = job.tool === 'video' || job.tool === 'concept' || job.tool === 'ugc';
    if (isVideo && !askedNotifications) router.push('/making/notify');
    else router.push('/making');
  };
  return async (job: Job) => {
    // Stop prompts that break the content rules before any credits are spent. The server checks again.
    const bad = checkPrompt(job.prompt);
    if (bad) {
      say("We can't make that", `Your text looks like it asks for ${bad}, which isn't allowed. Change it and try again.`);
      return;
    }
    if (!hasProduct && job.tool !== 'batch') {
      router.push('/product-picker');
      return;
    }
    // Batch: one job per product. The server allows a few jobs a minute, so a big batch may
    // start only part of the way; what started is made, the rest can be tried again shortly.
    if (isLive('jobs') && job.request && job.products?.length) {
      const jobIds: string[] = [];
      let cost = 0;
      let stop: unknown = null;
      for (const p of products.filter((x) => job.products!.includes(x.id))) {
        try {
          const r = await live.jobs.start({ ...job.request, product: { id: p.id, name: p.name, imageUrl: p.uri ?? '' }, cost: job.credits });
          jobIds.push(r.jobId);
          cost += r.cost;
        } catch (e) {
          stop = e;
          break;
        }
      }
      if (!jobIds.length) {
        if (stop instanceof ServerError && stop.code === 'no_credits') router.push(`/no-credits?need=${job.credits}&tool=${encodeURIComponent(job.label)}`);
        else say("Couldn't start", stop instanceof Error ? stop.message : String(stop));
        return;
      }
      setJob({ ...job, credits: cost, jobId: jobIds[0], jobIds, outputs: undefined });
      if (stop) say(`Started ${jobIds.length} of ${job.products.length} products`, `${stop instanceof Error ? stop.message : String(stop)} The rest weren't charged.`);
      toMaking(job);
      return;
    }
    if (isLive('jobs') && job.request) {
      try {
        const { jobId, cost } = await live.jobs.start({
          ...job.request,
          product: { id: product.id, name: product.name, imageUrl: product.uri ?? '' },
          cost: job.credits,
        });
        setJob({ ...job, credits: cost, jobId, outputs: undefined });
        toMaking(job);
      } catch (e) {
        if (e instanceof ServerError && e.code === 'no_credits') router.push(`/no-credits?need=${job.credits}&tool=${encodeURIComponent(job.label)}`);
        else if (e instanceof ServerError && e.code === 'plan_required') router.push('/paywall');
        else say("Couldn't start", e instanceof Error ? e.message : String(e));
      }
      return;
    }
    if (credits < job.credits) {
      router.push(`/no-credits?need=${job.credits}&tool=${encodeURIComponent(job.label)}`);
      return;
    }
    spend(job.credits);
    setJob(job);
    toMaking(job);
  };
}
