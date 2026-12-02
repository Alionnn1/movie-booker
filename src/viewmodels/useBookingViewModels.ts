import { useCallback, useMemo, useState } from 'react';
import { router } from 'expo-router';
import { useBooking } from '../context/BookingContext';
import { PaymentMethod, Seat } from '../models/types';
import { fetchBookedSeats } from '../services/bookingApi';
import { fetchShowtime, ShowtimeItem } from '../services/cinemaCatalog';
import { bookingTotal, buildSeatMap, priceLines } from '../utils/seats';
import {
  formatCardNumber,
  formatExpiry,
  isCardNumber,
  isCvv,
  isExpiry,
  minLength,
  onlyDigits,
} from '../utils/validation';
import { useLoad } from './useLoad';

export const MAX_SEATS = 8;

export function toggleSeatSelection(
  selected: string[],
  seat: Seat,
  max: number = MAX_SEATS,
): { selected: string[]; notice: string | null } {
  if (seat.status === 'booked') return { selected, notice: 'This seat is already taken.' };
  if (selected.includes(seat.id)) return { selected: selected.filter((id) => id !== seat.id), notice: null };
  if (selected.length >= max) return { selected, notice: `You can book up to ${max} seats at a time.` };
  return { selected: [...selected, seat.id], notice: null };
}

export function useSeatSelectionViewModel(showtimeId: string | undefined) {
  const { setDraft } = useBooking();

  const load = useCallback(async () => {
    if (!showtimeId) return { item: null, booked: [] as string[] };
    const [item, booked] = await Promise.all([fetchShowtime(showtimeId), fetchBookedSeats(showtimeId)]);
    return { item, booked };
  }, [showtimeId]);
  const { data, status, error, retry } = useLoad(load, { item: null as ShowtimeItem | null, booked: [] as string[] });
  const item = data.item;

  const rows: Seat[][] = useMemo(
    () => (item ? buildSeatMap(item.screen, item.showtime.prices, data.booked) : []),
    [item, data.booked],
  );
  const [selected, setSelected] = useState<string[]>([]);
  const [notice, setNotice] = useState<string | null>(null);

  const toggleSeat = useCallback(
    (seat: Seat) => {
      const next = toggleSeatSelection(selected, seat);
      setSelected(next.selected);
      setNotice(next.notice);
    },
    [selected],
  );

  const selectedSeats = useMemo(() => rows.flat().filter((s) => selected.includes(s.id)), [rows, selected]);
  const { subtotal } = bookingTotal(selectedSeats);

  const continueToSummary = useCallback(() => {
    if (!item || selectedSeats.length === 0) return;
    setDraft(item, selectedSeats);
    router.push('/summary');
  }, [item, selectedSeats, setDraft]);

  const refresh = useCallback(() => {
    setSelected([]);
    setNotice(null);
    retry();
  }, [retry]);

  return {
    showtime: item?.showtime,
    movie: item?.movie,
    cinema: item?.cinema,
    screen: item?.screen,
    rows,
    selected,
    selectedSeats,
    subtotal,
    notice,
    toggleSeat,
    canContinue: selected.length > 0,
    continueToSummary,
    categoryPrices: item?.showtime.prices,
    status,
    error,
    retry: refresh,
  };
}

export function useSummaryViewModel() {
  const { draft } = useBooking();
  const item = draft?.item;
  const lines = useMemo(() => (draft ? priceLines(draft.seats) : []), [draft]);
  const { serviceFee, total } = bookingTotal(draft?.seats ?? []);

  return {
    draft: draft ? { seats: draft.seats.map((s) => s.id) } : null,
    showtime: item?.showtime,
    movie: item?.movie,
    cinema: item?.cinema,
    screen: item?.screen,
    lines,
    serviceFee,
    total,
  };
}

export interface CardForm {
  number: string;
  name: string;
  expiry: string;
  cvv: string;
}

export function validateCard(card: CardForm): Partial<Record<keyof CardForm, string>> {
  const errors: Partial<Record<keyof CardForm, string>> = {};
  if (!isCardNumber(card.number)) errors.number = 'Enter the 16-digit card number.';
  if (!minLength(card.name.trim(), 2)) errors.name = 'Enter the name on the card.';
  if (!isExpiry(card.expiry)) errors.expiry = 'Use MM/YY (not expired).';
  if (!isCvv(card.cvv)) errors.cvv = '3 or 4 digits.';
  return errors;
}

export function usePaymentViewModel() {
  const { confirmBooking, draft } = useBooking();
  const summary = useSummaryViewModel();
  const [method, setMethod] = useState<PaymentMethod>('card');
  const [card, setCard] = useState<CardForm>({ number: '', name: '', expiry: '', cvv: '' });
  const [errors, setErrors] = useState<Partial<Record<keyof CardForm, string>>>({});
  const [busy, setBusy] = useState(false);
  const [payError, setPayError] = useState<string | null>(null);
  const [seatTaken, setSeatTaken] = useState(false);

  const setField = useCallback((key: keyof CardForm, raw: string) => {
    const value =
      key === 'number'
        ? formatCardNumber(raw)
        : key === 'expiry'
          ? formatExpiry(raw)
          : key === 'cvv'
            ? onlyDigits(raw).slice(0, 4)
            : raw;
    setCard((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  }, []);

  const pay = useCallback(async () => {
    if (busy) return;
    if (method === 'card') {
      const next = validateCard(card);
      setErrors(next);
      if (Object.keys(next).length > 0) return;
    }
    setBusy(true);
    setPayError(null);
    const result = await confirmBooking(method);
    setBusy(false);
    if (result.ok) {
      router.replace('/confirmation');
    } else {
      setPayError(result.error);
      setSeatTaken(result.seatTaken);
    }
  }, [busy, method, card, confirmBooking]);

  const backToSeats = useCallback(() => {
    if (draft) router.replace({ pathname: '/seats/[showtimeId]', params: { showtimeId: draft.item.showtime.id } });
  }, [draft]);

  return { ...summary, method, setMethod, card, setField, errors, pay, busy, payError, seatTaken, backToSeats };
}
