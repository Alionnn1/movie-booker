import { PaymentMethod } from '../models/types';
import { supabase } from './supabase';

export class BookingError extends Error {
  constructor(
    message: string,
    public seatTaken = false,
  ) {
    super(message);
  }
}

function networkOr(message: string | undefined, fallback: string): BookingError {
  const text = (message ?? '').toLowerCase();
  if (text.includes('fetch') || text.includes('network')) {
    return new BookingError('No internet connection. Check your connection and try again.');
  }
  return new BookingError(fallback);
}

export async function fetchBookedSeats(showtimeId: string): Promise<string[]> {
  try {
    const { data, error } = await supabase.from('booking_seats').select('seat_id').eq('showtime_id', showtimeId);
    if (error) throw networkOr(error.message, 'Could not load the seat map. Please try again.');
    return (data as { seat_id: string }[]).map((r) => r.seat_id);
  } catch (e) {
    if (e instanceof BookingError) throw e;
    throw networkOr(e instanceof Error ? e.message : String(e), 'Could not load the seat map. Please try again.');
  }
}

export async function createBooking(showtimeId: string, seats: string[], method: PaymentMethod): Promise<string> {
  let result;
  try {
    result = await supabase.rpc('create_booking', {
      p_showtime_id: showtimeId,
      p_seats: seats,
      p_payment_method: method,
    });
  } catch (e) {
    throw networkOr(e instanceof Error ? e.message : String(e), 'Payment failed. Please try again.');
  }
  if (result.error) {
    const message = result.error.message;
    if (message.includes('just booked by someone else')) throw new BookingError(message, true);
    if (message.includes('already started') || message.includes('at most 8') || message.includes('signed in')) {
      throw new BookingError(message);
    }
    throw networkOr(message, 'Payment failed. Please try again.');
  }
  return result.data as string;
}
