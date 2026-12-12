import { router } from 'expo-router';
import { UserPlus, UserX } from 'lucide-react-native';
import { useState } from 'react';

import { people } from '@/constants/data';
import { useStore } from '@/hooks/useStore';
import { Btn, Grid, Press, Sheet, T, Tile } from '@/components/ui';

// 40 · Add a person (sheet). Used by Concept ad and UGC.
export default function PersonPicker() {
  const { c, person, setPerson } = useStore();
  const [pick, setPick] = useState<string | null>(person);
  const name = people.find((p) => p.id === pick)?.name.split(',')[0];
  return (
    <Sheet
      title="Add a person"
      footer={
        <Btn
          label={pick ? `Use ${name}` : 'Product only'}
          onPress={() => {
            setPerson(pick);
            router.back();
          }}
        />
      }>
      <T soft>Your characters</T>
      <Grid cols={3} gap={10}>
        <Press onPress={() => setPick(null)} style={{ flex: 1, height: 140, borderRadius: 12, backgroundColor: c.card, alignItems: 'center', justifyContent: 'center', gap: 6, borderWidth: pick === null ? 3 : 0, borderColor: c.primaryDark }}>
          <UserX size={24} color={c.textSoft} />
          <T v="small" center>
            No person,{'\n'}product only
          </T>
        </Press>
        {people.map((p) => (
          <Tile key={p.id} image={p.image} label={p.name} h={140} selected={pick === p.id} onPress={() => setPick(p.id)} />
        ))}
        <Press
          onPress={() => {
            router.back();
            router.push('/library/character');
          }}
          style={{ flex: 1, height: 140, borderRadius: 12, borderWidth: 1.5, borderStyle: 'dashed', borderColor: c.line, alignItems: 'center', justifyContent: 'center', gap: 6 }}>
          <UserPlus size={24} color={c.text} />
          <T v="small" center>
            Create a{'\n'}character
          </T>
        </Press>
      </Grid>
    </Sheet>
  );
}
