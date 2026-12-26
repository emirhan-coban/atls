import { useMemo } from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import { Text } from '../ui/Text';
import * as Haptics from 'expo-haptics';
import { makeStyles } from '../../theme/ThemeContext';
import { fonts } from '../../theme/typography';
import { availableCatalog, getLocalizedCountryName } from '../../data/travelData';
import { useGameStore } from '../../stores/useGameStore';
import { usePlanStore } from '../../stores/usePlanStore';
import { gameProps, tripProps } from '../../widgets/widgetData';
import { tHomeScreen } from '../../localization/screens/HomeScreen';
import type { HomeCtx } from './useHomeScreen';

const useStyles = makeStyles((colors) => StyleSheet.create({
  row: { flexDirection: 'row', gap: 10, marginTop: 14 },
  tile: { flex: 1, minHeight: 92, borderRadius: 18, paddingHorizontal: 16, paddingVertical: 14, backgroundColor: colors.glass.fill },
  eyebrow: { fontSize: 13, color: colors.text.secondary },
  headline: { fontFamily: fonts.display, fontSize: 17, lineHeight: 22, color: colors.text.primary, marginTop: 3 },
  sub: { fontSize: 12, color: colors.text.secondary, marginTop: 3 },
}));

/**
 * "Today" strip of the home sheet: the Secret Country result and the countdown to the next trip.
 * The texts come from the same pure functions as the widgets, so app and widgets always agree.
 */
export function TodayStrip({ ctx }: { ctx: HomeCtx }) {
  const { currentLang, countries, onOpenGame, onOpenPlanner, visitedCount } = ctx;
  const styles = useStyles();
  const days = useGameStore((s) => s.days);
  const stats = useGameStore((s) => s.stats);
  const plans = usePlanStore((s) => s.plans);

  const { game, trip } = useMemo(() => {
    const now = new Date();
    return {
      game: gameProps({ days, stats, lang: currentLang, visitedCount }, now),
      trip: tripProps(
        {
          plans,
          lang: currentLang,
          place: (id) => ({
            name: getLocalizedCountryName(id, currentLang),
            flag: availableCatalog.find((c: any) => c.id.toUpperCase() === id.toUpperCase())?.flag ?? '',
          }),
          wishlist: countries.filter((c) => c.status === 'want').map((c) => c.id),
        },
        now
      ),
    };
  }, [days, stats, plans, currentLang, visitedCount, countries]);

  const press = (fn?: () => void) => () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    fn?.();
  };

  const gameHeadline = game.state === 'unplayed' ? tHomeScreen('todays_is_waiting', currentLang) : game.state === 'risk' ? game.cta : game.headline;
  const gameSub = game.score ? `${game.score} · ${game.sub}` : game.state === 'risk' ? game.headline : game.streak > 0 ? game.sub : '';
  const tripTitle = trip.kind === 'empty' ? trip.eyebrow : tHomeScreen('trip_to', currentLang, { country: trip.country });
  const tripHeadline = trip.kind === 'upcoming' ? tHomeScreen(trip.days === 1 ? 'one_day_left' : 'days_left', currentLang, { n: trip.days }) : trip.headline;
  const tripSub = trip.kind === 'empty' ? trip.suggestionLine || trip.cta : '';

  const tile = (key: string, title: string, headline: string, sub: string, onPress: () => void) => (
    <TouchableOpacity
      key={key}
      accessibilityRole="button"
      accessibilityLabel={[title, headline, sub].filter(Boolean).join('. ')}
      onPress={press(onPress)}
      activeOpacity={0.85}
      style={styles.tile}
    >
      <Text style={styles.eyebrow} numberOfLines={1}>{title}</Text>
      <Text style={styles.headline} numberOfLines={2}>{headline}</Text>
      {sub ? <Text style={styles.sub} numberOfLines={2}>{sub}</Text> : null}
    </TouchableOpacity>
  );

  return (
    <View style={styles.row}>
      {onOpenGame ? tile('game', tHomeScreen('secret_country', currentLang), gameHeadline, gameSub, onOpenGame) : null}
      {onOpenPlanner ? tile('trip', tripTitle, tripHeadline, tripSub, onOpenPlanner) : null}
    </View>
  );
}
