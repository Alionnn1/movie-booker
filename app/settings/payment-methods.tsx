import React from 'react';
import { ScrollView, Text, View } from 'react-native';
import { Header } from '../../src/components/Header';
import { Icon, IconName } from '../../src/components/Icon';
import { Screen } from '../../src/components/Screen';
import { useColors } from '../../src/theme';

const METHODS: { icon: IconName; title: string; text: string }[] = [
  {
    icon: 'card-outline',
    title: 'Credit or debit card',
    text: 'Visa and Mastercard. You enter the card details at checkout.',
  },
  { icon: 'phone-portrait-outline', title: 'Mobile wallet', text: 'Vodafone Cash, Orange Cash and other wallets.' },
  { icon: 'cash-outline', title: 'Fawry', text: 'Get a reference code and pay at any Fawry outlet within 30 minutes.' },
];

export default function PaymentMethodsScreen() {
  const colors = useColors();
  return (
    <Screen>
      <Header title="Payment methods" />
      <ScrollView contentContainerClassName="px-4 pb-8">
        {METHODS.map((m) => (
          <View
            key={m.title}
            className="mb-3 flex-row rounded-2xl border border-neutral-200 bg-neutral-100 p-4 dark:border-neutral-800 dark:bg-neutral-900"
          >
            <Icon name={m.icon} size={24} color={colors.accent} />
            <View className="ml-3 flex-1">
              <Text className="font-bold text-neutral-900 dark:text-neutral-100">{m.title}</Text>
              <Text className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">{m.text}</Text>
            </View>
          </View>
        ))}
        <View className="mt-2 flex-row items-start rounded-2xl bg-green-50 p-4 dark:bg-green-950">
          <Icon name="shield-checkmark-outline" size={20} color={colors.success} />
          <Text className="ml-3 flex-1 text-sm text-neutral-700 dark:text-neutral-300">
            For your security, Movie Booker never saves your card number or CVV. Only the payment method name is kept
            with your booking.
          </Text>
        </View>
      </ScrollView>
    </Screen>
  );
}
