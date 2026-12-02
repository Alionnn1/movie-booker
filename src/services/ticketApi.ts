import { Booking, PaymentMethod } from '../models/types';
import { supabase } from './supabase';

export interface ScannedTicket {
  bookingId: string;
}

export interface TicketCheck {
  bookingId: string;
  valid: boolean;
  reason: string;
  movieTitle?: string;
  cinemaName?: string;
  screenName?: string;
  startsAt?: string;
  seats?: string[];
}

export class TicketError extends Error {}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function parseTicketQr(data: string): ScannedTicket | null {
  let value: unknown;
  try {
    value = JSON.parse(data);
  } catch {
    return null;
  }
  if (typeof value !== 'object' || value === null) return null;
  const id = (value as { id?: unknown }).id;
  if (typeof id !== 'string' || id.length === 0) return null;
  return { bookingId: id };
}

export function judgeTicket(
  status: string,
  startsAt: string,
  now: number = Date.now(),
): { valid: boolean; reason: string } {
  if (status === 'cancelled') return { valid: false, reason: 'This booking was cancelled.' };
  const start = new Date(startsAt).getTime();
  if (now > start + 3 * 60 * 60 * 1000) return { valid: false, reason: 'This show has already finished.' };
  return { valid: true, reason: 'Valid ticket. Let the customer in.' };
}

export async function checkTicket(ticket: ScannedTicket): Promise<TicketCheck> {
  if (!UUID.test(ticket.bookingId)) {
    return { bookingId: ticket.bookingId, valid: false, reason: 'This ticket is not in the system.' };
  }
  let result;
  try {
    result = await supabase.rpc('verify_ticket', { p_booking_id: ticket.bookingId });
  } catch {
    throw new TicketError('No internet connection. Check your connection and try again.');
  }
  if (result.error) {
    const text = result.error.message.toLowerCase();
    if (text.includes('fetch') || text.includes('network')) {
      throw new TicketError('No internet connection. Check your connection and try again.');
    }
    throw new TicketError('Could not check the ticket. Please try again.');
  }
  const row = (result.data as Record<string, unknown>[] | null)?.[0];
  if (!row) return { bookingId: ticket.bookingId, valid: false, reason: 'This ticket is not in the system.' };

  const verdict = judgeTicket(String(row.status), String(row.starts_at));
  return {
    bookingId: ticket.bookingId,
    ...verdict,
    movieTitle: String(row.movie_title),
    cinemaName: String(row.cinema_name),
    screenName: String(row.screen_name),
    startsAt: String(row.starts_at),
    seats: row.seats as string[],
  };
}

export function ticketQrValue(booking: Pick<Booking, 'id' | 'showtimeId' | 'seats'>): string {
  return JSON.stringify({ id: booking.id, showtime: booking.showtimeId, seats: booking.seats });
}

interface BookingRow {
  id: string;
  showtime_id: string;
  seats: string[];
  total: number | string;
  payment_method: string;
  status: string;
  created_at: string;
  showtimes: {
    starts_at: string;
    movies: { id: string; title: string; color: string };
    cinemas: { name: string };
    screens: { name: string };
  };
}

function toBooking(row: BookingRow): Booking {
  return {
    id: row.id,
    showtimeId: row.showtime_id,
    movieId: row.showtimes.movies.id,
    movieTitle: row.showtimes.movies.title,
    posterColor: row.showtimes.movies.color,
    cinemaName: row.showtimes.cinemas.name,
    screenName: row.showtimes.screens.name,
    startsAt: row.showtimes.starts_at,
    seats: row.seats,
    total: Number(row.total),
    paymentMethod: row.payment_method as PaymentMethod,
    status: row.status === 'cancelled' ? 'cancelled' : 'confirmed',
    createdAt: row.created_at,
  };
}

function ticketFail(message: string | undefined, fallback: string): never {
  const text = (message ?? '').toLowerCase();
  if (text.includes('fetch') || text.includes('network')) {
    throw new TicketError('No internet connection. Check your connection and try again.');
  }
  throw new TicketError(fallback);
}

export async function fetchMyBookings(): Promise<Booking[]> {
  try {
    const { data, error } = await supabase
      .from('bookings')
      .select(
        'id, showtime_id, seats, total, payment_method, status, created_at, showtimes (starts_at, movies (id, title, color), cinemas (name), screens (name))',
      )
      .order('created_at', { ascending: false });
    if (error) ticketFail(error.message, 'Could not load your tickets. Please try again.');
    return (data as unknown as BookingRow[]).map(toBooking);
  } catch (e) {
    if (e instanceof TicketError) throw e;
    ticketFail(e instanceof Error ? e.message : String(e), 'Could not load your tickets. Please try again.');
  }
}

export async function cancelBookingRemote(bookingId: string): Promise<void> {
  try {
    const { error } = await supabase.rpc('cancel_booking', { p_booking_id: bookingId });
    if (error) {
      if (error.message.includes('already cancelled')) throw new TicketError('This booking is already cancelled.');
      ticketFail(error.message, 'Could not cancel the booking. Please try again.');
    }
  } catch (e) {
    if (e instanceof TicketError) throw e;
    ticketFail(e instanceof Error ? e.message : String(e), 'Could not cancel the booking. Please try again.');
  }
}
