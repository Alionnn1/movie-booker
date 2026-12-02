import AsyncStorage from '@react-native-async-storage/async-storage';

export type Language = 'en' | 'ar';

export interface Preferences {
  bookingUpdates: boolean;
  showReminders: boolean;
  offers: boolean;
  language: Language;
}

export const DEFAULT_PREFERENCES: Preferences = {
  bookingUpdates: true,
  showReminders: true,
  offers: false,
  language: 'en',
};

const KEY = 'mb:prefs';

export async function loadPreferences(): Promise<Preferences> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    return raw ? { ...DEFAULT_PREFERENCES, ...(JSON.parse(raw) as Partial<Preferences>) } : DEFAULT_PREFERENCES;
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

export async function savePreferences(prefs: Preferences): Promise<boolean> {
  try {
    await AsyncStorage.setItem(KEY, JSON.stringify(prefs));
    return true;
  } catch {
    return false;
  }
}
