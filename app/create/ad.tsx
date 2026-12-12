import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { adStyles } from '@/constants/data';
import { CreditsNotice } from '@/components/states';
import { useStore } from '@/hooks/useStore';
import { AppBar, Btn, Grid, Label, ProductRow, Screen, StepLabel, Tile } from '@/components/ui';

// 25 · Ad step 1 of 2: product and ad style (the web Ad Studio themes). Nothing picked by default.
// "Who is it for" moved to step 2, next to the words it changes.
export default function Ad() {
  const { hasProduct, templates } = useStore();
  const { template } = useLocalSearchParams<{ template?: string }>();
  const tpl = templates.find((t) => t.id === template);
  const [style, setStyle] = useState<string | null>(tpl ? tpl.id.replace(/^ad-/, '') : null);
  return (
    <Screen
      header={<AppBar title="Ad" />}
      footer={
        <Btn
          label={!hasProduct ? 'Add your product' : style ? 'Next: your message' : 'Pick an ad style'}
          disabled={hasProduct && !style}
          onPress={() => (hasProduct ? router.push(`/create/ad-words?style=${style}`) : router.push('/product-picker'))}
        />
      }>
      <StepLabel step={1} of={2} text="Product and ad style" />
      <ProductRow />
      <CreditsNotice />
      <Label>Ad style</Label>
      <Grid cols={2}>
        {adStyles.map((s) => (
          <Tile key={s.id} image={s.image} a11y={s.name} style={{ height: 'auto', aspectRatio: 1 }} selected={style === s.id} onPress={() => setStyle(s.id)} />
        ))}
      </Grid>
    </Screen>
  );
}
