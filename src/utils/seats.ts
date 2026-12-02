import { CinemaScreen, Seat, SeatCategory } from '../models/types';

export const SERVICE_FEE_PER_SEAT = 5;

export function categoryForRow(rowIndex: number): SeatCategory {
  if (rowIndex < 4) return 'standard';
  if (rowIndex < 7) return 'premium';
  return 'vip';
}

export function buildSeatMap(
  screen: Pick<CinemaScreen, 'rows' | 'seatsPerRow'>,
  prices: Record<SeatCategory, number>,
  bookedSeatIds: string[],
): Seat[][] {
  const booked = new Set(bookedSeatIds.map((id) => id.toUpperCase()));
  const rows: Seat[][] = [];
  for (let r = 0; r < screen.rows; r++) {
    const row = String.fromCharCode(65 + r);
    const category = categoryForRow(r);
    const seats: Seat[] = [];
    for (let n = 1; n <= screen.seatsPerRow; n++) {
      const id = `${row}${n}`;
      seats.push({
        id,
        row,
        number: n,
        category,
        price: prices[category],
        status: booked.has(id) ? 'booked' : 'available',
      });
    }
    rows.push(seats);
  }
  return rows;
}

export interface PriceLine {
  category: SeatCategory;
  seats: string[];
  price: number;
  amount: number;
}

export function priceLines(seats: Seat[]): PriceLine[] {
  const map = new Map<SeatCategory, PriceLine>();
  seats.forEach((s) => {
    const line = map.get(s.category) ?? { category: s.category, seats: [], price: s.price, amount: 0 };
    line.seats.push(s.id);
    line.amount += s.price;
    map.set(s.category, line);
  });
  return Array.from(map.values());
}

export function bookingTotal(seats: Seat[]): { subtotal: number; serviceFee: number; total: number } {
  const subtotal = seats.reduce((sum, s) => sum + s.price, 0);
  const serviceFee = seats.length * SERVICE_FEE_PER_SEAT;
  return { subtotal, serviceFee, total: subtotal + serviceFee };
}
