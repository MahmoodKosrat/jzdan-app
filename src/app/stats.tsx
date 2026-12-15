import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';
import { Button, Card, IconTile, MonthNav, ProgressBar, Screen } from '@/components/ui';
import { radius, type } from '@/constants/brand';
import { inMonth, monthLabel, monthOf, todayISO, totals } from '@/data/calc';
import { useStore } from '@/store/store';

export default function Stats() {
  const { colors, txs, fmt } = useStore();
  const params = useLocalSearchParams<{ month?: string }>();
  const [month, setMonth] = useState(() => (/^\d{4}-(0[1-9]|1[0-2])$/.test(params.month ?? '') ? params.month! : monthOf(todayISO())));
  const { spent, categories } = totals(inMonth(txs, month));
  return (
    <Screen title="Spending statistics" subtitle="See where your money goes" back tab="Stats">
      <MonthNav month={month} onChange={setMonth} />
      <Card style={{ marginTop: 12 }}>
        <Text style={[type.overline, { color: colors.muted }]}>Total spent · {monthLabel(month)}</Text>
        <Text testID="stats-total" numberOfLines={1} adjustsFontSizeToFit style={[type.amount, { color: colors.ink, marginTop: 8 }]}>{fmt(spent)}</Text>
      </Card>
      {categories.length ? (
        <>
          <Text style={[type.heading, { color: colors.ink, marginTop: 20, marginBottom: 16 }]}>Spending by category</Text>
          <View style={{ gap: 12 }}>
            {categories.map((c) => (
              <Card key={c.name} style={{ padding: 16, paddingTop: 12, borderRadius: radius.medium, gap: 10 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                  <IconTile category={c.name} size={32} />
                  <View style={{ flex: 1 }}>
                    <Text style={[type.bodyMedium, { color: colors.ink }]}>{c.name}</Text>
                    <Text style={[type.small, { color: colors.muted }]}>{c.share}% of spending</Text>
                  </View>
                  <Text style={[type.bodyMedium, { color: colors.ink }]}>{fmt(c.amount)}</Text>
                </View>
                <ProgressBar percent={c.share} />
              </Card>
            ))}
          </View>
          <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: radius.medium, marginTop: 16 }}>
            <View aria-hidden style={{ width: 6, height: 24, borderRadius: 3, backgroundColor: colors.warm }} />
            <Text style={[type.label, { color: colors.ink, flex: 1 }]}>{categories[0].name} is your biggest spending category.</Text>
          </Card>
        </>
      ) : (
        <View style={{ paddingTop: 48, gap: 16 }}>
          <Text style={[type.heading, { color: colors.ink, textAlign: 'center' }]}>No spending in {monthLabel(month)}</Text>
          <Text style={[type.body, { color: colors.muted, textAlign: 'center' }]}>Add an expense dated in this month, or choose another month above.</Text>
          <Button label="Add transaction" onPress={() => router.push('/add')} />
        </View>
      )}
    </Screen>
  );
}
