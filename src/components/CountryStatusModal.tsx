import MonthYearPicker from './ui/MonthYearPicker';
import Sheet from './ui/Sheet';
import Button from './ui/Button';
import { makeStyles, useTheme } from '../theme/ThemeContext';
import React, { useState, useEffect } from 'react';
import { View, StyleSheet, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { Text, TextInput } from './ui/Text';
import * as Haptics from 'expo-haptics';
import {
  X,
  Check,
  Sparkles,
  Trash2,
  Calendar,
  FileText,
  Plane,
  Home,
  Target,
  } from 'lucide-react-native';
import { getLocalizedCountryName, MONTHS } from '../data/travelData';
import { Country } from '../stores/types';

import { tCountryStatusModal } from '../localization/screens/CountryStatusModal';
interface CountryStatusModalProps {
  isOpen: boolean;
  onClose: () => void;
  country: Country | null;
  onUpdateCountry: (country: any) => void;
  onRemoveCountry: (countryId: string) => void;
  t: Record<string, any>;
  currentLang: 'tr' | 'en';
}

export default function CountryStatusModal({
  isOpen,
  onClose,
  country,
  onUpdateCountry,
  onRemoveCountry,
  t,
  currentLang,
}: CountryStatusModalProps) {
  const { colors } = useTheme();
  const styles = useStyles();
  const [selectedStatus, setSelectedStatus] = useState<string>('visited');
  const [year, setYear] = useState('');
  const [selectedMonth, setSelectedMonth] = useState(String(new Date().getMonth() + 1).padStart(2, '0'));
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (isOpen && country) {
      // If currently want, default recommendation is to convert to 'visited'
      setSelectedStatus(country.status === 'want' ? 'visited' : country.status);
      setYear(country.year || country.visitedYear || new Date().getFullYear().toString());
      setSelectedMonth(country.month || country.visitedMonth || String(new Date().getMonth() + 1).padStart(2, '0'));
      setNotes(country.notes || '');
    }
  }, [isOpen, country]);

  if (!country) return null;

  const countryName = getLocalizedCountryName(country, currentLang);
  const wasWishlist = country.status === 'want';
  const isConverting = wasWishlist && selectedStatus !== 'want';

  const handleStatusChange = (status: string) => {
    Haptics.selectionAsync();
    setSelectedStatus(status);
  };

  const handleSave = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    const isWant = selectedStatus === 'want';
    const finalYear = isWant ? null : (year.trim() || new Date().getFullYear().toString());
    const finalMonth = isWant ? null : selectedMonth;
    const foundMonth = MONTHS.find((m) => m.id === finalMonth);
    const monthShortTr = foundMonth ? foundMonth.shortTr : finalMonth;
    const dateFormatted = finalMonth && finalYear ? `${finalMonth}/${finalYear}` : (finalYear || '');

    const updated = {
      ...country,
      status: selectedStatus,
      year: finalYear,
      visitedYear: finalYear,
      month: finalMonth,
      visitedMonth: finalMonth,
      date: dateFormatted,
      yearTr: isWant ? '' : `${monthShortTr} ${finalYear}`,
      notes: notes.trim(),
      notesTr: notes.trim(),
      visits: isWant ? 0 : Math.max(1, country.visits || 1),
    };

    onUpdateCountry(updated);
    onClose();

    if (isConverting) {
      setTimeout(() => {
        Alert.alert(
          tCountryStatusModal('added_to_your_passport', currentLang),
          currentLang === 'tr'
            ? `Tebrikler! ${country.flag} ${countryName} hedeflerinden pasaportuna ${selectedStatus === 'lived' ? 'yaşadığın' : 'gittiğin'} ülke olarak işlendi!`
            : `Congratulations! ${country.flag} ${countryName} is now in your passport!`
        );
      }, 300);
    }
  };

  const handleDelete = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    Alert.alert(
      t.removeConfirmTitle || (tCountryStatusModal('remove_country', currentLang)),
      (t.removeConfirmMsg || '{country} pasaportunuzdan silinsin mi?').replace('{country}', countryName),
      [
        { text: t.cancel || (tCountryStatusModal('cancel', currentLang)), style: 'cancel' },
        {
          text: t.remove || (tCountryStatusModal('remove', currentLang)),
          style: 'destructive',
          onPress: () => {
            onRemoveCountry(country.id);
            onClose();
          },
        },
      ]
    );
  };

  return (
    <Sheet visible={isOpen} onClose={onClose} maxHeight="88%">

          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerLeft}>
              <Text style={styles.flagLarge}>{country.flag}</Text>
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text
                  style={styles.countryTitle}
                  numberOfLines={2}
                  adjustsFontSizeToFit={true}
                  minimumFontScale={0.8}
                >
                  {countryName}
                </Text>
                <View style={styles.statusBadgeRow}>
                  <View
                    style={[
                      styles.currentStatusBadge,
                      country.status === 'lived' && styles.badgeLived,
                      country.status === 'want' && styles.badgeWant,
                      country.status === 'visited' && styles.badgeVisited,
                    ]}
                  >
                    <Text
                      style={[
                        styles.currentStatusBadgeText,
                        country.status === 'lived' && styles.badgeTextLived,
                        country.status === 'want' && styles.badgeTextWant,
                        country.status === 'visited' && styles.badgeTextVisited,
                      ]}
                    >
                      {country.status === 'lived'
                        ? (tCountryStatusModal('lived', currentLang))
                        : country.status === 'want'
                          ? (tCountryStatusModal('wishlist', currentLang))
                          : (tCountryStatusModal('visited', currentLang))}
                    </Text>
                  </View>
                  <Text style={styles.countryContinent} numberOfLines={1} ellipsizeMode="tail">
                    {currentLang === 'tr' ? (country.continentTr || country.continent) : country.continent}
                  </Text>
                </View>
              </View>
            </View>

            <TouchableOpacity accessibilityRole="button" accessibilityLabel={tCountryStatusModal('close', currentLang)}
              onPress={onClose}
              activeOpacity={0.7}
              style={styles.closeBtn}
            >
              <X size={18} color={colors.text.muted} />
            </TouchableOpacity>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={styles.scrollContent}
          >
            {/* Conversion Banner when country was in Wishlist */}
            {wasWishlist && (
              <View style={styles.convertBanner}>
                <View style={styles.convertBannerHeader}>
                  <Sparkles size={16} color={colors.accent.base} />
                  <Text style={styles.convertBannerTitle}>
                    {tCountryStatusModal('fulfill_your_dream_destination', currentLang)}
                  </Text>
                </View>
                <Text style={styles.convertBannerDesc}>
                  {tCountryStatusModal('have_you_visited_or_moved_here_upd', currentLang)}
                </Text>
              </View>
            )}

            {/* Status Selector Segment */}
            <View style={styles.inputGroup}>
              <Text style={styles.sectionLabel}>
                {tCountryStatusModal('passport_status', currentLang)}
              </Text>
              <View style={styles.statusSegment}>
                {/* Visited */}
                <TouchableOpacity
                  onPress={() => handleStatusChange('visited')}
                  activeOpacity={0.7}
                  style={[
                    styles.statusOption,
                    selectedStatus === 'visited' && styles.statusOptionActiveVisited,
                  ]}
                >
                  <Plane
                    size={14}
                    color={selectedStatus === 'visited' ? colors.status.visited.color : colors.text.muted}
                  />
                  <Text
                    style={[
                      styles.statusOptionText,
                      selectedStatus === 'visited' && styles.statusOptionTextActiveVisited,
                    ]}
                    numberOfLines={1}
                    adjustsFontSizeToFit={true}
                    minimumFontScale={0.8}
                  >
                    {t.visited || (tCountryStatusModal('visited_2', currentLang))}
                  </Text>
                </TouchableOpacity>

                {/* Lived */}
                <TouchableOpacity
                  onPress={() => handleStatusChange('lived')}
                  activeOpacity={0.7}
                  style={[
                    styles.statusOption,
                    selectedStatus === 'lived' && styles.statusOptionActiveLived,
                  ]}
                >
                  <Home
                    size={14}
                    color={selectedStatus === 'lived' ? colors.status.lived.color : colors.text.muted}
                  />
                  <Text
                    style={[
                      styles.statusOptionText,
                      selectedStatus === 'lived' && styles.statusOptionTextActiveLived,
                    ]}
                    numberOfLines={1}
                    adjustsFontSizeToFit={true}
                    minimumFontScale={0.8}
                  >
                    {t.livedIn || (tCountryStatusModal('lived_2', currentLang))}
                  </Text>
                </TouchableOpacity>

                {/* Want / Wishlist */}
                <TouchableOpacity
                  onPress={() => handleStatusChange('want')}
                  activeOpacity={0.7}
                  style={[
                    styles.statusOption,
                    selectedStatus === 'want' && styles.statusOptionActiveWant,
                  ]}
                >
                  <Target
                    size={14}
                    color={selectedStatus === 'want' ? colors.status.want.color : colors.text.muted}
                  />
                  <Text
                    style={[
                      styles.statusOptionText,
                      selectedStatus === 'want' && styles.statusOptionTextActiveWant,
                    ]}
                    numberOfLines={1}
                    adjustsFontSizeToFit={true}
                    minimumFontScale={0.8}
                  >
                    {t.wishlist || (tCountryStatusModal('wishlist_2', currentLang))}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Date Selection: Only for Visited & Lived (hidden for Want / Wishlist) */}
            {selectedStatus !== 'want' && (
              <View style={styles.inputGroup}>
                <View style={styles.labelRow}>
                  <Calendar size={12} color={colors.accent.base} />
                  <Text style={styles.sectionLabel}>
                    {tCountryStatusModal('travel_date_month_year', currentLang)}
                  </Text>
                </View>

                <MonthYearPicker
                  year={Number(year) || new Date().getFullYear()}
                  month={selectedMonth}
                  lang={currentLang}
                  noFuture
                  maxYear={new Date().getFullYear()}
                  onChange={({ year: y, month }) => {
                    setYear(String(y));
                    if (month) setSelectedMonth(month);
                  }}
                />
              </View>
            )}

            {/* Notes Input */}
            <View style={styles.inputGroup}>
              <View style={styles.labelRow}>
                <FileText size={12} color={colors.accent.base} />
                <Text style={styles.sectionLabel}>
                  {tCountryStatusModal('travel_memory_notes', currentLang)}
                </Text>
              </View>
              <TextInput accessibilityLabel={
                  selectedStatus === 'want'
                    ? (tCountryStatusModal('e_g_want_to_see_the_northern_light', currentLang))
                    : (tCountryStatusModal('e_g_first_time_walking_tokyo_stree', currentLang))
                }
                value={notes}
                onChangeText={setNotes}
                placeholder={
                  selectedStatus === 'want'
                    ? (tCountryStatusModal('e_g_want_to_see_the_northern_light', currentLang))
                    : (tCountryStatusModal('e_g_first_time_walking_tokyo_stree', currentLang))
                }
                placeholderTextColor={colors.text.secondary}
                multiline={true}
                numberOfLines={3}
                style={[styles.textInput, styles.textArea]}
              />
            </View>

            {/* Action Buttons */}
            <View style={styles.actionsContainer}>
              <Button
                onPress={handleSave}
                label={
                  isConverting
                    ? (tCountryStatusModal('add_to_passport', currentLang))
                    : (t.saveChanges || (tCountryStatusModal('save_changes', currentLang)))
                }
                icon={(color) =>
                  isConverting ? <Sparkles size={16} color={color} /> : <Check size={16} color={color} strokeWidth={2.5} />
                }
              />

              <Button
                onPress={handleDelete}
                variant="danger"
                size="md"
                label={tCountryStatusModal('remove_from_passport', currentLang)}
                icon={(color) => <Trash2 size={14} color={color} />}
                style={styles.removeBtn}
              />
            </View>
          </ScrollView>
        </Sheet>
  );
}

