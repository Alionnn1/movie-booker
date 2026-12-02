import React from 'react';
import { ScrollView, Text } from 'react-native';
import { Button } from '../../src/components/Button';
import { Field } from '../../src/components/Field';
import { Header } from '../../src/components/Header';
import { Screen } from '../../src/components/Screen';
import { useEditProfileViewModel } from '../../src/viewmodels/useProfileSettingsViewModels';

export default function EditProfileScreen() {
  const vm = useEditProfileViewModel();

  return (
    <Screen>
      <Header title="Edit profile" />
      <ScrollView contentContainerClassName="px-4 pb-8" keyboardShouldPersistTaps="handled">
        <Field label="Full name" value={vm.name} onChangeText={vm.setName} icon="person-outline" />
        <Field
          label="Phone"
          value={vm.phone}
          onChangeText={vm.setPhone}
          icon="call-outline"
          keyboardType="phone-pad"
          maxLength={15}
        />
        <Text className="mb-1 text-sm font-semibold text-neutral-700 dark:text-neutral-300">Email</Text>
        <Text className="mb-5 text-neutral-500 dark:text-neutral-400">{vm.email}</Text>
        {vm.error ? <Text className="mb-3 text-sm text-red-600 dark:text-red-500">{vm.error}</Text> : null}
        <Button title={vm.busy ? 'Saving...' : 'Save changes'} disabled={vm.busy} onPress={vm.save} />
      </ScrollView>
    </Screen>
  );
}
