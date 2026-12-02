import { useCallback, useEffect, useState } from 'react';
import { router } from 'expo-router';
import { useAuth } from '../context/AuthContext';
import { DEFAULT_PREFERENCES, Language, loadPreferences, Preferences, savePreferences } from '../services/preferences';

export function useEditProfileViewModel() {
  const { user, updateProfile } = useAuth();
  const [name, setName] = useState(user?.name ?? '');
  const [phone, setPhone] = useState(user?.phone ?? '');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const save = useCallback(async () => {
    if (busy) return;
    setBusy(true);
    setError(null);
    const result = await updateProfile(name, phone);
    setBusy(false);
    if (result.ok) router.back();
    else setError(result.error);
  }, [busy, name, phone, updateProfile]);

  return { email: user?.email ?? '', name, setName, phone, setPhone, error, busy, save };
}

function usePreferences() {
  const [prefs, setPrefs] = useState<Preferences>(DEFAULT_PREFERENCES);
  const [loaded, setLoaded] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  useEffect(() => {
    loadPreferences().then((p) => {
      setPrefs(p);
      setLoaded(true);
    });
  }, []);

  const update = useCallback(async (next: Preferences) => {
    setPrefs(next);
    const ok = await savePreferences(next);
    setSaveError(ok ? null : 'Could not save your settings on this phone.');
  }, []);

  return { prefs, loaded, update, saveError };
}

export function useNotificationsViewModel() {
  const { prefs, loaded, update, saveError } = usePreferences();
  const toggle = useCallback(
    (key: 'bookingUpdates' | 'showReminders' | 'offers') => update({ ...prefs, [key]: !prefs[key] }),
    [prefs, update],
  );
  return { prefs, loaded, toggle, saveError };
}

export function useLanguageViewModel() {
  const { prefs, loaded, update, saveError } = usePreferences();
  const choose = useCallback((language: Language) => update({ ...prefs, language }), [prefs, update]);
  return { language: prefs.language, loaded, choose, saveError };
}
