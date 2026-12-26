import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Alert, ScrollView, StyleSheet, View } from 'react-native';
import { Text } from './ui/Text';
import { captureRef } from 'react-native-view-shot';
import * as Sharing from 'expo-sharing';
import * as Haptics from 'expo-haptics';
import { Share2 } from 'lucide-react-native';
import Sheet from './ui/Sheet';
import Button from './ui/Button';
import Chip from './ui/Chip';
import { makeStyles } from '../theme/ThemeContext';
import { fonts } from '../theme/typography';
import { availableCatalog, getLocalizedCountryName } from '../data/travelData';
import { jt } from '../localization/journey';
import { computeYearSummary, yearsWithTrips } from '../utils/stats';
import { Trip } from '../stores/types';
import Heading from './ui/Heading';

interface YearSummarySheetProps {
  visible: boolean;
  onClose: () => void;
  trips: Trip[];
  currentLang: 'tr' | 'en';
}

// The shared picture keeps its own colours, so it looks the same in either theme
const CARD = { petrol: '#0E6A6C', text: '#FFFFFF', muted: '#D3E8E5' };

const catalogEntry = (id: string) => availableCatalog.find((c: any) => c.id.toUpperCase() === id.toUpperCase());

export default function YearSummarySheet({ visible, onClose, trips, currentLang }: YearSummarySheetProps) {
  const styles = useStyles();
  const years = useMemo(() => yearsWithTrips(trips), [trips]);
  const [year, setYear] = useState<string | null>(null);
  const cardRef = useRef<View>(null);

  useEffect(() => {
    if (visible) setYear(years[0] ?? null);
  }, [visible, years]);

  const summary = useMemo(() => (year ? computeYearSummary(trips, year) : null), [trips, year]);

  const handleShare = async () => {
    try {
      if (!(await Sharing.isAvailableAsync())) {
        Alert.alert(jt('shareFailed', currentLang));
        return;
      }
      const uri = await captureRef(cardRef, { format: 'png', quality: 1 });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      await Sharing.shareAsync(uri, { mimeType: 'image/png', dialogTitle: `atls. ${year}` });
    } catch (err) {
      console.warn('[YearSummary] share failed:', err);
      Alert.alert(jt('shareFailed', currentLang));
    }
  };

  const flagIds = summary ? (summary.newCountryIds.length > 0 ? summary.newCountryIds : summary.countryIds).slice(0, 12) : [];
  const top = summary?.topCountryId ? catalogEntry(summary.topCountryId) : null;

  return (
    <Sheet visible={visible} onClose={onClose} maxHeight="94%">
      <Heading style={styles.title}>{jt('shareYear', currentLang)}</Heading>
      <ScrollView showsVerticalScrollIndicator={false}>
        {years.length > 1 && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.years}>
            {years.map((y) => (
              <Chip key={y} label={y} selected={y === year} onPress={() => setYear(y)} />
            ))}
          </ScrollView>
        )}

        {summary && (
          <View ref={cardRef} collapsable={false} style={styles.cardShadow}>
            <View style={styles.card}>
              <View style={styles.cardHeader}>
                <Text style={styles.logo}>
                  atls.
                </Text>
                <Text style={styles.cardEyebrow}>
                  {jt('yearInReview', currentLang)} {summary.year}
                </Text>
              </View>

              <View style={styles.hero}>
                <Text style={styles.heroNumber}>{summary.newCountryIds.length}</Text>
                <Text style={styles.heroLabel}>{jt('newCountries', currentLang)}</Text>
              </View>

              <View style={styles.flagRow}>
                {flagIds.map((id) => (
                  <Text key={id} style={styles.flag}>
                    {catalogEntry(id)?.flag ?? '🌍'}
                  </Text>
                ))}
              </View>

              <View style={styles.trio}>
                <View style={styles.trioItem}>
                  <Text style={styles.trioValue}>{summary.countryIds.length}</Text>
                  <Text style={styles.trioLabel}>{jt('countries', currentLang)}</Text>
                </View>
                <View style={styles.trioItem}>
                  <Text style={styles.trioValue}>{summary.tripCount}</Text>
                  <Text style={styles.trioLabel}>{jt('trips', currentLang)}</Text>
                </View>
                <View style={styles.trioItem}>
                  <Text style={styles.trioValue}>{summary.days > 0 ? summary.days : '—'}</Text>
                  <Text style={styles.trioLabel}>{jt('daysUnit', currentLang)}</Text>
                </View>
              </View>

              {top && (
                <Text style={styles.topLine}>
                  {top.flag} {getLocalizedCountryName(top, currentLang)}
                </Text>
              )}
            </View>
          </View>
        )}

        <Button
          label={jt('shareCard', currentLang)}
          onPress={handleShare}
          disabled={!summary}
          icon={(color) => <Share2 size={17} color={color} />}
          style={styles.shareBtn}
        />
      </ScrollView>
    </Sheet>
  );
}

const useStyles = makeStyles((colors) =>
  StyleSheet.create({
    title: { fontSize: 25, color: colors.text.primary, fontFamily: fonts.display, marginBottom: 14 },
    years: { gap: 8, paddingBottom: 14 },
    cardShadow: { borderRadius: 28, alignSelf: 'center', width: '100%' },
    card: { borderRadius: 28, backgroundColor: CARD.petrol, padding: 22, minHeight: 420, justifyContent: 'space-between', overflow: 'hidden' },
    cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    logo: { fontSize: 26, color: CARD.text, fontFamily: fonts.displayHeavy },
    cardEyebrow: { fontSize: 12, fontWeight: '800', color: CARD.text },
    hero: { alignItems: 'center', marginTop: 10 },
    heroNumber: { fontSize: 98, color: CARD.text, fontFamily: fonts.displayHeavy, lineHeight: 117 },
    heroLabel: { fontSize: 13, fontWeight: '800', color: CARD.muted },
    flagRow: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 6, marginVertical: 12 },
    flag: { fontSize: 28 },
    trio: { flexDirection: 'row', justifyContent: 'space-around', paddingTop: 14, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.14)' },
    trioItem: { alignItems: 'center' },
    trioValue: { fontSize: 29, color: CARD.text, fontFamily: fonts.display },
    trioLabel: { fontSize: 12, fontWeight: '800', color: CARD.muted, marginTop: 2 },
    topLine: { textAlign: 'center', fontSize: 14, fontWeight: '700', color: CARD.text, marginTop: 12 },
    shareBtn: { marginTop: 18, marginBottom: 8 },
  })
);
