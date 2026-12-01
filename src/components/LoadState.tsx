import React from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { useColors } from '../theme';
import { Button } from './Button';
import { Icon } from './Icon';

export function Loading({ label = 'Loading...' }: { label?: string }) {
  const colors = useColors();
  return (
    <View className="flex-1 items-center justify-center py-16">
      <ActivityIndicator size="large" color={colors.accent} />
      <Text className="mt-3 text-sm text-neutral-500 dark:text-neutral-400">{label}</Text>
    </View>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  const colors = useColors();
  return (
    <View className="flex-1 items-center justify-center px-6 py-16">
      <Icon name="cloud-offline-outline" size={40} color={colors.muted} />
      <Text className="mt-3 text-center text-base font-semibold text-neutral-900 dark:text-neutral-100">{message}</Text>
      <Button title="Try again" icon="refresh" variant="secondary" className="mt-4" onPress={onRetry} />
    </View>
  );
}
