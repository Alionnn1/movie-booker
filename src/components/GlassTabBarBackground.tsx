import React from 'react';
import { StyleSheet, View } from 'react-native';
import { BlurView } from 'expo-blur';
import { GlassView, isLiquidGlassAvailable } from 'expo-glass-effect';
import { useTheme } from '../context/ThemeContext';

const liquidGlass = isLiquidGlassAvailable();

export function GlassTabBarBackground() {
  const { scheme } = useTheme();
  const dark = scheme === 'dark';

  return (
    <View style={[StyleSheet.absoluteFill, styles.clip]}>
      {liquidGlass ? (
        <GlassView style={StyleSheet.absoluteFill} glassEffectStyle="regular" />
      ) : (
        <BlurView
          style={StyleSheet.absoluteFill}
          tint={dark ? 'systemChromeMaterialDark' : 'systemChromeMaterialLight'}
          intensity={80}
        />
      )}
      <View
        style={[
          StyleSheet.absoluteFill,
          styles.clip,
          {
            borderWidth: StyleSheet.hairlineWidth,
            borderColor: dark ? 'rgba(255,255,255,0.18)' : 'rgba(0,0,0,0.08)',
            backgroundColor: liquidGlass ? 'transparent' : dark ? 'rgba(23,23,23,0.35)' : 'rgba(255,255,255,0.35)',
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  clip: { borderRadius: 32, overflow: 'hidden' },
});
