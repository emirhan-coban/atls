import { StyleSheet, View } from 'react-native';
import Animated, { FadeIn, useAnimatedStyle, type SharedValue } from 'react-native-reanimated';
import { Text } from '../components/ui/Text';
import { makeStyles } from '../theme/ThemeContext';
import { tHomeScreen } from '../localization/screens/HomeScreen';

interface Props {
  visited: number;
  lived: number;
  want: number;
  lang: 'tr' | 'en';
  /** Height of the resting sheet: the row sits just above it and fades as the sheet rises. */
  bottom: number;
  sheetVisible: SharedValue<number>;
}

/** What the colours on the globe mean, with the counts. */
export default function GlobeLegend({ visited, lived, want, lang, bottom, sheetVisible }: Props) {
  const styles = useStyles();
  const fade = useAnimatedStyle(() => ({ opacity: Math.max(0, 1 - Math.max(0, sheetVisible.value - bottom) / 60) }));
  return (
    <Animated.View entering={FadeIn.duration(500)} pointerEvents="none" style={[styles.wrap, { bottom: bottom + 14 }]}>
      <Animated.View style={[styles.row, fade]}>
        <View style={styles.item}><View style={[styles.dot, styles.visited]} /><Text style={styles.text}>{tHomeScreen('legend_visited', lang, { n: visited })}</Text></View>
        <View style={styles.item}><View style={[styles.dot, styles.lived]} /><Text style={styles.text}>{tHomeScreen('legend_lived', lang, { n: lived })}</Text></View>
        <View style={styles.item}><View style={[styles.dot, styles.want]} /><Text style={styles.text}>{tHomeScreen('legend_want', lang, { n: want })}</Text></View>
      </Animated.View>
    </Animated.View>
  );
}

const useStyles = makeStyles((colors) => StyleSheet.create({
  wrap: { position: 'absolute', left: 0, right: 0 },
  row: { flexDirection: 'row', justifyContent: 'center', gap: 20 },
  item: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  dot: { width: 10, height: 10, borderRadius: 5 },
  visited: { backgroundColor: colors.map.visited },
  lived: { backgroundColor: colors.map.lived },
  want: { backgroundColor: colors.map.want, borderWidth: 1.5, borderColor: colors.map.wantEdge },
  text: { fontSize: 13, fontWeight: '500', color: colors.text.primary },
}));
