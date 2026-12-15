import { router, useLocalSearchParams } from 'expo-router';
import { Button, Screen, SuccessBody } from '@/components/ui';
import { budgetInfo, inMonth, monthLabel, monthOf, todayISO, totals } from '@/data/calc';
import { useStore } from '@/store/store';

export default function BudgetSaved() {
  const { txs, budget, fmt } = useStore();
  const params = useLocalSearchParams<{ month?: string }>();
  const month = /^\d{4}-(0[1-9]|1[0-2])$/.test(params.month ?? '') ? params.month! : monthOf(todayISO());
  const { spent } = totals(inMonth(txs, month));
  const b = budgetInfo(spent, budget);
  return (
    <Screen back footer={<>
      <Button variant="secondary" label="View spending" onPress={() => router.replace({ pathname: '/stats', params: { month } })} />
      <Button label="Done" onPress={() => router.dismissTo('/dashboard')} />
    </>}>
      <SuccessBody title="Your budget is set" rows={[
        ['Month', monthLabel(month)],
        ['Monthly limit', budget ? fmt(budget) : 'Not set'],
        ['Spent so far', fmt(spent)],
        ...(budget ? [[b.over ? 'Over budget by' : 'Remaining', fmt(Math.abs(b.remaining))] as [string, string]] : []),
      ]} />
    </Screen>
  );
}
