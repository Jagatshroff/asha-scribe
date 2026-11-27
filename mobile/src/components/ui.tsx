import type { ReactNode } from 'react';
import { useEffect, useRef } from 'react';
import { Animated, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, useWindowDimensions, View, type TextInputProps, type ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { color, TOUCH, type } from '../theme';
import { Ambient, Glass } from './Glass';

export function Screen({ children, scroll = true }: { children: ReactNode; scroll?: boolean }) {
  return (
    <SafeAreaView style={s.safe} edges={['top', 'left', 'right']}>
      <Ambient />
      {scroll ? (
        <ScrollView contentContainerStyle={s.screen} keyboardShouldPersistTaps="handled" contentInsetAdjustmentBehavior="automatic">
          <View style={s.column}>{children}</View>
        </ScrollView>
      ) : (
        <View style={s.screen}>
          <View style={s.column}>{children}</View>
        </View>
      )}
    </SafeAreaView>
  );
}

type Variant = 'primary' | 'secondary' | 'danger';

// Responds on press-down (scale + colour), not on release.
export function Button({
  label,
  onPress,
  variant = 'primary',
  disabled,
  big,
  icon,
  accessibilityLabel,
}: {
  label: string;
  onPress: () => void;
  variant?: Variant;
  disabled?: boolean;
  big?: boolean;
  icon?: ReactNode;
  accessibilityLabel?: string;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      android_ripple={{ color: variant === 'primary' ? 'rgba(255,255,255,0.25)' : color.brandSoft }}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled: !!disabled }}
      style={({ pressed }) => [
        s.btn,
        s[variant],
        big && s.big,
        pressed && !disabled && { transform: [{ scale: 0.97 }], opacity: 0.92 },
        disabled && s.disabled,
      ]}
    >
      {icon}
      <Text style={[s.btnText, variant === 'primary' ? s.onPrimary : variant === 'danger' ? s.onDanger : s.onSecondary, big && { fontSize: 19 }]}>
        {label}
      </Text>
    </Pressable>
  );
}

export function Card({ children, style, raised }: { children: ReactNode; style?: ViewStyle; raised?: boolean }) {
  return <View style={[s.card, raised && s.raised, style]}>{children}</View>;
}

export function Field({ label, hint, error, ...input }: TextInputProps & { label: string; hint?: string; error?: string }) {
  return (
    <View style={{ gap: 4 }}>
      <Text style={type.label}>{label}</Text>
      {hint ? <Text style={type.muted}>{hint}</Text> : null}
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor="#7a8b83"
        style={[s.input, input.multiline && s.multiline, error && { borderColor: color.danger }]}
        {...input}
      />
      {error ? (
        <Text style={s.error} accessibilityLiveRegion="polite">
          {error}
        </Text>
      ) : null}
    </View>
  );
}

const PILL = {
  overdue: { bg: color.dangerSoft, fg: color.danger },
  pending: { bg: color.warnSoft, fg: color.warn },
  done: { bg: color.brandSoft, fg: color.brandStrong },
  neutral: { bg: color.canvas, fg: color.muted },
} as const;

export function Pill({ text, tone }: { text: string; tone: keyof typeof PILL }) {
  return (
    <View style={[s.pill, { backgroundColor: PILL[tone].bg }]}>
      <Text style={[s.pillText, { color: PILL[tone].fg }]}>{text}</Text>
    </View>
  );
}

export function Notice({ text, tone = 'warn' }: { text: string; tone?: 'warn' | 'danger' | 'ok' }) {
  const c = tone === 'danger' ? PILL.overdue : tone === 'ok' ? PILL.done : PILL.pending;
  return (
    <View style={[s.notice, { backgroundColor: c.bg }]} accessibilityLiveRegion="polite">
      <Text style={{ color: c.fg, fontSize: 16, fontWeight: '600' }}>{text}</Text>
    </View>
  );
}

