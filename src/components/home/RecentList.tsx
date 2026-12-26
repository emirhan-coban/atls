import { View, TouchableOpacity } from 'react-native';
import * as Haptics from 'expo-haptics';
import { Plus } from 'lucide-react-native';
import { Text } from '../ui/Text';
import PostcardArt from '../PostcardArt';
import { getLocalizedCountryName } from '../../data/travelData';
import { tHomeScreen } from '../../localization/screens/HomeScreen';
import { postcardDate } from '../../utils/postcards';
import type { HomeCtx } from './useHomeScreen';

/** The latest journeys as small postcards: picture, country, length and date. */
export function RecentList({ ctx }: { ctx: HomeCtx }) {
  const { colors, currentLang, onNavigateToPassport, onOpenAddModal, onOpenJourney, onSelectCountry, recent, styles, t } = ctx;
  if (recent.length === 0) {
    return (
      <TouchableOpacity onPress={onOpenAddModal} activeOpacity={0.8} style={styles.emptyRecentCard} accessibilityRole="button">
        <Plus size={20} color={colors.accent.base} strokeWidth={2.4} />
        <Text style={styles.emptyRecentText}>{t.emptyMapHint}</Text>
      </TouchableOpacity>
    );
  }
  return (
    <View style={styles.recentList}>
      {recent.map((card) => {
        const name = getLocalizedCountryName(card.country, currentLang);
        const meta = card.lived ? tHomeScreen('lived_3', currentLang) : card.days ? tHomeScreen('n_days', currentLang, { n: card.days }) : tHomeScreen('visited_3', currentLang);
        const date = postcardDate(card, currentLang);
        return (
          <TouchableOpacity
            key={card.iso}
            style={styles.recentRow}
            activeOpacity={0.7}
            onPress={() => {
              Haptics.selectionAsync();
              onSelectCountry(card.iso);
            }}
            accessibilityRole="button"
            accessibilityLabel={[name, meta, date].filter(Boolean).join(', ')}
          >
            <PostcardArt iso={card.iso} photo={card.photo} lived={card.lived} style={styles.recentArt} />
            <View style={styles.recentBody}>
              <Text style={styles.recentName} numberOfLines={1}>{name}</Text>
              <Text style={styles.recentMeta} numberOfLines={1}>{meta}</Text>
            </View>
            {date ? <Text style={styles.recentDate}>{date}</Text> : null}
          </TouchableOpacity>
        );
      })}
      <TouchableOpacity onPress={onOpenJourney ?? onNavigateToPassport} style={styles.viewAll} accessibilityRole="button">
        <Text style={styles.viewAllText}>{t.viewAll}</Text>
      </TouchableOpacity>
    </View>
  );
}
