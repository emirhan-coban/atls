import React from 'react';
import { Platform, StyleProp, StyleSheet, View, ViewProps, ViewStyle } from 'react-native';
import { BlurView } from 'expo-blur';
import { useTheme } from '../theme/ThemeContext';

interface GlassCardProps extends ViewProps {
  style?: StyleProp<ViewStyle>;
  /** BlurView intensity (1-100). Defaults to the theme's glass.blur. */
  intensity?: number;
  /** Strength of the dark scrim over the blur (lower = more see-through). Keep text readable on busy backgrounds. */
  tintOpacity?: number;
  /** Hairline border around the glass edge. */
  bordered?: boolean;
  children?: React.ReactNode;
}

/**
 * Frosted glass surface: blur + dark scrim + hairline border.
 * Use only for floating layers (nav, sheets, overlays on the map) — flat lists/forms don't need it.
 * Android has no blur here (expo-blur needs a BlurTargetView), so it gets a more opaque scrim instead.
 */
function GlassCard({
  style,
  intensity,
  tintOpacity,
  bordered = true,
  children,
  ...rest
}: GlassCardProps) {
  const { colors } = useTheme();
  const isIOS = Platform.OS === 'ios';
  const scrimOpacity = tintOpacity ?? (isIOS ? colors.glass.scrimOpacity : 0.92);
  const blurIntensity = intensity ?? colors.glass.blur;

  return (
    <View
      {...rest}
      style={[styles.base, bordered && { borderWidth: 1, borderColor: colors.glass.border }, style]}
    >
      {isIOS && (
        <BlurView
          intensity={blurIntensity}
          tint={colors.glass.blurTint}
          style={StyleSheet.absoluteFill}
        />
      )}
      <View
        pointerEvents="none"
        style={[
          StyleSheet.absoluteFill,
          { backgroundColor: `rgba(${colors.glass.scrimRgb}, ${scrimOpacity})` },
        ]}
      />
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    overflow: 'hidden',
  },
});

export default React.memo(GlassCard);
