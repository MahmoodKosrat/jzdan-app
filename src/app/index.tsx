import { router } from 'expo-router';
import { Wallet } from 'lucide-react-native';
import { Text, View } from 'react-native';
import { Button, Screen } from '@/components/ui';
import { type } from '@/constants/brand';
import { useStore } from '@/store/store';

export default function Welcome() {
  const { colors } = useStore();
  return (
    <Screen center footer={<Button label="Get started" onPress={() => router.push('/dashboard')} />}>
      <View style={{ alignItems: 'center', paddingBottom: 60 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <View aria-hidden style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' }}>
            <Wallet size={24} color="#FFFFFF" />
          </View>
          <Text accessibilityRole="header" style={[type.title, { color: colors.ink }]}>Jzdan</Text>
        </View>
        <Text style={[type.heading, { color: colors.ink, textAlign: 'center', marginTop: 28, maxWidth: 320 }]}>
          Know where your money goes. Stay in control of your budget.
        </Text>
      </View>
    </Screen>
  );
}
