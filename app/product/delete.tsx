import { router, useLocalSearchParams } from 'expo-router';

import { useStore } from '@/hooks/useStore';
import { Btn, Sheet, T, TextLink } from '@/components/ui';

// 36 · Delete product (confirm)
export default function DeleteProduct() {
  const { products, removeProduct } = useStore();
  const { id } = useLocalSearchParams<{ id: string }>();
  const p = products.find((x) => x.id === id);
  return (
    <Sheet
      title={`Delete ${p?.name ?? 'product'}?`}
      footer={
        <>
          <Btn
            label="Delete product"
            variant="danger"
            onPress={() => {
              removeProduct(id);
              router.back();
              router.back();
            }}
          />
          <TextLink label="Cancel" onPress={() => router.back()} />
        </>
      }>
      <T soft>Its photos are removed from your products. Things you already made stay in your library.</T>
    </Sheet>
  );
}
