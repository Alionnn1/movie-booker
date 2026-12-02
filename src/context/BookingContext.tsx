import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { Booking, PaymentMethod, Seat } from '../models/types';
import { BookingError, createBooking } from '../services/bookingApi';
import { ShowtimeItem } from '../services/cinemaCatalog';
import { cancelBookingRemote, fetchMyBookings } from '../services/ticketApi';
import { useAuth } from './AuthContext';
import { bookingTotal, SERVICE_FEE_PER_SEAT } from '../utils/seats';

export { SERVICE_FEE_PER_SEAT };

export interface Draft {
  item: ShowtimeItem;
  seats: Seat[];
}

export type ConfirmResult = { ok: true } | { ok: false; error: string; seatTaken: boolean };

interface BookingContextValue {
  draft: Draft | null;
  bookings: Booking[];
  lastBooking: Booking | null;
  setDraft: (item: ShowtimeItem, seats: Seat[]) => void;
  confirmBooking: (method: PaymentMethod) => Promise<ConfirmResult>;
  cancelBooking: (id: string) => Promise<{ ok: true } | { ok: false; error: string }>;
  bookingsStatus: 'loading' | 'ready' | 'error';
  bookingsError: string | null;
  reloadBookings: () => void;
}

const BookingContext = createContext<BookingContextValue | null>(null);

export function BookingProvider({ children }: { children: React.ReactNode }) {
  const [draft, setDraftState] = useState<Draft | null>(null);
  const { user } = useAuth();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [lastBooking, setLastBooking] = useState<Booking | null>(null);
  const [bookingsStatus, setBookingsStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [bookingsError, setBookingsError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!user) {
      setBookings([]);
      setLastBooking(null);
      return;
    }
    let active = true;
    setBookingsStatus('loading');
    fetchMyBookings()
      .then((list) => {
        if (!active) return;
        setBookings(list);
        setBookingsStatus('ready');
      })
      .catch((e: unknown) => {
        if (!active) return;
        setBookingsError(e instanceof Error ? e.message : 'Could not load your tickets.');
        setBookingsStatus('error');
      });
    return () => {
      active = false;
    };
  }, [user, attempt]);

  const reloadBookings = useCallback(() => setAttempt((n) => n + 1), []);

  const setDraft = useCallback((item: ShowtimeItem, seats: Seat[]) => {
    setDraftState({ item, seats });
  }, []);

  const confirmBooking = useCallback(
    async (method: PaymentMethod): Promise<ConfirmResult> => {
      if (!draft)
        return { ok: false, error: 'Your booking expired. Please choose your seats again.', seatTaken: false };
      const { item, seats } = draft;
      try {
        const id = await createBooking(
          item.showtime.id,
          seats.map((s) => s.id),
          method,
        );
        const booking: Booking = {
          id,
          showtimeId: item.showtime.id,
          movieId: item.movie.id,
          movieTitle: item.movie.title,
          posterColor: item.movie.color,
          cinemaName: item.cinema.name,
          screenName: item.screen.name,
          startsAt: item.showtime.startsAt,
          seats: seats.map((s) => s.id),
          total: bookingTotal(seats).total,
          paymentMethod: method,
          status: 'confirmed',
          createdAt: new Date().toISOString(),
        };
        setBookings((prev) => [booking, ...prev]);
        setLastBooking(booking);
        setDraftState(null);
        return { ok: true };
      } catch (e) {
        if (e instanceof BookingError) return { ok: false, error: e.message, seatTaken: e.seatTaken };
        return { ok: false, error: 'Payment failed. Please try again.', seatTaken: false };
      }
    },
    [draft],
  );

  const cancelBooking = useCallback(async (id: string) => {
    try {
      await cancelBookingRemote(id);
      setBookings((prev) => prev.map((b) => (b.id === id ? { ...b, status: 'cancelled' } : b)));
      return { ok: true } as const;
    } catch (e) {
      return { ok: false, error: e instanceof Error ? e.message : 'Could not cancel the booking.' } as const;
    }
  }, []);

  const value = useMemo(
    () => ({
      draft,
      bookings,
      lastBooking,
      setDraft,
      confirmBooking,
      cancelBooking,
      bookingsStatus,
      bookingsError,
      reloadBookings,
    }),
    [
      draft,
      bookings,
      lastBooking,
      setDraft,
      confirmBooking,
      cancelBooking,
      bookingsStatus,
      bookingsError,
      reloadBookings,
    ],
  );
  return <BookingContext.Provider value={value}>{children}</BookingContext.Provider>;
}

export function useBooking(): BookingContextValue {
  const ctx = useContext(BookingContext);
  if (!ctx) throw new Error('useBooking must be used inside <BookingProvider>');
  return ctx;
}
