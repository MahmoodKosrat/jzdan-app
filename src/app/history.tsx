import { router } from 'expo-router';
import { Search } from 'lucide-react-native';
import { useState } from 'react';
import { Modal, Platform, Text, TextInput, View } from 'react-native';
import { Button, Card, Chip, Screen, TransactionRow } from '@/components/ui';
import { fonts, radius, type } from '@/constants/brand';
import { MONTH, filterTxs, type Tx, type TxType } from '@/data/calc';
import { useStore } from '@/store/store';

const filters = [['all', 'All', 'Recent transactions'], ['expense', 'Expenses', 'Expenses'], ['income', 'Income', 'Income']] as const;

export default function History() {
  const { colors, txs, fmt, deleteTx } = useStore();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'all' | TxType>('all');
  const [doomed, setDoomed] = useState<Tx | null>(null);
  const [message, setMessage] = useState('');
  const list = filterTxs(txs, query, filter);
  const add = () => router.push('/add');

  return (
    <Screen title="Transaction history" subtitle="Review where your money went" back tab="Transactions">
      <View style={{ height: 52, flexDirection: 'row', alignItems: 'center', gap: 12, paddingLeft: 18, borderRadius: radius.medium, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.surface }}>
        <Search size={20} color={colors.muted} />
        <TextInput accessibilityLabel="Search transactions" placeholder="Search transactions" placeholderTextColor={colors.muted}
          value={query} onChangeText={setQuery} inputMode="search"
          style={[{ flex: 1, height: 50, paddingRight: 16, fontFamily: fonts.regular, fontSize: 16, color: colors.ink }, Platform.OS === 'web' && ({ outlineStyle: 'none' } as object)]} />
      </View>
      {message ? <Text role="status" style={[type.label, { color: colors.success, marginTop: 12 }]}>{message}</Text> : null}
      {list.length ? (
        <>
          <View accessibilityRole="radiogroup" style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 16 }}>
            {filters.map(([v, label]) => <Chip key={v} label={label} selected={v === filter} onPress={() => setFilter(v)} />)}
          </View>
          <Text style={[type.small, { color: colors.muted, marginTop: 16, marginBottom: 12 }]}>
            {filters.find((f) => f[0] === filter)![2]} · {MONTH.label}
          </Text>
          <View style={{ gap: 12 }}>
            {list.map((t) => <TransactionRow key={t.id} tx={t} onDelete={() => { setMessage(''); setDoomed(t); }} />)}
          </View>
          <Button variant="secondary" label="Add transaction" style={{ marginTop: 16 }} onPress={add} />
        </>
      ) : (
        <View style={{ paddingTop: 52 }}>
          <View style={{ alignItems: 'center' }}>
            <Search size={88} color={colors.muted} strokeWidth={1} aria-hidden />
            <Text accessibilityRole="header" style={[type.heading, { color: colors.ink, marginTop: 12 }]}>No transactions found</Text>
            <Text style={[type.body, { color: colors.muted, textAlign: 'center', marginTop: 12, maxWidth: 290, lineHeight: 24 }]}>
              {txs.length ? 'Try a different search, or clear your filters.' : 'You have no transactions yet. Add one to see it here.'}
            </Text>
          </View>
          <View style={{ gap: 16, marginTop: 52 }}>
            {txs.length > 0 && <Button label="Clear filters" onPress={() => { setQuery(''); setFilter('all'); }} />}
            <Button variant={txs.length ? 'secondary' : 'primary'} label="Add transaction" onPress={add} />
          </View>
        </View>
      )}

      <Modal visible={!!doomed} transparent animationType="fade" onRequestClose={() => setDoomed(null)}>
        <View style={{ flex: 1, justifyContent: 'center', padding: 20, backgroundColor: 'rgba(0,0,0,0.45)' }}>
          {doomed && (
            <Card style={{ width: '100%', maxWidth: 360, alignSelf: 'center', gap: 12 }}>
              <Text accessibilityRole="header" style={[type.heading, { color: colors.ink }]}>Delete this transaction?</Text>
              <Text style={[type.body, { color: colors.muted }]}>
                {doomed.title} ({fmt(doomed.type === 'income' ? doomed.amount : -doomed.amount, doomed.type === 'income' ? '+' : '')}) will be removed and your totals will update. This cannot be undone.
              </Text>
              <Button variant="danger" label="Delete" onPress={() => { deleteTx(doomed.id); setMessage(`“${doomed.title}” was deleted.`); setDoomed(null); }} />
              <Button variant="secondary" label="Keep it" onPress={() => setDoomed(null)} />
            </Card>
          )}
        </View>
      </Modal>
    </Screen>
  );
}
