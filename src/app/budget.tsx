import { router } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';
import { Button, Card, Field, MonthNav, ProgressBar, Screen } from '@/components/ui';
import { type } from '@/constants/brand';
import { amountText, budgetInfo, inMonth, limitError, money, monthName, monthOf, parseAmount, todayISO, totals } from '@/data/calc';
import { useStore } from '@/store/store';

function LimitForm({ month }: { month: string }) {
  const { colors, budget, settings: { currency }, setBudget } = useStore();
  const prefill = amountText(budget, currency);
  const [text, setText] = useState(prefill);
  const [tried, setTried] = useState(false);
  // An untouched field keeps the stored value: re-parsing "$381.68" would turn 500,000 IQD into 500,001.
  const value = budget && text === prefill ? budget : parseAmount(text, currency);

  function save() {
    setTried(true);
    if (value === null) return;
    setBudget(value);
    router.push({ pathname: '/budget-saved', params: { month } });
  }

  return (
    <>
      <Field label={`Set monthly limit (${currency})`} placeholder={currency === 'USD' ? '400.00' : '500,000'} inputMode={currency === 'USD' ? 'decimal' : 'numeric'}
        value={text} onChangeText={setText} maxLength={15} onSubmitEditing={save}
        error={tried && value === null ? limitError(currency) : undefined} />
      {currency === 'USD' && value !== null && (
        <Text style={[type.small, { color: colors.muted, marginTop: 6 }]}>≈ {money(value)}</Text>
      )}
      <Text style={[type.small, { color: colors.muted, marginTop: 8 }]}>The same limit applies to every month.</Text>
      <Button label="Save monthly budget" style={{ marginTop: 16 }} onPress={save} />
    </>
  );
}

export default function Budget() {
  const { colors, txs, budget, settings, fmt } = useStore();
  const [month, setMonth] = useState(() => monthOf(todayISO()));
  const { spent } = totals(inMonth(txs, month));
  const b = budgetInfo(spent, budget);

  return (
    <Screen title="Monthly budget" subtitle="Set a spending limit for the month" back tab="Budget">
      <MonthNav month={month} onChange={setMonth} />
      <Card style={{ marginTop: 12 }}>
        <Text style={[type.overline, { color: colors.muted }]}>{monthName(month)} budget</Text>
        {budget ? (
          <>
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
          </>
        ) : (
          <>
            <Text style={[type.heading, { color: colors.ink, marginTop: 12 }]}>No monthly limit set</Text>
            <Text style={[type.small, { color: colors.muted, marginTop: 8 }]}>Spent this month: {fmt(spent)}. Enter a limit below to track your spending against it.</Text>
          </>
        )}
      </Card>
      <LimitForm key={`${settings.currency}:${budget}`} month={month} />
    </Screen>
  );
}
