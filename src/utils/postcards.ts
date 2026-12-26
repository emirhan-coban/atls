/** Postcards: one per visited or lived country, built from its trips. Pure, so the screens only lay them out. */
import type { Country, Trip } from '../stores/types';

export interface Postcard {
  iso: string;
  country: Country;
  /** File name of the first photo of the newest trip that has one, or null: the card then shows the outline. */
  photo: string | null;
  year: number | null;
  month: number | null;
  days: number | null;
  lived: boolean;
}

export const isMarked = (c: Pick<Country, 'status'>) => c.status === 'visited' || c.status === 'lived';

const when = (t: Pick<Trip, 'year' | 'month'>) => Number(t.year || 0) * 100 + Number(t.month || 0);
const newestFirst = (a: Trip, b: Trip) => when(b) - when(a) || b.createdAt.localeCompare(a.createdAt);

/**
 * The country marked last, where the flag stands. Countries carry no timestamp, so the creation time of a country's
 * first trip is used; on a tie the store order decides (it keeps the newest first).
 */
export function newestMarkedIso(countries: Country[], trips: Trip[]): string | null {
  const first = new Map<string, string>();
  for (const t of trips) {
    const seen = first.get(t.countryId);
    if (seen === undefined || t.createdAt < seen) first.set(t.countryId, t.createdAt);
  }
  let best: string | null = null;
  let bestAt = '';
  for (const c of countries) {
    if (!isMarked(c)) continue;
    const at = first.get(c.id) ?? '';
    if (best === null || at > bestAt) {
      best = c.id;
      bestAt = at;
    }
  }
  return best;
}

/** Newest journey first; countries without any date go last. */
export function buildPostcards(countries: Country[], trips: Trip[]): Postcard[] {
  const byCountry = new Map<string, Trip[]>();
  for (const t of trips) byCountry.set(t.countryId, [...(byCountry.get(t.countryId) ?? []), t]);

  const cards = countries.filter(isMarked).map((country): Postcard => {
    const own = (byCountry.get(country.id) ?? []).sort(newestFirst);
    const latest = own[0];
    return {
      iso: country.id,
      country,
      photo: own.find((t) => t.photos?.length)?.photos?.[0] ?? null,
      year: Number(latest?.year || country.visitedYear || country.year) || null,
      month: Number(latest ? latest.month : country.visitedMonth || country.month) || null,
      days: latest?.days && latest.days > 0 ? latest.days : null,
      lived: country.status === 'lived',
    };
  });
  const key = (p: Postcard) => (p.year ?? 0) * 100 + (p.month ?? 0);
  return cards.map((card, i) => ({ card, i })).sort((a, b) => key(b.card) - key(a.card) || a.i - b.i).map((x) => x.card);
}

/** "Mayıs 2026", "2026" or an empty string. */
export function postcardDate(p: Pick<Postcard, 'year' | 'month'>, lang: 'tr' | 'en'): string {
  if (!p.year) return '';
  if (!p.month) return String(p.year);
  return new Date(p.year, p.month - 1, 1).toLocaleDateString(lang === 'tr' ? 'tr-TR' : 'en-US', { month: 'long', year: 'numeric' });
}

/** "9." in Turkish, "9th" in English. */
export function ordinal(n: number, lang: 'tr' | 'en'): string {
  if (lang === 'tr') return `${n}.`;
  const tens = n % 100;
  const suffix = tens >= 11 && tens <= 13 ? 'th' : (['th', 'st', 'nd', 'rd'][n % 10] ?? 'th');
  return `${n}${suffix}`;
}
