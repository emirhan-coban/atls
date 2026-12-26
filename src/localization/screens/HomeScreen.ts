import { createT } from '../i18n';

/** Texts of HomeScreen. */
const strings = {
  legend_visited: { tr: "{n} gittin", en: "{n} visited" },
  legend_lived: { tr: "{n} yaşadın", en: "{n} lived" },
  legend_want: { tr: "{n} istiyorsun", en: "{n} wishlist" },
  search_country: { tr: "Ülke ara", en: "Search a country" },
  add_country: { tr: "Ülke ekle", en: "Add a country" },
  secret_country: { tr: "Gizli Ülke", en: "Secret Country" },
  todays_is_waiting: { tr: "Bugünkü seni bekliyor", en: "Today's is waiting" },
  trip_to: { tr: "{country} gezisi", en: "Trip to {country}" },
  days_left: { tr: "{n} gün kaldı", en: "{n} days to go" },
  one_day_left: { tr: "{n} gün kaldı", en: "{n} day to go" },
  n_days: { tr: "{n} gün", en: "{n} days" },
  lived_3: { tr: "Burada yaşadın", en: "You lived here" },
  visited_3: { tr: "Gittin", en: "Visited" },
  first_country_line: { tr: "İlk ülken. Bayrağın burada başlıyor.", en: "Your first country. Your flag starts here." },
  first_on_continent_line: { tr: "{nth} ülken ve {continent} kıtasındaki ilk durağın.", en: "Your {nth} country and your first stop in {continent}." },
  nth_on_continent_line: { tr: "{nth} ülken, {continent} kıtasındaki {stop} durağın.", en: "Your {nth} country, your {stop} stop in {continent}." },
  make_your_postcard: { tr: "Kartpostalını yap", en: "Make your postcard" },
  add_a_photo_and_a_date: { tr: "Bir fotoğraf ve tarih ekle", en: "Add a photo and a date" },
  choose_photo: { tr: "Fotoğraf seç", en: "Choose a photo" },
  skip_for_now: { tr: "Şimdilik geç", en: "Skip for now" },
  add_date: { tr: "Tarih ekle", en: "Add a date" },
  edit_date: { tr: "Tarihi düzenle", en: "Edit the date" },
  done: { tr: "Tamam", en: "Done" },
  what_to_eat_what_to_explore: { tr: "Hangi ülkede ne yenir, ne gezilir?", en: "What to eat, what to explore?" },
  iconic_street_bites_secret_travel: { tr: "Ülke ülke lezzetler ve gezi ipuçları", en: "Dishes and travel tips, country by country" },
};

export const tHomeScreen = createT(strings);
export const tHomeScreenStrings = strings;
