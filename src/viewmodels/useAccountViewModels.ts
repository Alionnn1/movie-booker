import { useCallback, useMemo, useState } from 'react';
import { router } from 'expo-router';
import { RegisterInput, useAuth } from '../context/AuthContext';
import { useBooking } from '../context/BookingContext';
import { ticketQrValue } from '../services/ticketApi';
import { Booking } from '../models/types';

export function useSignInViewModel() {
  const { signIn } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = useCallback(async () => {
    if (busy) return;
    setBusy(true);
    setError(null);
    const result = await signIn(email, password);
    setBusy(false);
    if (result.ok) router.replace('/');
    else setError(result.error);
  }, [busy, email, password, signIn]);

  return { email, setEmail, password, setPassword, error, busy, submit };
}

export function useRegisterViewModel() {
  const { register } = useAuth();
  const [form, setForm] = useState<RegisterInput & { confirm: string }>({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirm: '',
  });
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const setField = useCallback((key: keyof typeof form, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  }, []);

  const submit = useCallback(async () => {
    if (busy) return;
    if (form.password !== form.confirm) {
      setError('Passwords do not match.');
      return;
    }
    setBusy(true);
    setError(null);
    const result = await register(form);
    setBusy(false);
    if (result.ok) router.replace('/');
    else setError(result.error);
  }, [busy, form, register]);

  return { form, setField, error, busy, submit };
}

export type TicketTab = 'upcoming' | 'past' | 'cancelled';

export function splitTickets(bookings: Booking[], now: number): Record<TicketTab, Booking[]> {
  const confirmed = bookings.filter((b) => b.status === 'confirmed');
  return {
    upcoming: confirmed.filter((b) => new Date(b.startsAt).getTime() >= now),
    past: confirmed.filter((b) => new Date(b.startsAt).getTime() < now),
    cancelled: bookings.filter((b) => b.status === 'cancelled'),
  };
}

export function useTicketsViewModel() {
  const { bookings, cancelBooking, bookingsStatus, bookingsError, reloadBookings } = useBooking();
  const [tab, setTab] = useState<TicketTab>('upcoming');
  const [now] = useState(() => Date.now());
  const [openTicket, setOpenTicket] = useState<Booking | null>(null);
  const [cancelError, setCancelError] = useState<string | null>(null);

  const lists = useMemo(() => splitTickets(bookings, now), [bookings, now]);

  const cancel = useCallback(
    async (id: string) => {
      setCancelError(null);
      const result = await cancelBooking(id);
      if (!result.ok) setCancelError(result.error);
    },
    [cancelBooking],
  );

  return {
    tab,
    setTab,
    lists,
    visible: lists[tab],
    cancelBooking: cancel,
    cancelError,
    status: bookingsStatus,
    error: bookingsError,
    retry: reloadBookings,
    openTicket,
    showTicket: setOpenTicket,
    closeTicket: () => setOpenTicket(null),
    qrValue: openTicket ? ticketQrValue(openTicket) : '',
  };
}

export function useConfirmationViewModel() {
  const { lastBooking } = useBooking();
  const qrValue = lastBooking ? ticketQrValue(lastBooking) : '';
  return { booking: lastBooking, qrValue };
}

export function useProfileViewModel() {
  const { user, signOut } = useAuth();
  const { bookings } = useBooking();
  const stats = useMemo(
    () => ({
      booked: bookings.filter((b) => b.status === 'confirmed').length,
      seats: bookings.filter((b) => b.status === 'confirmed').reduce((n, b) => n + b.seats.length, 0),
      spent: bookings.filter((b) => b.status === 'confirmed').reduce((n, b) => n + b.total, 0),
    }),
    [bookings],
  );
  const logout = useCallback(async () => {
    await signOut();
    router.replace('/sign-in');
  }, [signOut]);
  return { user, stats, logout };
}
