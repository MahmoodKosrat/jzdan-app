import { Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold, useFonts } from '@expo-google-fonts/inter';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { MAX_WIDTH } from '@/constants/brand';
import { StoreProvider, useStore } from '@/store/store';

function App() {
  const { colors, settings } = useStore();
  return (
    <View style={{ flex: 1, backgroundColor: colors.outside }}>
      <StatusBar style={settings.theme === 'dark' ? 'light' : 'dark'} />
      <View style={{ flex: 1, width: '100%', maxWidth: MAX_WIDTH, alignSelf: 'center', overflow: 'hidden', backgroundColor: colors.background }}>
        <Stack screenOptions={{ headerShown: false, animation: 'fade', contentStyle: { backgroundColor: colors.background } }}>
          <Stack.Screen name="index" options={{ title: 'Jzdan' }} />
          <Stack.Screen name="dashboard" options={{ title: 'Dashboard · Jzdan' }} />
          <Stack.Screen name="add" options={{ title: 'Add Transaction · Jzdan' }} />
          <Stack.Screen name="saved" options={{ title: 'Transaction saved · Jzdan' }} />
          <Stack.Screen name="history" options={{ title: 'Transaction history · Jzdan' }} />
          <Stack.Screen name="budget" options={{ title: 'Monthly budget · Jzdan' }} />
          <Stack.Screen name="budget-saved" options={{ title: 'Budget saved · Jzdan' }} />
          <Stack.Screen name="stats" options={{ title: 'Spending statistics · Jzdan' }} />
          <Stack.Screen name="settings" options={{ title: 'Settings · Jzdan' }} />
        </Stack>
      </View>
    </View>
  );
}

export default function RootLayout() {
  const [loaded, error] = useFonts({ Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold });
  if (!loaded && !error) return null;
  return (
    <SafeAreaProvider>
      <StoreProvider>
        <App />
      </StoreProvider>
    </SafeAreaProvider>
  );
}
