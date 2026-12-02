import React, { useState } from 'react';
import { Linking, Pressable, ScrollView, Text, View } from 'react-native';
import { Button } from '../../src/components/Button';
import { Header } from '../../src/components/Header';
import { Icon } from '../../src/components/Icon';
import { Screen } from '../../src/components/Screen';
import { useColors } from '../../src/theme';

const FAQS = [
  {
    q: 'How do I book a ticket?',
    a: 'Open a movie, tap Book tickets, choose a day and time, pick your seats and pay. Your QR ticket appears right away.',
  },
  {
    q: 'Where is my ticket?',
    a: 'Open the Tickets tab and tap a booking to show its QR code. Show the code at the cinema entrance.',
  },
  {
    q: 'Can I cancel a booking?',
    a: 'Yes. In the Tickets tab, tap Cancel booking on an upcoming ticket. The seats become free for others.',
  },
  {
    q: 'Is my card saved?',
    a: 'No. The app never saves your card number or CVV. You enter them each time you pay.',
  },
];

const SUPPORT_EMAIL = 'support@moviebooker.example';

export default function HelpScreen() {
  const colors = useColors();
  const [open, setOpen] = useState<number | null>(0);

  return (
    <Screen>
      <Header title="Help and support" />
      <ScrollView contentContainerClassName="px-4 pb-8">
        <Text className="mb-3 text-lg font-bold text-neutral-900 dark:text-neutral-100">
          Frequently asked questions
        </Text>
        {FAQS.map((f, i) => (
          <Pressable
            key={f.q}
            onPress={() => setOpen(open === i ? null : i)}
            className="mb-2 rounded-2xl border border-neutral-200 bg-neutral-100 p-4 dark:border-neutral-800 dark:bg-neutral-900"
          >
            <View className="flex-row items-center">
              <Text className="flex-1 font-semibold text-neutral-900 dark:text-neutral-100">{f.q}</Text>
              <Icon name={open === i ? 'chevron-up' : 'chevron-down'} size={18} color={colors.muted} />
            </View>
            {open === i ? <Text className="mt-2 text-sm text-neutral-600 dark:text-neutral-400">{f.a}</Text> : null}
          </Pressable>
        ))}
        <Button
          title="Email support"
          icon="mail-outline"
          variant="secondary"
          className="mt-4"
          onPress={() => Linking.openURL(`mailto:${SUPPORT_EMAIL}?subject=Movie%20Booker%20help`)}
        />
      </ScrollView>
    </Screen>
  );
}
