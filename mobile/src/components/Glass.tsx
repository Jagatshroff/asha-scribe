// Liquid-glass surface for the controls layer (tab bar, segmented controls,
// toasts). Content stays on solid cards so text keeps full contrast.
//
// - iOS 26+: the system Liquid Glass material (expo-glass-effect).
// - Older iOS, Android, web: a frosted blur (expo-blur) with a light fill
//   and a hairline highlight on the top edge.
// - "Reduce Transparency" turned on: a plain solid surface.
import { useEffect, useState, type ReactNode } from 'react';
import { AccessibilityInfo, Platform, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { BlurView } from 'expo-blur';
import { GlassView, isLiquidGlassAvailable } from 'expo-glass-effect';
import { color } from '../theme';

const nativeGlass = Platform.OS === 'ios' && isLiquidGlassAvailable();

export function useReduceTransparency() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    AccessibilityInfo.isReduceTransparencyEnabled?.()
      .then(setOn)
      .catch(() => {});
    const sub = AccessibilityInfo.addEventListener?.('reduceTransparencyChanged', setOn);
    return () => sub?.remove();
  }, []);
  return on;
}

export function Glass({
  children,
  style,
  radius = 24,
  tint,
  interactive,
}: {
  children?: ReactNode;
  style?: StyleProp<ViewStyle>;
  radius?: number;
  tint?: string;
  interactive?: boolean;
}) {
  const reduce = useReduceTransparency();
  const shape = { borderRadius: radius, overflow: 'hidden' as const };

  if (reduce) {
    return <View style={[shape, { backgroundColor: tint ?? color.surface, borderWidth: 1, borderColor: color.line }, style]}>{children}</View>;
  }

  if (nativeGlass) {
    return (
      <GlassView glassEffectStyle="regular" tintColor={tint} isInteractive={interactive} style={[shape, style]}>
        {children}
      </GlassView>
    );
  }

  return (
    <View style={[shape, s.edge, style]}>
      <BlurView tint="systemThinMaterialLight" intensity={Platform.OS === 'android' ? 40 : 60} style={StyleSheet.absoluteFill} />
      <View style={[StyleSheet.absoluteFill, { backgroundColor: tint ?? 'rgba(255,255,255,0.7)' }]} />
      <View style={s.highlight} pointerEvents="none" />
      {children}
    </View>
  );
}

// Soft, static colour fields behind each screen so the glass has something
// to refract. Low saturation keeps body text contrast unchanged.
export function Ambient() {
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <View style={[s.blob, { top: -120, left: -90, backgroundColor: '#bfe6d4' }]} />
      <View style={[s.blob, { top: 260, right: -140, backgroundColor: '#cfe3f1' }]} />
      <View style={[s.blob, { bottom: -160, left: -60, backgroundColor: '#f3e6cf' }]} />
      {/* Blurring the fields turns hard circles into soft light. */}
      <BlurView tint="light" intensity={100} style={StyleSheet.absoluteFill} />
    </View>
  );
}

const s = StyleSheet.create({
  edge: {
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255,255,255,0.8)',
    shadowColor: '#10221b',
    shadowOpacity: 0.1,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 4,
  },
  highlight: { position: 'absolute', top: 0, left: 12, right: 12, height: 1, backgroundColor: 'rgba(255,255,255,0.95)' },
  blob: { position: 'absolute', width: 380, height: 380, borderRadius: 190, opacity: 0.85 },
});
