import { bookingTotal, buildSeatMap, categoryForRow, priceLines } from '../src/utils/seats';

const PRICES = { standard: 110, premium: 140, vip: 180 };

describe('seat map and booking price', () => {
  it('builds 8 rows of 10 seats with the right categories', () => {
    const rows = buildSeatMap({ rows: 8, seatsPerRow: 10 }, PRICES, []);
    expect(rows).toHaveLength(8);
    expect(rows[0]).toHaveLength(10);
    expect(rows[0][0].id).toBe('A1');
    expect(categoryForRow(3)).toBe('standard');
    expect(categoryForRow(4)).toBe('premium');
    expect(categoryForRow(7)).toBe('vip');
    expect(rows[7][9]).toMatchObject({ id: 'H10', category: 'vip', price: 180 });
  });

  it('marks seats that are already booked as taken', () => {
    const rows = buildSeatMap({ rows: 8, seatsPerRow: 10 }, PRICES, ['a1', 'F5']);
    expect(rows[0][0].status).toBe('booked');
    expect(rows[5][4].status).toBe('booked');
    expect(rows[0][1].status).toBe('available');
  });

  it('adds the seat prices and a 5 EGP service fee per seat', () => {
    const rows = buildSeatMap({ rows: 8, seatsPerRow: 10 }, PRICES, []);
    const chosen = [rows[0][1], rows[5][4], rows[7][2]];
    expect(bookingTotal(chosen)).toEqual({ subtotal: 430, serviceFee: 15, total: 445 });
    expect(priceLines(chosen).map((l) => l.category)).toEqual(['standard', 'premium', 'vip']);
  });

  it('costs nothing when no seat is chosen', () => {
    expect(bookingTotal([])).toEqual({ subtotal: 0, serviceFee: 0, total: 0 });
  });
});
