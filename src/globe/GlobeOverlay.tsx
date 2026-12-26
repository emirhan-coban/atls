import React, { useMemo, useState } from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import { Text, TextInput } from '../components/ui/Text';
import Animated, { FadeIn, FadeInDown, FadeOut } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { Search, X } from 'lucide-react-native';
import { makeStyles, useTheme } from '../theme/ThemeContext';
import { availableCatalog } from '../data/travelData';
import { searchCountries, shortenName } from './countryNames';

import { tGlobeOverlay } from '../localization/screens/GlobeOverlay';
interface Props {
  lang: 'tr' | 'en';
  /** The field is opened from the search bar of the home sheet. */
  open: boolean;
  onClose: () => void;
  onPickCountry: (iso: string) => void;
}

/** Country search over the globe: picking a result flies there and opens the country. */
export default function GlobeOverlay({ lang, open, onClose, onPickCountry }: Props) {
  const { colors } = useTheme();
  const styles = useStyles();
  const [query, setQuery] = useState('');
  const results = useMemo(() => searchCountries(query, availableCatalog, 6), [query]);

  if (!open) return null;

  const close = () => {
    setQuery('');
    onClose();
  };

  return (
    <Animated.View entering={FadeInDown.duration(220)} style={styles.wrap} pointerEvents="box-none">
      <View style={styles.field}>
        <Search size={19} color={colors.text.secondary} />
        <TextInput
          accessibilityLabel={tGlobeOverlay('search_a_country', lang)}
          autoFocus
          value={query}
          onChangeText={setQuery}
          placeholder={tGlobeOverlay('search_a_country', lang)}
          placeholderTextColor={colors.text.faint}
          style={styles.input}
          returnKeyType="search"
          autoCorrect={false}
          onSubmitEditing={() => {
            if (!results.length) return;
            close();
            onPickCountry(results[0].id);
          }}
        />
        <TouchableOpacity accessibilityRole="button" accessibilityLabel={tGlobeOverlay('close_search', lang)} onPress={close} hitSlop={12}>
          <X size={19} color={colors.text.secondary} />
        </TouchableOpacity>
      </View>
      {results.length ? (
        <Animated.View entering={FadeIn.duration(150)} exiting={FadeOut.duration(120)} style={styles.results}>
          {results.map((c) => (
            <TouchableOpacity
              key={c.id}
              style={styles.result}
              onPress={() => {
                Haptics.selectionAsync();
                close();
                onPickCountry(c.id);
              }}
            >
              <Text style={styles.flag}>{c.flag}</Text>
              <Text style={styles.resultName} numberOfLines={1}>{shortenName(lang === 'tr' ? c.nameTr : c.name)}</Text>
            </TouchableOpacity>
          ))}
        </Animated.View>
      ) : null}
    </Animated.View>
  );
}

const useStyles = makeStyles((colors) => StyleSheet.create({
  wrap: { position: 'absolute', top: 4, left: 20, right: 20, zIndex: 20 },
  field: { flexDirection: 'row', alignItems: 'center', gap: 12, height: 52, borderRadius: 26, paddingHorizontal: 18, backgroundColor: colors.canvas.elevated, borderWidth: 1, borderColor: colors.accent.border },
  input: { flex: 1, color: colors.text.primary, fontSize: 16, padding: 0 },
  results: { marginTop: 8, borderRadius: 20, backgroundColor: colors.canvas.elevated, borderWidth: 1, borderColor: colors.glass.hairline, overflow: 'hidden' },
  result: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 18, minHeight: 48 },
  flag: { fontSize: 20 },
  resultName: { color: colors.text.primary, fontSize: 15, fontWeight: '500', flex: 1 },
}));