// Choice chips for a small fixed set (language, visit type, dates).
export function Chips<T extends string>({
  options,
  value,
  onChange,
  label,
  segmented,
}: {
  options: Array<{ value: T; label: string }>;
  value: T | '';
  onChange: (v: T) => void;
  label: string;
  segmented?: boolean;
}) {
  // Large text sizes do not fit one row, so the control falls back to
  // wrapping chips instead of truncating labels.
  const { fontScale } = useWindowDimensions();
  if (segmented && fontScale <= 1.3) {
    // A short, fixed set (2–4 options) shown as a glass segmented control.
    return (
      <View style={{ gap: 6 }}>
        <Text style={type.label}>{label}</Text>
        <Glass radius={16} style={s.segment}>
          <View style={{ flexDirection: 'row' }} accessibilityRole="radiogroup" accessibilityLabel={label}>
            {options.map((o) => {
              const on = o.value === value;
              return (
                <Pressable
                  key={o.value}
                  onPress={() => onChange(o.value)}
                  android_ripple={{ color: color.brandSoft, borderless: false }}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: on }}
                  style={({ pressed }) => [s.seg, on && s.segOn, pressed && { transform: [{ scale: 0.96 }] }]}
                >
                  <Text style={[s.segText, on && { color: '#fff' }]} numberOfLines={1}>
                    {o.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </Glass>
      </View>
    );
  }
  return (
    <View style={{ gap: 6 }}>
      <Text style={type.label}>{label}</Text>
      <View style={s.chips} accessibilityRole="radiogroup" accessibilityLabel={label}>
        {options.map((o) => {
          const on = o.value === value;
          return (
            <Pressable
              key={o.value}
              onPress={() => onChange(o.value)}
              android_ripple={{ color: color.brandSoft }}
              accessibilityRole="radio"
              accessibilityState={{ selected: on }}
              style={({ pressed }) => [s.chip, on && s.chipOn, pressed && { transform: [{ scale: 0.97 }] }]}
            >
              <Text style={[s.chipText, on && { color: '#fff' }]}>{o.label}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: color.canvas },
  // Web: room to scroll clear of the floating tab bar. iOS and Android get
  // their bottom inset from the system tab bar.
  screen: { padding: 16, paddingBottom: Platform.OS === 'web' ? 120 : 32 },
  // Readable line length on tablets, unfolded foldables and landscape.
  column: { width: '100%', maxWidth: 640, alignSelf: 'center', gap: 16 },
  btn: { minHeight: TOUCH, borderRadius: 12, paddingHorizontal: 18, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, borderWidth: 2, borderColor: 'transparent' },
  big: { minHeight: 56 },
  primary: { backgroundColor: color.brand },
  secondary: { backgroundColor: color.surface, borderColor: color.line },
  danger: { backgroundColor: color.surface, borderColor: '#f1b7b1' },
  disabled: { opacity: 0.5 },
  btnText: { fontSize: 17, fontWeight: '600' },
  onPrimary: { color: '#fff' },
  onSecondary: { color: color.brandStrong },
  onDanger: { color: color.danger },
  card: { backgroundColor: color.surface, borderRadius: 16, borderWidth: 1, borderColor: color.line, padding: 16, gap: 10 },
  raised: { shadowColor: '#10221b', shadowOpacity: 0.12, shadowRadius: 12, shadowOffset: { width: 0, height: 6 }, elevation: 3 },
  input: { minHeight: TOUCH, borderWidth: 2, borderColor: color.line, borderRadius: 10, paddingHorizontal: 12, fontSize: 17, color: color.ink, backgroundColor: color.surface },
  multiline: { minHeight: 150, paddingTop: 12, textAlignVertical: 'top' },
  error: { color: color.danger, fontSize: 15, fontWeight: '500' },
  pill: { alignSelf: 'flex-start', borderRadius: 999, paddingHorizontal: 10, paddingVertical: 3 },
  pillText: { fontSize: 14, fontWeight: '600' },
  notice: { borderRadius: 12, padding: 12 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { minHeight: TOUCH, justifyContent: 'center', paddingHorizontal: 14, borderRadius: 12, borderWidth: 2, borderColor: color.line, backgroundColor: color.surface },
  chipOn: { backgroundColor: color.brand, borderColor: color.brand },
  segment: { padding: 4 },
  seg: { flex: 1, minHeight: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6 },
  segOn: { backgroundColor: color.brand, shadowColor: '#10221b', shadowOpacity: 0.18, shadowRadius: 6, shadowOffset: { width: 0, height: 2 }, elevation: 2 },
  segText: { fontSize: 15, fontWeight: '600', color: color.brandStrong },
  bone: { height: 14, borderRadius: 7, backgroundColor: color.line },
  chipText: { fontSize: 16, fontWeight: '600', color: color.brandStrong },
});

// Placeholder blocks shown while a screen loads.
export function Skeleton({ rows = 3 }: { rows?: number }) {
  const pulse = useRef(new Animated.Value(0.5)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1, duration: 700, useNativeDriver: Platform.OS !== 'web' }),
        Animated.timing(pulse, { toValue: 0.5, duration: 700, useNativeDriver: Platform.OS !== 'web' }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [pulse]);
  return (
    <View accessible accessibilityLabel="Loading" accessibilityRole="progressbar" style={{ gap: 12 }}>
      {Array.from({ length: rows }, (_, i) => (
        <Animated.View key={i} style={[s.card, { opacity: pulse, height: 104 }]}>
          <View style={[s.bone, { width: '60%' }]} />
          <View style={[s.bone, { width: '35%' }]} />
        </Animated.View>
      ))}
    </View>
  );
}

// Offline or server error, with a way to try again.
export function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <Card>
      <Text style={type.title}>Could not load this</Text>
      <Text style={type.body}>{message}</Text>
      <Button label="Try again" variant="secondary" onPress={onRetry} />
    </Card>
  );
}

// Nothing to show yet, with the next step.
export function EmptyState({ title, text, action }: { title: string; text: string; action?: ReactNode }) {
  return (
    <Card>
      <Text style={type.title}>{title}</Text>
      <Text style={type.muted}>{text}</Text>
      {action}
    </Card>
  );
}
