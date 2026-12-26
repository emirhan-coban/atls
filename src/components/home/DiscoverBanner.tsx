import { View, TouchableOpacity } from 'react-native';
import * as Haptics from 'expo-haptics';
import { ChevronRight, Utensils } from 'lucide-react-native';
import { Text } from '../ui/Text';
import { tHomeScreen } from '../../localization/screens/HomeScreen';
import type { HomeCtx } from './useHomeScreen';

export function DiscoverBanner({ ctx }: { ctx: HomeCtx }) {
  const { colors, currentLang, onNavigateToExplore, styles } = ctx;
  return (
    <TouchableOpacity
      onPress={() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        onNavigateToExplore?.();
      }}
      activeOpacity={0.85}
      style={styles.guideCard}
      accessibilityRole="button"
    >
      <Utensils size={22} color={colors.accent.base} />
      <View style={styles.guideBody}>
        <Text style={styles.guideTitle}>{tHomeScreen('what_to_eat_what_to_explore', currentLang)}</Text>
        <Text style={styles.guideSub}>{tHomeScreen('iconic_street_bites_secret_travel', currentLang)}</Text>
      </View>
      <ChevronRight size={18} color={colors.text.secondary} />
    </TouchableOpacity>
  );
}
