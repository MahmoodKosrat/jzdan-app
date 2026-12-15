import { router, type Href } from 'expo-router';
import {
  ArrowLeft, BarChart3, Briefcase, Bus, Check, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, CircleAlert, FileText, Gift, Home, List,
  ShoppingBag, SlidersHorizontal, Smartphone, Trash2, Utensils, Wallet, type LucideIcon,
} from 'lucide-react-native';
import { useEffect, useState, type ReactNode } from 'react';
import { Animated, KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, TextInput, View, type TextInputProps, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { fonts, radius, type } from '@/constants/brand';
import { monthLabel, shiftMonth, shortDate, type Tx } from '@/data/calc';
import { useStore } from '@/store/store';

const icons: Record<string, LucideIcon> = {
  Food: Utensils, Transport: Bus, Shopping: ShoppingBag, Bills: FileText, Electronics: Smartphone,
  'Part-time job': Briefcase, Allowance: Wallet, Gift,
};

export function goBack(fallback: Href = '/dashboard') {
  if (router.canGoBack()) router.back();
  else router.replace(fallback);
}

const tabs = [
  { label: 'Home', href: '/dashboard', Icon: Home },
  { label: 'Transactions', href: '/history', Icon: List },
  { label: 'Budget', href: '/budget', Icon: Wallet },
  { label: 'Stats', href: '/stats', Icon: BarChart3 },
  { label: 'Settings', href: '/settings', Icon: SlidersHorizontal },
] as const;
export type TabName = (typeof tabs)[number]['label'];

function BottomNav({ active }: { active: TabName }) {
  const { colors } = useStore();
  const { bottom } = useSafeAreaInsets();
  return (
    <View accessibilityRole="tablist" style={{ flexDirection: 'row', backgroundColor: colors.surface, paddingTop: 10, paddingBottom: Math.max(bottom, 14), boxShadow: '0 -2px 12px rgba(23,43,42,0.08)' }}>
      {tabs.map(({ label, href, Icon }) => {
        const on = label === active;
        const c = on ? colors.accent : colors.muted;
        return (
          <Pressable key={label} accessibilityRole="tab" aria-selected={on} accessibilityLabel={label}
            onPress={() => router.navigate(href)}
            style={({ pressed }) => ({ flex: 1, minHeight: 52, alignItems: 'center', justifyContent: 'center', gap: 4, opacity: pressed ? 0.6 : 1 })}>
            <Icon size={24} color={c} strokeWidth={on ? 2.25 : 2} />
            <Text numberOfLines={1} style={[type.tab, { color: c }]}>{label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function BackButton({ onPress = () => goBack() }: { onPress?: () => void }) {
  const { colors } = useStore();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel="Back" onPress={onPress}
      style={({ pressed }) => ({ width: 44, height: 44, borderRadius: 22, borderWidth: 1, borderColor: colors.line, backgroundColor: pressed ? colors.primarySoft : colors.surface, alignItems: 'center', justifyContent: 'center' })}>
      <ArrowLeft size={22} color={colors.ink} />
    </Pressable>
  );
}

type ScreenProps = {
  title?: string; subtitle?: string; back?: (() => void) | boolean;
  tab?: TabName; footer?: ReactNode; children: ReactNode; center?: boolean;
};

export function Screen({ title, subtitle, back, tab, footer, children, center }: ScreenProps) {
  const { colors } = useStore();
  const { top, bottom } = useSafeAreaInsets();
  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView keyboardShouldPersistTaps="handled" style={{ flex: 1 }}
        contentContainerStyle={{ flexGrow: 1, paddingHorizontal: 20, paddingTop: top + (back ? 20 : 28), paddingBottom: 28 }}>
        {(back || title) && (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 16, minHeight: 48 }}>
            {back && <BackButton onPress={typeof back === 'function' ? back : undefined} />}
            {title && (
              <View style={{ flex: 1 }}>
                <Text accessibilityRole="header" style={[type.title, { color: colors.ink }]}>{title}</Text>
                {subtitle && <Text style={[type.small, { color: colors.muted }]}>{subtitle}</Text>}
              </View>
            )}
          </View>
        )}
        {center ? <View style={{ flex: 1, justifyContent: 'center' }}>{children}</View> : children}
      </ScrollView>
      {footer && (
        <View style={{ gap: 12, paddingHorizontal: 20, paddingTop: 16, paddingBottom: Math.max(bottom, 20), backgroundColor: colors.surface, boxShadow: '0 -2px 12px rgba(23,43,42,0.08)' }}>
          {footer}
        </View>
      )}
      {tab && <BottomNav active={tab} />}
    </KeyboardAvoidingView>
  );
}

type ButtonProps = { label: string; onPress: () => void; variant?: 'primary' | 'secondary' | 'danger' | 'saved'; style?: ViewStyle };

export function Button({ label, onPress, variant = 'primary', style }: ButtonProps) {
  const { colors } = useStore();
  const look = {
    primary: { bg: colors.primary, down: colors.primaryDark, border: colors.primary, text: '#FFFFFF' },
    secondary: { bg: colors.surface, down: colors.primarySoft, border: colors.accent, text: colors.accent },
    danger: { bg: colors.error, down: colors.error, border: colors.error, text: colors.onError },
    saved: { bg: colors.successSoft, down: colors.successSoft, border: colors.success, text: colors.success },
  }[variant];
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress}
      style={({ pressed }) => [{ minHeight: 56, borderRadius: radius.medium, borderWidth: 1.5, flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16,
        backgroundColor: pressed ? look.down : look.bg, borderColor: look.border, transform: [{ scale: pressed ? 0.98 : 1 }] }, style]}>
      {variant === 'saved' && <Check size={20} color={look.text} />}
      <Text style={[type.button, { color: look.text }]}>{label}</Text>
    </Pressable>
  );
}

export function Card({ children, style }: { children: ReactNode; style?: ViewStyle }) {
  const { colors } = useStore();
  return <View style={[{ backgroundColor: colors.surface, borderColor: colors.line, borderWidth: 1, borderRadius: radius.card, padding: 20 }, style]}>{children}</View>;
}

export function ErrorText({ children }: { children: string }) {
  const { colors } = useStore();
  return (
    <View role="alert" aria-live="polite" style={{ flexDirection: 'row', gap: 6, alignItems: 'center', marginTop: 8 }}>
      <CircleAlert size={16} color={colors.error} />
      <Text style={[type.small, { color: colors.error, flex: 1 }]}>{children}</Text>
    </View>
  );
}

export function Field({ label, error, ...input }: { label: string; error?: string } & TextInputProps) {
  const { colors } = useStore();
  const [focused, setFocused] = useState(false);
  return (
    <View style={{ marginTop: 16 }}>
      <Text style={[type.label, { color: colors.ink, marginBottom: 10 }]}>{label}</Text>
      <TextInput accessibilityLabel={label} placeholderTextColor={colors.muted} {...input}
        onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
        style={[{ height: 56, borderRadius: radius.medium, paddingHorizontal: 16, fontFamily: fonts.regular, fontSize: 16, color: colors.ink, backgroundColor: colors.surface,
          borderWidth: error || focused ? 2 : 1, borderColor: error ? colors.error : focused ? colors.accent : colors.line },
          Platform.OS === 'web' && ({ outlineStyle: 'none' } as object)]} />
      {error ? <ErrorText>{error}</ErrorText> : null}
    </View>
  );
}

export function Chip({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
  const { colors } = useStore();
  return (
    <Pressable accessibilityRole="radio" aria-checked={selected} accessibilityLabel={label} onPress={onPress}
      style={({ pressed }) => ({ minHeight: 44, borderRadius: 22, borderWidth: 1, paddingHorizontal: 16, flexDirection: 'row', gap: 6, alignItems: 'center',
        borderColor: selected ? colors.accent : colors.line, backgroundColor: selected || pressed ? colors.primarySoft : colors.surface })}>
      {selected && <Check size={16} color={colors.accent} strokeWidth={3} />}
      <Text style={[type.bodyMedium, { color: selected ? colors.accent : colors.ink }]}>{label}</Text>
    </Pressable>
  );
}

export function Segmented<T extends string>({ options, value, onChange }: { options: { value: T; label: string }[]; value: T; onChange: (v: T) => void }) {
  const { colors } = useStore();
  return (
    <View accessibilityRole="radiogroup" style={{ flexDirection: 'row', padding: 4, borderRadius: radius.medium, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.surface }}>
      {options.map((o) => {
        const on = o.value === value;
        return (
          <Pressable key={o.value} accessibilityRole="radio" aria-checked={on} accessibilityLabel={o.label} onPress={() => onChange(o.value)}
            style={({ pressed }) => ({ flex: 1, minHeight: 44, borderRadius: radius.small, alignItems: 'center', justifyContent: 'center',
              backgroundColor: on ? colors.primary : pressed ? colors.primarySoft : 'transparent' })}>
            <Text style={[type.bodyMedium, { color: on ? '#FFFFFF' : colors.muted }]}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function MonthNav({ month, onChange }: { month: string; onChange: (month: string) => void }) {
  const { colors } = useStore();
  const step = (label: string, by: number, Icon: LucideIcon) => (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={() => onChange(shiftMonth(month, by))}
      style={({ pressed }) => ({ width: 44, height: 44, borderRadius: radius.small, alignItems: 'center', justifyContent: 'center', backgroundColor: pressed ? colors.primarySoft : 'transparent' })}>
      <Icon size={22} color={colors.accent} />
    </Pressable>
  );
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', padding: 4, borderRadius: radius.medium, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.surface }}>
      {step('Previous year', -12, ChevronsLeft)}
      {step('Previous month', -1, ChevronLeft)}
      <Text testID="month-label" aria-live="polite" style={[type.label, { flex: 1, textAlign: 'center', color: colors.ink }]}>{monthLabel(month)}</Text>
      {step('Next month', 1, ChevronRight)}
      {step('Next year', 12, ChevronsRight)}
    </View>
  );
}

export function ProgressBar({ percent, color }: { percent: number; color?: string }) {
  const { colors } = useStore();
  return (
    <View style={{ height: 12, borderRadius: 6, backgroundColor: colors.primarySoft, overflow: 'hidden' }}>
      <View style={{ height: 12, borderRadius: 6, width: `${percent}%`, backgroundColor: color ?? colors.accent }} />
    </View>
  );
}

export function IconTile({ category, size = 44 }: { category: string; size?: number }) {
  const { colors } = useStore();
  const Icon = icons[category] ?? List;
  return (
    <View aria-hidden style={{ width: size, height: size, borderRadius: size > 36 ? 12 : 10, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' }}>
      <Icon size={size > 36 ? 24 : 20} color={colors.accent} />
    </View>
  );
}

export function TransactionRow({ tx, onDelete }: { tx: Tx; onDelete?: () => void }) {
  const { colors, fmt } = useStore();
  const income = tx.type === 'income';
  const amount = <Text style={[type.bodyMedium, { color: income ? colors.success : colors.ink }]}>{fmt(income ? tx.amount : -tx.amount, income ? '+' : '')}</Text>;
  return (
    <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 13, paddingRight: onDelete ? 4 : 13, borderRadius: radius.medium }}>
      <IconTile category={tx.category} />
      <View style={{ flex: 1, gap: 2 }}>
        <Text numberOfLines={1} style={[type.bodyMedium, { color: colors.ink }]}>{tx.title}</Text>
        <Text numberOfLines={1} style={[type.small, { color: colors.muted }]}>{income ? 'Income' : tx.category} · {shortDate(tx.date)}</Text>
        {/* With a delete button there is no room for the amount beside the title. */}
        {onDelete && amount}
      </View>
      {!onDelete && amount}
      {onDelete && (
        <Pressable accessibilityRole="button" accessibilityLabel={`Delete ${tx.title}`} onPress={onDelete}
          style={({ pressed }) => ({ width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: pressed ? colors.primarySoft : 'transparent' })}>
          <Trash2 size={20} color={colors.error} />
        </Pressable>
      )}
    </Card>
  );
}

export function SuccessBody({ title, rows }: { title: string; rows: [string, string][] }) {
  const { colors } = useStore();
  // The Figma success indicator: the circle grows in and the tick appears.
  const [t] = useState(() => new Animated.Value(0));
  useEffect(() => {
    Animated.timing(t, { toValue: 1, duration: 450, delay: 100, useNativeDriver: false }).start();
  }, [t]);
  return (
    <View style={{ paddingTop: 60 }}>
      <Animated.View style={{ transform: [{ scale: t.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }) }], width: 56, height: 56, borderRadius: 28, backgroundColor: colors.successSoft, alignSelf: 'center', alignItems: 'center', justifyContent: 'center' }}>
        <Animated.View style={{ opacity: t }}>
          <Check size={32} color={colors.success} strokeWidth={2.5} />
        </Animated.View>
      </Animated.View>
      <Text accessibilityRole="header" aria-live="polite" style={[type.title, { color: colors.ink, textAlign: 'center', marginTop: 44, marginBottom: 20 }]}>{title}</Text>
      <Card style={{ gap: 16 }}>
        {rows.map(([k, v]) => (
          <View key={k} style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 12 }}>
            <Text style={[type.body, { color: colors.muted }]}>{k}</Text>
            <Text style={[type.bodyMedium, { color: colors.ink, flexShrink: 1, textAlign: 'right' }]}>{v}</Text>
          </View>
        ))}
      </Card>
    </View>
  );
}
