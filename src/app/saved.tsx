import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { Button, Screen, SuccessBody } from '@/components/ui';
import { longDate } from '@/data/calc';
import { useStore } from '@/store/store';

export default function TransactionSaved() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { txs, fmt } = useStore();
  const tx = txs.find((t) => t.id === id);
  if (!tx) return <Redirect href="/history" />;
  const income = tx.type === 'income';
  const home = () => router.dismissTo('/dashboard');
  return (
    <Screen back={home} footer={<>
      <Button variant="secondary" label="View history" onPress={() => router.replace('/history')} />
      <Button label="Done" onPress={home} />
    </>}>
      <SuccessBody title="Transaction saved" rows={[
        ['Amount', fmt(income ? tx.amount : -tx.amount, income ? '+' : '')],
        ['Category', tx.category],
        ['Date', longDate(tx.date)],
      ]} />
    </Screen>
  );
}
