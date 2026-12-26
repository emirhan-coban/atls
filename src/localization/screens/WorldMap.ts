import { createT } from '../i18n';

/** Texts of WorldMap (moved out of inline `lang === 'tr'` checks). */
const strings = {
  lived: { tr: "Yaşanan", en: "Lived" },
  wishlist: { tr: "Hedef", en: "Wishlist" },
  visited: { tr: "Gezilen", en: "Visited" },
  unexplored: { tr: "Keşfedilmedi", en: "Unexplored" },
  loading_map: { tr: "Harita yükleniyor…", en: "Loading map…" },
  world_map: { tr: "Dünya haritası", en: "World map" },
  marked_countries: { tr: "{length} işaretli ülke", en: "{length} marked countries" },
};

export const tWorldMap = createT(strings);
export const tWorldMapStrings = strings;
