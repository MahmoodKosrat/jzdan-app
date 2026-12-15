import { router } from 'expo-router';
import { X } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Modal, Pressable, Text, View } from 'react-native';
import { Button, Card, Chip, ErrorText, Field, MonthNav, Screen, Segmented } from '@/components/ui';
import { radius, type } from '@/constants/brand';
import { CATEGORIES, amountError as amountMessage, daysIn, firstWeekday, longDate, money, monthOf, parseAmount, todayISO, type Tx, type TxType } from '@/data/calc';
import { useStore } from '@/store/store';

export default function AddTransaction() {
  // A typed amount belongs to one currency, so changing currency starts a fresh form.
  return <AddForm key={useStore().settings.currency} />;
}

function AddForm() {
  const { colors, settings, addTx } = useStore();
  const { currency } = settings;
  const [kind, setKind] = useState<TxType>('expense');
  const [category, setCategory] = useState('');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(() => todayISO());
  const [month, setMonth] = useState(() => monthOf(date));
  const [note, setNote] = useState('');
  const [tried, setTried] = useState(false);
  const [picking, setPicking] = useState(false);
  const [saving, setSaving] = useState<Omit<Tx, 'id' | 'createdAt'> | null>(null);

  // Loading state. Leaving it (Back) clears the timer, so nothing is saved.
  useEffect(() => {
    if (!saving) return;
    const t = setTimeout(() => {
      const tx = addTx(saving);
      router.replace({ pathname: '/saved', params: { id: tx.id } });
    }, 1400);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [saving]);

  const value = parseAmount(amount, currency);
  const amountError = tried && value === null ? amountMessage(currency) : undefined;

  function save() {
    setTried(true);
    if (value === null || !category) return;
    setSaving({ type: kind, amount: value, category, date, note: note.trim(), title: note.trim() || category });
  }

  if (saving) {
    return (
      <Screen back={() => setSaving(null)} center>
        <View aria-live="polite" style={{ alignItems: 'center', gap: 28, paddingBottom: 100 }}>
          <ActivityIndicator size={48} color={colors.accent} />
          <Text style={[type.heading, { color: colors.ink }]}>Saving your transaction…</Text>
        </View>
      </Screen>
    );
  }

  return (
    <Screen title="Add Transaction" subtitle="Record income or spending" back tab="Home">
      <Segmented value={kind} onChange={(k) => { setKind(k); setCategory(''); }}
        options={[{ value: 'expense', label: 'Expense' }, { value: 'income', label: 'Income' }]} />
      <Text style={[type.label, { color: colors.ink, marginTop: 16, marginBottom: 12 }]}>Category</Text>
      <View accessibilityRole="radiogroup" style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {CATEGORIES[kind].map((c) => <Chip key={c} label={c} selected={c === category} onPress={() => setCategory(c)} />)}
      </View>
      {tried && !category && <ErrorText>Choose a category: tap one of the options above.</ErrorText>}
      <Field label={`Amount (${currency})`} placeholder={currency === 'USD' ? '0.00' : '0'} inputMode={currency === 'USD' ? 'decimal' : 'numeric'} value={amount} onChangeText={setAmount} maxLength={15} error={amountError} />
      {settings.currency === 'USD' && value !== null && (
        <Text style={[type.small, { color: colors.muted, marginTop: 6 }]}>≈ {money(value)}</Text>
      )}
      <View style={{ marginTop: 16 }}>
        <Text style={[type.label, { color: colors.ink, marginBottom: 10 }]}>Date</Text>
        <Pressable accessibilityRole="button" accessibilityLabel={`Date, ${longDate(date)}. Change date`} onPress={() => { setMonth(monthOf(date)); setPicking(true); }}
          style={({ pressed }) => ({ height: 56, borderRadius: radius.medium, borderWidth: 1, borderColor: colors.line, backgroundColor: pressed ? colors.primarySoft : colors.surface, justifyContent: 'center', paddingHorizontal: 16 })}>
          <Text style={[type.body, { color: colors.ink }]}>{longDate(date)}</Text>
        </Pressable>
      </View>
      <Field label="Note (optional)" placeholder="Add a note" value={note} onChangeText={setNote} maxLength={60} onSubmitEditing={save} />
      <Button label="Save transaction" style={{ marginTop: 16 }} onPress={save} />

      <Modal visible={picking} transparent animationType="fade" onRequestClose={() => setPicking(false)}>
        <View style={{ flex: 1, justifyContent: 'center', padding: 20, backgroundColor: 'rgba(0,0,0,0.45)' }}>
          <Card style={{ width: '100%', maxWidth: 360, alignSelf: 'center', padding: 12 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingLeft: 8 }}>
              <Text accessibilityRole="header" style={[type.heading, { color: colors.ink }]}>Choose a date</Text>
              <Pressable accessibilityRole="button" accessibilityLabel="Close date picker" onPress={() => setPicking(false)}
                style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}>
                <X size={22} color={colors.ink} />
              </Pressable>
            </View>
            <MonthNav month={month} onChange={setMonth} />
            <View style={{ flexDirection: 'row', marginTop: 4 }}>
              {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
                <Text key={i} style={[type.tab, { width: '14.28%', textAlign: 'center', color: colors.muted, paddingVertical: 6 }]}>{d}</Text>
              ))}
            </View>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
              {Array.from({ length: firstWeekday(month) }, (_, i) => <View key={`blank${i}`} style={{ width: '14.28%' }} />)}
              {Array.from({ length: daysIn(month) }, (_, i) => {
                const iso = `${month}-${String(i + 1).padStart(2, '0')}`;
                const on = iso === date;
                return (
                  <Pressable key={iso} accessibilityRole="button" accessibilityLabel={longDate(iso)} aria-selected={on}
                    onPress={() => { setDate(iso); setPicking(false); }}
                    style={({ pressed }) => ({ width: '14.28%', height: 46, borderRadius: radius.small, alignItems: 'center', justifyContent: 'center', backgroundColor: on ? colors.primary : pressed ? colors.primarySoft : 'transparent' })}>
                    <Text style={[type.body, { color: on ? '#FFFFFF' : colors.ink }]}>{i + 1}</Text>
                  </Pressable>
                );
              })}
            </View>
          </Card>
        </View>
      </Modal>
    </Screen>
  );
}
