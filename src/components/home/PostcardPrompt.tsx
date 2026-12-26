import { useState } from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { Camera } from 'lucide-react-native';
import { Text } from '../ui/Text';
import Button from '../ui/Button';
import FlagMark from '../ui/FlagMark';
import PostcardArt from '../PostcardArt';
import TripEditorSheet from '../TripEditorSheet';
import { makeStyles, useTheme } from '../../theme/ThemeContext';
import { fonts } from '../../theme/typography';
import { getLocalizedCountryName, getLocalizedContinent } from '../../data/travelData';
import { tHomeScreen } from '../../localization/screens/HomeScreen';
import { useTripStore } from '../../stores/useTripStore';
import { buildPostcards, isMarked, ordinal, postcardDate } from '../../utils/postcards';
import { sortTripsNewestFirst } from '../../utils/passportStats';
import { MAX_PHOTOS_PER_TRIP, pickTripPhotos } from '../../utils/photos';
import type { HomeCtx } from './useHomeScreen';

/** Shown in the home sheet right after a country is marked: its place in the journey and a slot for the postcard photo. */
export function PostcardPrompt({ ctx, iso }: { ctx: HomeCtx; iso: string }) {
  const { closeCountry, countries, currentLang: lang } = ctx;
  const { colors } = useTheme();
  const styles = useStyles();
  const trips = useTripStore((s) => s.trips);
  const [busy, setBusy] = useState(false);
  const [dateOpen, setDateOpen] = useState(false);

  const country = countries.find((c) => c.id === iso);
  if (!country) return null;

  const marked = countries.filter(isMarked);
  const onContinent = marked.filter((c) => c.continent === country.continent).length;
  const values = {
    nth: ordinal(marked.length, lang),
    stop: ordinal(onContinent, lang),
    continent: getLocalizedContinent(country, lang),
  };
  const line = tHomeScreen(marked.length === 1 ? 'first_country_line' : onContinent === 1 ? 'first_on_continent_line' : 'nth_on_continent_line', lang, values);
  const card = buildPostcards([country], trips)[0];
  const trip = sortTripsNewestFirst(trips.filter((t) => t.countryId === iso))[0];
  const date = card ? [postcardDate(card, lang), card.days ? tHomeScreen('n_days', lang, { n: card.days }) : ''].filter(Boolean).join(', ') : '';

  const addPhoto = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const [name] = await pickTripPhotos(1);
      if (!name) return;
      const store = useTripStore.getState();
      // the trip may have been created or changed while the picker was open
      const current = sortTripsNewestFirst(store.getTripsForCountry(iso))[0];
      if (current) await store.updateTrip(current.id, { photos: [name, ...(current.photos ?? [])].slice(0, MAX_PHOTOS_PER_TRIP) });
      else await store.addTrip({ countryId: iso, year: String(country.visitedYear || country.year || new Date().getFullYear()), photos: [name] });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (err) {
      console.warn('[Home] postcard photo failed:', err);
    } finally {
      setBusy(false);
    }
  };

  return (
    <View>
      <Text style={styles.title} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.6} accessibilityRole="header">
        {getLocalizedCountryName(country, lang)}
      </Text>
      <Text style={styles.line}>{line}</Text>

      {card?.photo ? (
        <View style={styles.card}>
          <PostcardArt iso={iso} photo={card.photo} style={styles.photo} />
          <View style={styles.cardBody}>
            <Text style={styles.cardName} numberOfLines={2}>{getLocalizedCountryName(country, lang)}</Text>
            <TouchableOpacity onPress={() => setDateOpen(true)} hitSlop={8} accessibilityRole="button">
              <Text style={[styles.cardDate, !date && styles.link]}>{date || tHomeScreen('add_date', lang)}</Text>
            </TouchableOpacity>
            <View style={styles.cardFlag}><FlagMark size={26} /></View>
          </View>
        </View>
      ) : (
        <TouchableOpacity onPress={addPhoto} activeOpacity={0.8} style={styles.slot} accessibilityRole="button">
          <Camera size={22} color={colors.accent.base} />
          <View style={styles.slotBody}>
            <Text style={styles.slotTitle}>{tHomeScreen('make_your_postcard', lang)}</Text>
            <Text style={styles.slotSub}>{tHomeScreen('add_a_photo_and_a_date', lang)}</Text>
          </View>
        </TouchableOpacity>
      )}

      {card?.photo ? (
        <>
          <Button label={tHomeScreen('done', lang)} onPress={closeCountry} />
          <Button variant="ghost" size="md" label={tHomeScreen('edit_date', lang)} onPress={() => setDateOpen(true)} style={styles.skip} />
        </>
      ) : (
        <>
          <Button label={tHomeScreen('choose_photo', lang)} onPress={addPhoto} loading={busy} />
          <TouchableOpacity onPress={closeCountry} style={styles.skip} accessibilityRole="button">
            <Text style={styles.skipText}>{tHomeScreen('skip_for_now', lang)}</Text>
          </TouchableOpacity>
        </>
      )}
      <TripEditorSheet visible={dateOpen} onClose={() => setDateOpen(false)} currentLang={lang} countryId={iso} trip={trip ?? null} />
    </View>
  );
}

const useStyles = makeStyles((colors) => StyleSheet.create({
  title: { fontFamily: fonts.display, fontSize: 34, lineHeight: 41, color: colors.text.primary },
  line: { fontSize: 15, lineHeight: 21, color: colors.text.secondary, marginTop: 2, marginBottom: 18 },
  slot: { flexDirection: 'row', alignItems: 'center', gap: 16, padding: 18, marginBottom: 14, borderRadius: 18, borderWidth: 1.5, borderStyle: 'dashed', borderColor: colors.accent.border },
  slotBody: { flex: 1 },
  slotTitle: { fontSize: 16, fontWeight: '700', color: colors.text.primary },
  slotSub: { fontSize: 13, color: colors.text.secondary, marginTop: 2 },
  card: { flexDirection: 'row', height: 128, marginBottom: 16, padding: 8, borderRadius: 18, backgroundColor: colors.canvas.surface, borderWidth: 1, borderColor: colors.glass.hairline },
  photo: { width: '50%', borderRadius: 12 },
  cardBody: { flex: 1, paddingHorizontal: 14, paddingVertical: 8 },
  cardName: { fontFamily: fonts.display, fontSize: 18, lineHeight: 23, color: colors.text.primary },
  cardDate: { fontSize: 13, color: colors.text.secondary, marginTop: 3 },
  cardFlag: { position: 'absolute', right: 10, bottom: 6 },
  link: { color: colors.accent.base, fontWeight: '700' },
  skip: { minHeight: 48, alignItems: 'center', justifyContent: 'center' },
  skipText: { fontSize: 15, fontWeight: '500', color: colors.text.secondary },
}));
