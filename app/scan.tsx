import React from 'react';
import { ActivityIndicator, Linking, Text, View } from 'react-native';
import { CameraView } from 'expo-camera';
import { Button } from '../src/components/Button';
import { Header } from '../src/components/Header';
import { Icon } from '../src/components/Icon';
import { Screen } from '../src/components/Screen';
import { useColors } from '../src/theme';
import { formatDateTime } from '../src/utils/format';
import { useScanViewModel } from '../src/viewmodels/useScanViewModel';

export default function ScanTicketScreen() {
  const colors = useColors();
  const vm = useScanViewModel();

  if (!vm.permissionLoaded) {
    return (
      <Screen>
        <Header title="Scan ticket" />
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator color={colors.accent} />
        </View>
      </Screen>
    );
  }

  if (!vm.hasPermission) {
    return (
      <Screen>
        <Header title="Scan ticket" />
        <View className="flex-1 items-center justify-center px-6">
          <Icon name="camera-outline" size={44} color={colors.muted} />
          <Text className="mt-3 text-center text-base font-semibold text-neutral-900 dark:text-neutral-100">
            Camera access is needed to scan tickets
          </Text>
          {vm.canAskAgain ? (
            <Button title="Allow camera" icon="camera" className="mt-5" onPress={vm.requestPermission} />
          ) : (
            <Button
              title="Open settings"
              icon="settings-outline"
              className="mt-5"
              onPress={() => Linking.openSettings()}
            />
          )}
        </View>
      </Screen>
    );
  }

  return (
    <Screen>
      <Header title="Scan ticket" />
      {vm.state === 'scanning' ? (
        <View className="flex-1 px-4 pb-6">
          <View className="flex-1 overflow-hidden rounded-3xl">
            <CameraView
              style={{ flex: 1 }}
              facing="back"
              barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
              onBarcodeScanned={({ data }) => vm.onScanned(data)}
            />
          </View>
          <Text className="mt-4 text-center text-neutral-500 dark:text-neutral-400">
            Point the camera at the QR code on the ticket.
          </Text>
        </View>
      ) : null}

      {vm.state === 'checking' ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color={colors.accent} />
          <Text className="mt-3 text-neutral-500 dark:text-neutral-400">Checking ticket...</Text>
        </View>
      ) : null}

      {vm.state === 'error' ? (
        <View className="flex-1 items-center justify-center px-6">
          <Icon name="cloud-offline-outline" size={44} color={colors.muted} />
          <Text className="mt-3 text-center text-base font-semibold text-neutral-900 dark:text-neutral-100">
            {vm.error}
          </Text>
          <Button title="Scan again" icon="scan-outline" className="mt-5" onPress={vm.scanAgain} />
        </View>
      ) : null}

      {vm.state === 'result' && vm.result ? (
        <View className="flex-1 px-4 pt-6">
          <View
            className={`items-center rounded-3xl p-6 ${vm.result.valid ? 'bg-green-50 dark:bg-green-950' : 'bg-red-50 dark:bg-red-950'}`}
          >
            <Icon
              name={vm.result.valid ? 'checkmark-circle' : 'close-circle'}
              size={64}
              color={vm.result.valid ? colors.success : colors.danger}
            />
            <Text className="mt-2 text-2xl font-black text-neutral-900 dark:text-neutral-100">
              {vm.result.valid ? 'Valid' : 'Not valid'}
            </Text>
            <Text className="mt-1 text-center text-neutral-700 dark:text-neutral-300">{vm.result.reason}</Text>
          </View>

          {vm.result.movieTitle ? (
            <View className="mt-4 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-neutral-100 dark:bg-neutral-900 p-4">
              <Text className="text-lg font-bold text-neutral-900 dark:text-neutral-100">{vm.result.movieTitle}</Text>
              <Text className="mt-1 text-neutral-700 dark:text-neutral-300">
                {vm.result.cinemaName} · {vm.result.screenName}
              </Text>
              {vm.result.startsAt ? (
                <Text className="text-neutral-700 dark:text-neutral-300">{formatDateTime(vm.result.startsAt)}</Text>
              ) : null}
              <Text className="mt-1 text-neutral-700 dark:text-neutral-300">Seats: {vm.result.seats?.join(', ')}</Text>
            </View>
          ) : null}

          <Button title="Scan another ticket" icon="scan-outline" className="mt-6" onPress={vm.scanAgain} />
        </View>
      ) : null}
    </Screen>
  );
}
