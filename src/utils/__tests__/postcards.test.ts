import { buildPostcards, newestMarkedIso, ordinal, postcardDate } from '../postcards';
import type { Country, Trip } from '../../stores/types';

const country = (id: string, status: Country['status'] = 'visited', extra: Partial<Country> = {}): Country =>
  ({ id, name: id, nameTr: id, continent: 'Europe', continentTr: 'Avrupa', flag: '', status, ...extra }) as Country;
const trip = (countryId: string, createdAt: string, extra: Partial<Trip> = {}): Trip => ({
  id: `${countryId}-${createdAt}`, countryId, year: '2024', month: null, cities: [], type: 'leisure', createdAt, updatedAt: createdAt, ...extra,
});

describe('newestMarkedIso', () => {
  it('is null without a marked country', () => {
    expect(newestMarkedIso([], [])).toBeNull();
    expect(newestMarkedIso([country('NO', 'want')], [])).toBeNull();
  });
  it('picks the country whose first trip was created last, not the one with the newest extra trip', () => {
    const trips = [trip('IT', '2026-01-01'), trip('EG', '2026-02-01'), trip('IT', '2026-03-01')];
    expect(newestMarkedIso([country('IT'), country('EG')], trips)).toBe('EG');
  });
  it('falls back to the store order on a tie', () => {
    expect(newestMarkedIso([country('NO', 'want'), country('GR'), country('IT')], [trip('IT', '2026-01-01'), trip('GR', '2026-01-01')])).toBe('GR');
  });
});

describe('buildPostcards', () => {
  it('makes one card per marked country, newest journey first, undated last', () => {
    const cards = buildPostcards(
      [country('XX'), country('GR'), country('TR', 'lived'), country('NO', 'want'), country('IT')],
      [trip('GR', '2026-01-01', { year: '2024', month: '08', days: 9 }), trip('IT', '2026-01-01', { year: '2026', month: '05' }), trip('TR', '2026-01-01', { year: '2025' })]
    );
    expect(cards.map((c) => c.iso)).toEqual(['IT', 'TR', 'GR', 'XX']);
    expect(cards[1].lived).toBe(true);
    expect(cards[2]).toMatchObject({ year: 2024, month: 8, days: 9, photo: null });
    expect(cards[3]).toMatchObject({ year: null, month: null, days: null });
  });
  it('dates the card by the newest trip but keeps an older photo', () => {
    const [card] = buildPostcards(
      [country('IT')],
      [trip('IT', '2025-01-01', { year: '2023', photos: ['a.jpg', 'b.jpg'] }), trip('IT', '2025-01-02', { year: '2026', photos: [] })]
    );
    expect(card).toMatchObject({ year: 2026, photo: 'a.jpg' });
  });
  it('uses the date of the country when there is no trip', () => {
    const [card] = buildPostcards([country('IT', 'visited', { visitedYear: '2020', visitedMonth: '03' })], []);
    expect(card).toMatchObject({ year: 2020, month: 3 });
  });
});

describe('texts', () => {
  it('formats dates', () => {
    expect(postcardDate({ year: 2026, month: 5 }, 'en')).toBe('May 2026');
    expect(postcardDate({ year: 2026, month: null }, 'tr')).toBe('2026');
    expect(postcardDate({ year: null, month: 5 }, 'tr')).toBe('');
  });
  it('writes ordinals', () => {
    expect([1, 2, 3, 4, 11, 12, 13, 21, 112].map((n) => ordinal(n, 'en'))).toEqual(['1st', '2nd', '3rd', '4th', '11th', '12th', '13th', '21st', '112th']);
    expect(ordinal(9, 'tr')).toBe('9.');
  });
});
