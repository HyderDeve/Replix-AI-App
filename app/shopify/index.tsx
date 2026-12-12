import { router } from 'expo-router';
import { Check, ShoppingBag } from 'lucide-react-native';
import { useState } from 'react';
import { TextInput, View } from 'react-native';

import { useStore } from '@/hooks/useStore';
import { brandColors, font } from '@/constants/theme';
import { AppBar, Btn, Card, Row, Screen, T } from '@/components/ui';

// 71 · Import from Shopify (connect) → 72
export default function ShopifyConnect() {
  const { c } = useStore();
  const [store, setStore] = useState('glowco.myshopify.com');
  return (
    <Screen header={<AppBar title="Import from Shopify" credits={false} />} footer={<Btn label="Connect store" disabled={!store.includes('.')} onPress={() => router.replace('/shopify/choose')} />}>
      <View style={{ width: 70, height: 70, borderRadius: 18, backgroundColor: brandColors.shopify, alignItems: 'center', justifyContent: 'center' }}>
        <ShoppingBag size={34} color={c.onMedia} />
      </View>
      <T v="h1">Bring in your products</T>
      <T soft>Connect your Shopify store once. We'll pull in your product photos, names and descriptions, so you don't have to add them one by one.</T>
      <T v="label">Your store address</T>
      <TextInput value={store} onChangeText={setStore} autoCapitalize="none" keyboardType="url" style={{ fontFamily: font.body, fontSize: 16, color: c.text, backgroundColor: c.card, borderRadius: 14, paddingHorizontal: 14, height: 52 }} />
      <Card style={{ gap: 10 }}>
        {['We only read your products', 'Nothing changes in your store', 'Disconnect any time in Account'].map((s) => (
          <Row key={s} gap={10}>
            <Check size={16} color={c.success} strokeWidth={3} />
            <T v="small">{s}</T>
          </Row>
        ))}
      </Card>
    </Screen>
  );
}