const useStyles = makeStyles((colors) => StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
    minWidth: 0,
    marginRight: 10,
  },
  flagLarge: {
    fontSize: 34,
  },
  countryTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: colors.text.primary,
    letterSpacing: -0.5,
    flexShrink: 1,
  },
  statusBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 3,
    flexWrap: 'wrap',
  },
  currentStatusBadge: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
    backgroundColor: colors.status.visited.light,
    flexShrink: 0,
  },
  badgeVisited: {
    backgroundColor: colors.status.visited.light,
  },
  badgeLived: {
    backgroundColor: colors.status.lived.light,
  },
  badgeWant: {
    backgroundColor: colors.accent.tint,
  },
  currentStatusBadgeText: {
    fontSize: 9.5,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  badgeTextVisited: {
    color: colors.status.visited.bright,
  },
  badgeTextLived: {
    color: colors.status.lived.bright,
  },
  badgeTextWant: {
    color: colors.accent.light,
  },
  countryContinent: {
    fontSize: 11,
    color: colors.text.secondary,
    fontWeight: '600',
    flexShrink: 1,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.glass.fillStrong,
    justifyContent: 'center',
    alignItems: 'center',
    flexShrink: 0,
  },
  scrollContent: {
    gap: 16,
    paddingBottom: 20,
  },
  convertBanner: {
    backgroundColor: colors.status.visited.light,
    borderWidth: 1,
    borderColor: colors.status.visited.border,
    borderRadius: 18,
    padding: 14,
    gap: 6,
  },
  convertBannerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  convertBannerTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: colors.accent.light,
  },
  convertBannerDesc: {
    fontSize: 12,
    color: colors.accent.light,
    lineHeight: 17,
    fontWeight: '500',
  },
  inputGroup: {
    gap: 6,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '800',
    color: colors.text.secondary,
  },
  statusSegment: {
    flexDirection: 'row',
    backgroundColor: colors.glass.borderSoft,
    borderRadius: 16,
    padding: 4,
    gap: 4,
  },
  statusOption: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 12,
  },
  statusOptionActiveVisited: {
    backgroundColor: colors.status.visited.border,
    borderWidth: 1,
    borderColor: colors.status.visited.color,
  },
  statusOptionActiveLived: {
    backgroundColor: colors.status.lived.border,
    borderWidth: 1,
    borderColor: colors.status.lived.color,
  },
  statusOptionActiveWant: {
    backgroundColor: colors.accent.glow,
    borderWidth: 1,
    borderColor: colors.accent.base,
  },
  statusOptionText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.text.secondary,
  },
  statusOptionTextActiveVisited: {
    color: colors.status.visited.bright,
    fontWeight: '800',
  },
  statusOptionTextActiveLived: {
    color: colors.status.lived.bright,
    fontWeight: '800',
  },
  statusOptionTextActiveWant: {
    color: colors.accent.light,
    fontWeight: '800',
  },
  textInput: {
    backgroundColor: colors.glass.fill,
    borderWidth: 1,
    borderColor: colors.glass.hairline,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 14,
    fontWeight: '600',
    color: colors.text.primary,
  },
  textArea: {
    minHeight: 70,
    textAlignVertical: 'top',
    paddingTop: 12,
  },
  actionsContainer: {
    gap: 10,
    marginTop: 8,
  },
  convertSaveBtn: {
    backgroundColor: colors.accent.base,
    borderWidth: 1,
    borderColor: colors.accent.light,
  },
  yearRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    marginVertical: 4,
  },
  yearStepperBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.glass.fillStrong,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.glass.hairline,
  },
  yearInputBox: {
    backgroundColor: colors.panel.base,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: colors.glass.hairline,
    minWidth: 90,
    alignItems: 'center',
  },
  yearInputText: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.text.primary,
    textAlign: 'center',
  },
  monthsScrollRow: {
    gap: 6,
    paddingVertical: 6,
  },
  removeBtn: {
    marginTop: 12,
  },
}));
