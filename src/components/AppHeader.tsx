import React from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { User } from 'lucide-react-native';
import { Text } from './ui/Text';
import { fonts } from '../theme/typography';
import { makeStyles, useTheme } from '../theme/ThemeContext';
import { layout } from '../theme/spacing';
import { tAppHeader } from '../localization/screens/AppHeader';

interface AppHeaderProps {
  currentLang: 'tr' | 'en';
  /** Initials on the round button; a person icon stands in when there are none. */
  initials?: string;
  onOpenProfile?: () => void;
}

/** Wordmark and the way to the account, on Home and Explore (the passport has its own header). */
function AppHeader({ currentLang, initials, onOpenProfile }: AppHeaderProps) {
  const { colors } = useTheme();
  const styles = useStyles();
  return (
    <View style={styles.bar}>
      <Text style={styles.logo} accessibilityRole="header">atls.</Text>
      {onOpenProfile && (
        <TouchableOpacity
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            onOpenProfile();
          }}
          activeOpacity={0.75}
          style={styles.button}
          delayPressIn={0}
          accessibilityRole="button"
          accessibilityLabel={tAppHeader('profile_and_account', currentLang)}
        >
          {initials ? <Text style={styles.initials}>{initials}</Text> : <User size={18} color={colors.text.primary} />}
        </TouchableOpacity>
      )}
    </View>
  );
}

const useStyles = makeStyles((colors) => StyleSheet.create({
  bar: {
    height: 58,
    paddingHorizontal: layout.screen,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.canvas.base,
    zIndex: 90,
  },
  logo: { fontSize: 29, lineHeight: 36, color: colors.text.primary, letterSpacing: -0.8, fontFamily: fonts.display },
  button: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.canvas.surface,
    borderWidth: 1,
    borderColor: colors.glass.hairline,
    justifyContent: 'center',
    alignItems: 'center',
  },
  initials: { fontSize: 14, fontWeight: '700', color: colors.text.primary },
}));

export default React.memo(AppHeader);
