import React from 'react';
import { Alert, Modal, Pressable, ScrollView, Text, View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { Button } from '../../src/components/Button';
import { Icon } from '../../src/components/Icon';
import { ErrorState, Loading } from '../../src/components/LoadState';
import { Screen, TAB_BAR_SPACE } from '../../src/components/Screen';
import { Booking } from '../../src/models/types';
import { useColors } from '../../src/theme';
import { formatDateTime, formatMoney } from '../../src/utils/format';
import { TicketTab, useTicketsViewModel } from '../../src/viewmodels/useAccountViewModels';

const TABS: { id: TicketTab; label: string }[] = [
  { id: 'upcoming', label: 'Upcoming' },
  { id: 'past', label: 'Past' },
  { id: 'cancelled', label: 'Cancelled' },
];

export default function TicketsScreen() {
  const colors = useColors();
  const vm = useTicketsViewModel();
  const { tab, setTab, lists, visible, cancelBooking } = vm;

  const confirmCancel = (b: Booking) => {
    Alert.alert('Cancel booking?', `${b.movieTitle} · ${b.seats.join(', ')}\nThis cannot be undone.`, [
      { text: 'Keep ticket', style: 'cancel' },
      { text: 'Cancel booking', style: 'destructive', onPress: () => cancelBooking(b.id) },
    ]);
  };

  return (
    <Screen inTabs>
      <View className="px-4 pb-3 pt-2">
        <Text className="mb-3 text-2xl font-black text-neutral-900 dark:text-neutral-100">My tickets</Text>
        <View className="flex-row rounded-xl bg-neutral-100 dark:bg-neutral-900 p-1">
          {TABS.map((t) => (
            <Pressable
              key={t.id}
              onPress={() => setTab(t.id)}
              className={`flex-1 items-center rounded-lg py-2 ${tab === t.id ? 'bg-red-600' : ''}`}
            >
              <Text
                className={`text-sm font-semibold ${tab === t.id ? 'text-white' : 'text-neutral-700 dark:text-neutral-300'}`}
              >
                {t.label} ({lists[t.id].length})
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      {vm.status === 'loading' ? <Loading label="Loading your tickets..." /> : null}
      {vm.status === 'error' ? (
        <ErrorState message={vm.error ?? 'Could not load your tickets.'} onRetry={vm.retry} />
      ) : null}

      {vm.status === 'ready' ? (
        <ScrollView contentContainerClassName="px-4 pb-6" showsVerticalScrollIndicator={false}>
          {vm.cancelError ? (
            <Text className="mb-3 rounded-xl bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950 dark:text-red-400">
              {vm.cancelError}
            </Text>
          ) : null}
          {visible.length === 0 ? (
            <View className="items-center py-16">
              <Icon name="ticket-outline" size={40} color={colors.muted} />
              <Text className="mt-3 font-semibold text-neutral-900 dark:text-neutral-100">Nothing here yet</Text>
              <Text className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
                Your {tab} bookings will appear in this list.
              </Text>
            </View>
          ) : null}

          {visible.map((b) => (
            <Pressable
              key={b.id}
              onPress={() => (tab === 'cancelled' ? undefined : vm.showTicket(b))}
              accessibilityLabel={`Show ticket for ${b.movieTitle}`}
              className="mb-3 overflow-hidden rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-neutral-100 dark:bg-neutral-900"
            >
              <View className="flex-row">
                <View style={{ backgroundColor: b.posterColor }} className="w-2" />
                <View className="flex-1 p-4">
                  <View className="flex-row items-start justify-between">
                    <Text className="mr-2 flex-1 text-base font-bold text-neutral-900 dark:text-neutral-100">
                      {b.movieTitle}
                    </Text>
                    <Text className="text-xs text-neutral-500 dark:text-neutral-400">{b.id}</Text>
                  </View>
                  <Text className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
                    {b.cinemaName} · {b.screenName}
                  </Text>
                  <View className="mt-3 flex-row items-center">
                    <Icon name="calendar-outline" size={14} color={colors.accent} />
                    <Text className="ml-1 text-sm text-neutral-800 dark:text-neutral-200">
                      {formatDateTime(b.startsAt)}
                    </Text>
                  </View>
                  <View className="mt-1 flex-row items-center justify-between">
                    <Text className="text-sm text-neutral-700 dark:text-neutral-300">Seats {b.seats.join(', ')}</Text>
                    <Text className="font-bold text-red-600 dark:text-red-500">{formatMoney(b.total)}</Text>
                  </View>
                  {tab === 'upcoming' ? (
                    <Button
                      title="Cancel booking"
                      variant="danger"
                      className="mt-3 h-10"
                      onPress={() => confirmCancel(b)}
                    />
                  ) : null}
                  {tab === 'cancelled' ? (
                    <Text className="mt-3 text-xs font-semibold text-red-600 dark:text-red-500">Cancelled</Text>
                  ) : (
                    <View className="mt-3 flex-row items-center">
                      <Icon name="qr-code-outline" size={14} color={colors.muted} />
                      <Text className="ml-1 text-xs text-neutral-500 dark:text-neutral-400">
                        Tap to show your QR ticket
                      </Text>
                    </View>
                  )}
                </View>
              </View>
            </Pressable>
          ))}
          <View style={{ height: TAB_BAR_SPACE }} />
        </ScrollView>
      ) : null}

      {vm.openTicket ? (
        <Modal visible transparent animationType="fade" onRequestClose={vm.closeTicket}>
          <Pressable
            onPress={vm.closeTicket}
            style={{
              flex: 1,
              alignItems: 'center',
              justifyContent: 'center',
              paddingHorizontal: 24,
              backgroundColor: 'rgba(0,0,0,0.6)',
            }}
          >
            {vm.openTicket ? (
              <Pressable
                onPress={() => undefined}
                style={{
                  width: '100%',
                  alignItems: 'center',
                  borderRadius: 24,
                  backgroundColor: '#ffffff',
                  padding: 24,
                }}
              >
                <Text className="text-center text-lg font-black text-neutral-900">{vm.openTicket.movieTitle}</Text>
                <Text className="mt-1 text-center text-sm text-neutral-600">
                  {vm.openTicket.cinemaName} · {vm.openTicket.screenName}
                </Text>
                <Text className="text-center text-sm text-neutral-600">{formatDateTime(vm.openTicket.startsAt)}</Text>
                <View className="my-5 rounded-2xl bg-white p-3">
                  <QRCode value={vm.qrValue} size={200} />
                </View>
                <Text className="text-sm font-semibold text-neutral-900">Seats {vm.openTicket.seats.join(', ')}</Text>
                <Text className="mt-1 text-xs text-neutral-500">Show this code at the cinema entrance</Text>
                <Button title="Close" variant="secondary" className="mt-5 w-full" onPress={vm.closeTicket} />
              </Pressable>
            ) : null}
          </Pressable>
        </Modal>
      ) : null}
    </Screen>
  );
}
