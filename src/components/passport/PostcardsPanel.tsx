import { TouchableOpacity, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import EmptyState from '../EmptyState';
import PostcardArt from '../PostcardArt';
import FlagMark from '../ui/FlagMark';
import { Text } from '../ui/Text';
import { getLocalizedCountryName } from '../../data/travelData';
import { tPassportScreen } from '../../localization/screens/PassportScreen';
import { postcardDate } from '../../utils/postcards';
import { usePanelStyles } from './Panels.styles';
import type { PassportCtx } from './usePassportScreen';

// each card lies a little differently, like a pile on a table
const TILT = ['-1.1deg', '0.9deg', '-0.6deg', '1.2deg'];

/** Postcards tab: one card per visited or lived country, newest journey on top. */
export function PostcardsPanel({ ctx }: { ctx: PassportCtx }) {
  const { currentLang, onOpenAddModal, onSelectCountry, postcards, t } = ctx;
  const styles = usePanelStyles();
  if (postcards.length === 0) {
    return <EmptyState type="passport" title={t.emptyPassportTitle} description={t.emptyPassportDesc} actionLabel={t.emptyPassportBtn} onAction={onOpenAddModal} />;
  }
  return (
    <View style={styles.pile}>
      {postcards.map((card, i) => {
        const name = getLocalizedCountryName(card.country, currentLang);
        const date = postcardDate(card, currentLang);
        const line = card.lived
          ? tPassportScreen('you_lived_here', currentLang)
          : [date, card.days ? tPassportScreen('trip_days', currentLang, { n: card.days }) : ''].filter(Boolean).join(', ');
        return (
          <TouchableOpacity
            key={card.iso}
            accessibilityRole="button"
            accessibilityLabel={[name, line].filter(Boolean).join(', ')}
            activeOpacity={0.9}
            onPress={() => {
              Haptics.selectionAsync();
              onSelectCountry?.(card.iso);
            }}
            style={[styles.postcard, i > 0 && styles.postcardOver, { transform: [{ rotate: TILT[i % TILT.length] }] }]}
          >
            <PostcardArt iso={card.iso} photo={card.photo} lived={card.lived} style={styles.postcardArt} />
            <View style={styles.postcardBody}>
              <Text style={styles.postcardName} numberOfLines={2} adjustsFontSizeToFit minimumFontScale={0.75}>{name}</Text>
              {line ? <Text style={styles.postcardLine}>{line}</Text> : null}
              <View style={styles.postcardFlag}><FlagMark size={34} /></View>
            </View>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}
