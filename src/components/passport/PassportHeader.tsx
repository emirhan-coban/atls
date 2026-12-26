import { View, TouchableOpacity } from 'react-native';
import * as Haptics from 'expo-haptics';
import { Pencil, Settings, Share } from 'lucide-react-native';
import { Text } from '../ui/Text';
import { tPassportScreen } from '../../localization/screens/PassportScreen';
import { getLevelProgress } from '../../data/levels';
import { PassportMiniMap } from './PassportMiniMap';
import { HERO, usePanelStyles } from './Panels.styles';
import type { PassportCtx } from './usePassportScreen';

/** "%4,1" in Turkish, "4.1%" in English. */
export function percentText(value: number, lang: 'tr' | 'en'): string {
  return lang === 'tr' ? `%${value.toLocaleString('tr-TR')}` : `${value.toLocaleString('en-US')}%`;
}

const MAP_TONES = { land: HERO.land, visited: HERO.text, lived: HERO.text, want: HERO.want };

/** One petrol card: whose passport it is, the world so far with the flag on the last country, four numbers and the level. */
export function PassportHeader({ ctx }: { ctx: PassportCtx }) {
  const { countries, currentLang, flagIso, handleShare, locationInfo, openAccount, profile, setIsEditProfileOpen, stats, t } = ctx;
  const styles = usePanelStyles();
  const lang = currentLang === 'tr' ? 'tr-TR' : 'en-US';
  const press = (fn: () => void) => () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    fn();
  };
  const buttons = [
    { key: 'share', Icon: Share, label: t.sharePassport, onPress: handleShare },
    { key: 'settings', Icon: Settings, label: tPassportScreen('settings', currentLang), onPress: press(openAccount) },
  ];
  const numbers = [
    { value: String(stats.countries), label: tPassportScreen('stat_countries', currentLang) },
    { value: String(stats.continents), label: tPassportScreen('stat_continents', currentLang) },
    stats.days > 0
      ? { value: stats.days.toLocaleString(lang), label: tPassportScreen('stat_days', currentLang) }
      : { value: String(stats.trips), label: tPassportScreen('stat_trips', currentLang) },
    { value: percentText(stats.percent, currentLang), label: tPassportScreen('stat_world', currentLang) },
  ];
  const level = getLevelProgress(stats.countries);
  const levelName = (l: { nameTr: string; nameEn: string }) => (currentLang === 'tr' ? l.nameTr : l.nameEn);
  return (
    <View style={styles.hero}>
      <View style={styles.heroTop}>
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel={tPassportScreen('edit_profile', currentLang)}
          onPress={press(() => setIsEditProfileOpen(true))}
          activeOpacity={0.8}
          style={styles.avatar}
        >
          <Text style={styles.avatarText} numberOfLines={1}>{profile.avatarInitials || profile.name.slice(0, 2)}</Text>
          <View style={styles.avatarEdit}>
            <Pencil size={11} color={HERO.card} />
          </View>
        </TouchableOpacity>
        <View style={styles.headerText}>
          <Text style={styles.headerName} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7} accessibilityRole="header">
            {profile.name}
          </Text>
          {locationInfo.text ? <Text style={styles.headerSub} numberOfLines={1}>{locationInfo.text}</Text> : null}
        </View>
        {buttons.map(({ key, Icon, label, onPress }) => (
          <TouchableOpacity key={key} accessibilityRole="button" accessibilityLabel={label} onPress={onPress} activeOpacity={0.7} style={styles.iconButton}>
            <Icon size={19} color={HERO.text} />
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.heroMap}>
        <PassportMiniMap countries={countries} tones={MAP_TONES} flagIso={flagIso} />
      </View>

      <View style={styles.numbers}>
        {numbers.map((n) => (
          <View key={n.label} style={styles.number} accessible accessibilityLabel={`${n.value} ${n.label}`}>
            <Text style={styles.numberValue} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.6}>{n.value}</Text>
            <Text style={styles.numberLabel} numberOfLines={1}>{n.label}</Text>
          </View>
        ))}
      </View>

      <View style={styles.level} accessible>
        <View style={styles.levelRow}>
          <Text style={styles.levelName} numberOfLines={1}>{levelName(level.current)}</Text>
          {level.next ? (
            <Text style={styles.levelNext} numberOfLines={1}>
              {tPassportScreen('next_level', currentLang, { n: level.remaining, level: levelName(level.next) })}
            </Text>
          ) : null}
        </View>
        <View style={styles.levelTrack}>
          <View style={[styles.levelFill, { width: `${Math.round(level.fraction * 100)}%` }]} />
        </View>
      </View>
    </View>
  );
}
