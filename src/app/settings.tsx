import { useEffect, useState } from 'react';
import { Animated, Pressable, Text, View } from 'react-native';
import { Button, Card, Screen, Segmented } from '@/components/ui';
import { type } from '@/constants/brand';
import { useStore } from '@/store/store';

function Toggle({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  const { colors } = useStore();
  const [x] = useState(() => new Animated.Value(on ? 1 : 0));
  useEffect(() => {
    Animated.timing(x, { toValue: on ? 1 : 0, duration: 200, useNativeDriver: false }).start();
  }, [on, x]);
  return (
    <Pressable accessibilityRole="switch" aria-checked={on} accessibilityLabel={label} onPress={() => onChange(!on)}
      style={{ width: 56, height: 44, justifyContent: 'center' }}>
      <View style={{ height: 32, borderRadius: 16, padding: 2, backgroundColor: on ? colors.primary : colors.muted }}>
        <Animated.View style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: '#FFFFFF', transform: [{ translateX: x.interpolate({ inputRange: [0, 1], outputRange: [0, 24] }) }] }} />
      </View>
    </Pressable>
  );
}

export default function SettingsScreen() {
  const { colors, settings, setSettings, txs, loadDemo } = useStore();
  const [demoLoaded, setDemoLoaded] = useState(false);
  const [draft, setDraft] = useState(settings);
  const [saved, setSaved] = useState(false);
  const edit = (patch: Partial<typeof draft>) => { setSaved(false); setDraft({ ...draft, ...patch }); };
  const head = [type.bodyMedium, { color: colors.ink }];
  const sub = [type.small, { color: colors.muted, marginBottom: 12 }];

  return (
    <Screen title="Settings" subtitle="Customize your Jzdan experience" back tab="Settings">
      <Text style={[type.overline, { color: colors.muted, marginBottom: 16 }]}>Preferences</Text>
      <Card style={{ padding: 16, gap: 20 }}>
        <View>
          <Text style={head}>Currency</Text>
          <Text style={sub}>Choose how amounts appear</Text>
          <Segmented value={draft.currency} onChange={(currency) => edit({ currency })}
            options={[{ value: 'IQD', label: 'IQD' }, { value: 'USD', label: 'USD' }]} />
        </View>
        <View>
          <Text style={head}>Appearance</Text>
          <Text style={sub}>Choose your display theme</Text>
          <Segmented value={draft.theme} onChange={(theme) => edit({ theme })}
            options={[{ value: 'light', label: 'Light' }, { value: 'dark', label: 'Dark' }]} />
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <View style={{ flex: 1 }}>
            <Text style={head}>Budget reminders</Text>
            <Text style={[type.small, { color: colors.muted }]}>Shown on Home, inside the app, from 80% of your monthly limit</Text>
          </View>
          <Toggle label="Budget reminders" on={draft.notifications} onChange={(notifications) => edit({ notifications })} />
        </View>
      </Card>
      <Text style={[type.small, { color: colors.muted, marginTop: 16 }]}>
        You enter and see amounts in the currency you choose. USD uses a fixed demo rate of 1 USD = 1,310 IQD, not a live rate.
      </Text>
      <Button style={{ marginTop: 20 }} variant={saved ? 'saved' : 'primary'} label={saved ? 'Saved' : 'Save preferences'}
        onPress={() => { setSettings(draft); setSaved(true); }} />
      {saved && <Text role="status" style={[type.small, { color: colors.success, textAlign: 'center', marginTop: 12 }]}>Your preferences have been saved on this device.</Text>}
      {txs.length === 0 && (
        <View style={{ marginTop: 28 }}>
          <Text style={[type.overline, { color: colors.muted, marginBottom: 12 }]}>Demonstration</Text>
          <Text style={sub}>Fill the app with sample transactions for this month and a 500,000 IQD budget. You can delete them in Transactions.</Text>
          <Button variant="secondary" label="Load demo data" onPress={() => { loadDemo(); setDemoLoaded(true); }} />
        </View>
      )}
      {demoLoaded && txs.length > 0 && <Text role="status" style={[type.small, { color: colors.success, textAlign: 'center', marginTop: 16 }]}>Demo data loaded. Open Home to see it.</Text>}
    </Screen>
  );
}
