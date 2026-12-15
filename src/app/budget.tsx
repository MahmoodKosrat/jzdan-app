import { router } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';
import { Button, Card, Field, ProgressBar, Screen } from '@/components/ui';
import { radius, type } from '@/constants/brand';
import { MONTH, budgetInfo, money, parseAmount, totals } from '@/data/calc';
import { useStore } from '@/store/store';

export default function Budget() {
  const { colors, txs, budget, settings, fmt, setBudget } = useStore();
  const [limit, setLimit] = useState(() => String(budget).replace(/\B(?=(\d{3})+(?!\d))/g, ','));
  const [tried, setTried] = useState(false);
  const { spent } = totals(txs);
  const b = budgetInfo(spent, budget);
  const value = parseAmount(limit);

  function save() {
    setTried(true);
    if (value === null) return;
    setBudget(value);
    router.push('/budget-saved');
  }

  return (
    <Screen title="Monthly budget" subtitle="Set a spending limit for the month" back tab="Budget">
      <Card>
        <Text style={[type.overline, { color: colors.muted }]}>November budget</Text>
        <Text testID="budget-limit" numberOfLines={1} adjustsFontSizeToFit style={[type.amount, { color: colors.ink, marginTop: 12 }]}>{fmt(budget)}</Text>
        <Text testID="budget-used" style={[type.small, { color: colors.muted, marginTop: 8, marginBottom: 12 }]}>{fmt(spent)} of {fmt(budget)} used</Text>
        <ProgressBar percent={b.fill} color={b.over ? colors.error : undefined} />
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 12 }}>
          <Text testID="budget-percent" style={[type.label, { color: colors.ink }]}>{b.percent}% spent</Text>
          {!b.over && <Text style={[type.small, { color: colors.muted }]}>{100 - b.percent}% left</Text>}
        </View>
        <View style={{ height: 1, backgroundColor: colors.line, marginVertical: 12 }} />
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <Text style={[type.small, { color: b.over ? colors.error : colors.muted }]}>{b.over ? 'Over budget by' : 'Remaining'}</Text>
          <Text testID="budget-remaining" style={[type.label, { color: b.over ? colors.error : colors.ink }]}>{fmt(Math.abs(b.remaining))}</Text>
        </View>
      </Card>
      <Field label="Set monthly limit (IQD)" placeholder="500,000" inputMode="numeric" value={limit} onChangeText={setLimit} maxLength={15} onSubmitEditing={save}
        error={tried && value === null ? 'Enter a monthly limit greater than 0 IQD, for example 500,000.' : undefined} />
      {settings.currency === 'USD' && value !== null && (
        <Text style={[type.small, { color: colors.muted, marginTop: 6 }]}>≈ {money(value, 'USD')}</Text>
      )}
      <Text style={[type.label, { color: colors.ink, marginTop: 16, marginBottom: 10 }]}>Month</Text>
      <View style={{ height: 56, borderRadius: radius.medium, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.background, justifyContent: 'center', paddingHorizontal: 16 }}>
        <Text style={[type.body, { color: colors.ink }]}>{MONTH.label}</Text>
      </View>
      <Button label="Save monthly budget" style={{ marginTop: 16 }} onPress={save} />
    </Screen>
  );
}
