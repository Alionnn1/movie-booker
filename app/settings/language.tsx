import React from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { Header } from '../../src/components/Header';
import { Icon } from '../../src/components/Icon';
import { Screen } from '../../src/components/Screen';
import { Language } from '../../src/services/preferences';
import { useColors } from '../../src/theme';
import { useLanguageViewModel } from '../../src/viewmodels/useProfileSettingsViewModels';

const LANGUAGES: { value: Language; label: string; native: string }[] = [
  { value: 'en', label: 'English', native: 'English' },
  { value: 'ar', label: 'Arabic', native: 'العربية' },
];

export default function LanguageScreen() {
  const colors = useColors();
  const vm = useLanguageViewModel();

  return (
    <Screen>
      <Header title="Language" />
      <ScrollView contentContainerClassName="px-4 pb-8">
        <View className="rounded-2xl border border-neutral-200 bg-neutral-100 dark:border-neutral-800 dark:bg-neutral-900">
          {LANGUAGES.map((l, i) => (
            <Pressable
              key={l.value}
              disabled={!vm.loaded}
              onPress={() => vm.choose(l.value)}
              className={`flex-row items-center px-4 py-4 ${i < LANGUAGES.length - 1 ? 'border-b border-neutral-200 dark:border-neutral-800' : ''}`}
            >
              <View className="flex-1">
                <Text className="font-semibold text-neutral-900 dark:text-neutral-100">{l.label}</Text>
                <Text className="text-xs text-neutral-500 dark:text-neutral-400">{l.native}</Text>
              </View>
              {vm.language === l.value ? <Icon name="checkmark-circle" size={22} color={colors.accent} /> : null}
            </Pressable>
          ))}
        </View>
        {vm.saveError ? <Text className="mt-3 text-sm text-red-600 dark:text-red-500">{vm.saveError}</Text> : null}
        {vm.language === 'ar' ? (
          <Text className="mt-3 text-sm text-neutral-600 dark:text-neutral-400">
            Your choice is saved. The Arabic version of the app is coming soon, so the app stays in English for now.
          </Text>
        ) : null}
      </ScrollView>
    </Screen>
  );
}
