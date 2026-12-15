import { router } from 'expo-router';
import { CircleAlert } from 'lucide-react-native';
import { Pressable, Text, View } from 'react-native';
import { Button, Card, Screen, TransactionRow } from '@/components/ui';
import { radius, type } from '@/constants/brand';
import { budgetInfo, filterTxs, inMonth, monthLabel, monthName, monthOf, todayISO, totals } from '@/data/calc';
import { useStore } from '@/store/store';

export default function Dashboard() {
  const { colors, txs, budget, settings, fmt, storageError } = useStore();
  const month = monthOf(todayISO());
  const { balance } = totals(txs);
  const { income, spent } = totals(inMonth(txs, month));
  const b = budgetInfo(spent, budget);
  const recent = filterTxs(txs, '', 'all').slice(0, 2);
  const notice = storageError
    ? 'Your browser is blocking storage, so changes will be lost on refresh. Allow site data and reload.'
    : settings.notifications && budget > 0 && b.percent >= 80
      ? b.over
        ? `Budget reminder: you are ${fmt(-b.remaining)} over your ${monthName(month)} limit.`
        : `Budget reminder: you have used ${b.percent}% of your ${monthName(month)} budget. ${fmt(b.remaining)} left.`
      : null;
  return (
    <Screen title="Dashboard" subtitle={`Your money overview · ${monthLabel(month)}`} tab="Home">
      <View style={{ backgroundColor: colors.primary, borderRadius: radius.large, padding: 20 }}>
        <Text style={[type.overline, { color: '#FFFFFF' }]}>Total balance</Text>
        <Text testID="balance" numberOfLines={1} adjustsFontSizeToFit style={[type.amount, { color: '#FFFFFF', marginTop: 12 }]}>{fmt(balance)}</Text>
        <Text style={[type.small, { color: '#E6F4F1', marginTop: 8 }]}>Income minus expenses</Text>
        <View style={{ height: 1, backgroundColor: 'rgba(255,255,255,0.35)', marginTop: 16, marginBottom: 8 }} />
        <View style={{ flexDirection: 'row', gap: 12 }}>
          <View style={{ flex: 1, gap: 4 }}>
            <Text style={[type.small, { color: '#E6F4F1' }]}>Income this month</Text>
            <Text testID="income" style={[type.bodyMedium, { color: '#FFFFFF' }]}>{fmt(income)}</Text>
          </View>
          <View style={{ flex: 1, gap: 4 }}>
            <Text style={[type.small, { color: '#E6F4F1' }]}>Spent this month</Text>
            <Text testID="spent" style={[type.bodyMedium, { color: '#FFFFFF' }]}>{fmt(spent)}</Text>
          </View>
        </View>
      </View>
      {notice && (
        <Card style={{ flexDirection: 'row', gap: 10, alignItems: 'center', padding: 14, marginTop: 16, borderColor: b.over || storageError ? colors.error : colors.warm }}>
          <CircleAlert size={20} color={b.over || storageError ? colors.error : colors.ink} />
          <Text role="status" style={[type.small, { color: colors.ink, flex: 1 }]}>{notice}</Text>
        </Card>
      )}
      <Button label="Add transaction" style={{ marginTop: 16 }} onPress={() => router.push('/add')} />
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 16, marginBottom: 8 }}>
        <Text style={[type.heading, { color: colors.ink }]}>Recent activity</Text>
        <Pressable accessibilityRole="link" onPress={() => router.push('/history')}
          style={({ pressed }) => ({ minHeight: 44, justifyContent: 'center', paddingLeft: 12, opacity: pressed ? 0.6 : 1 })}>
          <Text style={[type.bodyMedium, { color: colors.accent }]}>View history</Text>
        </Pressable>
      </View>
      <View style={{ gap: 16 }}>
        {recent.map((t) => <TransactionRow key={t.id} tx={t} />)}
        {!recent.length && <Text style={[type.small, { color: colors.muted }]}>No transactions yet. Tap “Add transaction” to record your first one.</Text>}
      </View>
    </Screen>
  );
}
