import React from 'react';
import { ScrollView, Switch, Text, View } from 'react-native';
import { Header } from '../../src/components/Header';
import { Screen } from '../../src/components/Screen';
import { useColors } from '../../src/theme';
import { useNotificationsViewModel } from '../../src/viewmodels/useProfileSettingsViewModels';

const OPTIONS: { key: 'bookingUpdates' | 'showReminders' | 'offers'; title: string; text: string }[] = [
  { key: 'bookingUpdates', title: 'Booking updates', text: 'Confirmations and cancellations.' },
  { key: 'showReminders', title: 'Show reminders', text: 'A reminder before your movie starts.' },
  { key: 'offers', title: 'Offers and new movies', text: 'Discounts and new releases.' },
];

export default function NotificationsScreen() {
  const colors = useColors();
  const vm = useNotificationsViewModel();

  return (
    <Screen>
      <Header title="Notifications" />
      <ScrollView contentContainerClassName="px-4 pb-8">
        <View className="rounded-2xl border border-neutral-200 bg-neutral-100 dark:border-neutral-800 dark:bg-neutral-900">
          {OPTIONS.map((o, i) => (
            <View
              key={o.key}
              className={`flex-row items-center px-4 py-4 ${i < OPTIONS.length - 1 ? 'border-b border-neutral-200 dark:border-neutral-800' : ''}`}
            >
              <View className="mr-3 flex-1">
                <Text className="font-semibold text-neutral-900 dark:text-neutral-100">{o.title}</Text>
                <Text className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">{o.text}</Text>
              </View>
              <Switch
                value={vm.prefs[o.key]}
                disabled={!vm.loaded}
                onValueChange={() => vm.toggle(o.key)}
                trackColor={{ true: colors.accent }}
              />
            </View>
          ))}
        </View>
        {vm.saveError ? <Text className="mt-3 text-sm text-red-600 dark:text-red-500">{vm.saveError}</Text> : null}
        <Text className="mt-3 text-xs text-neutral-500 dark:text-neutral-400">
          Your choices are saved on this phone.
        </Text>
      </ScrollView>
    </Screen>
  );
}
