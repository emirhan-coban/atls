import { createT } from '../i18n';

/** Texts of CountryDetailModal (moved out of inline `lang === 'tr'` checks). */
const strings = {
  close: { tr: "Kapat", en: "Close" },
  residence: { tr: "İkamet edildi", en: "Residence" },
  visited: { tr: "Ziyaret edildi", en: "Visited" },
  in_wishlist: { tr: "Hedeflerde", en: "In wishlist" },
  visited_year: { tr: "Ziyaret Yılı", en: "Visited Year" },
  country_code: { tr: "Ülke Kodu", en: "Country code" },
  cultural_trivia: { tr: "Bunu biliyor muydun?", en: "Cultural trivia" },
  add_to_passport: { tr: "Pasaporta Ekle", en: "Add to Passport" },
  edit: { tr: "Düzenle", en: "Edit" },
  share_card: { tr: "Kartı Paylaş", en: "Share Card" },
};

export const tCountryDetailModal = createT(strings);
export const tCountryDetailModalStrings = strings;
