import { router } from 'expo-router';
import { Button, Screen, SuccessBody } from '@/components/ui';
import { MONTH, budgetInfo, totals } from '@/data/calc';
import { useStore } from '@/store/store';

export default function BudgetSaved() {
  const { txs, budget, fmt } = useStore();
  const { spent } = totals(txs);
  const b = budgetInfo(spent, budget);
  return (
    <Screen back footer={<>
      <Button variant="secondary" label="View spending" onPress={() => router.replace('/stats')} />
      <Button label="Done" onPress={() => router.dismissTo('/dashboard')} />
    </>}>
      <SuccessBody title="Your budget is set" rows={[
        ['Month', MONTH.label],
        ['Monthly limit', fmt(budget)],
        ['Spent so far', fmt(spent)],
        [b.over ? 'Over budget by' : 'Remaining', fmt(Math.abs(b.remaining))],
      ]} />
    </Screen>
  );
}
