import React, { useEffect, useMemo, useState } from 'react';
import { Alert, Keyboard, Modal, Platform, ScrollView, Share, StyleSheet, Switch, TouchableOpacity, View } from 'react-native';
import { Text, TextInput } from './ui/Text';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeInDown } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { Lock, Search, Share2, X } from 'lucide-react-native';
import { makeStyles, useTheme } from '../theme/ThemeContext';
import { fonts } from '../theme/typography';
import Heading from './ui/Heading';
import Button from './ui/Button';
import { availableCatalog, getLocalizedCountryName } from '../data/travelData';
import { searchCountries } from '../globe/countryNames';
import {
  buildClues,
  dayKeyOf,
  feedbackFor,
  liveStreak,
  openClueCount,
  shareText,
} from '../game/dailyCountry';
import {
  BonusMode,
  GameMode,
  MODE_GUESSES,
  bonusShareText,
  bonusUnlocked,
  buildModeClues,
  modeCountryId,
  openModeClueCount,
} from '../game/modes';
import { FlagStage, GuessPips, ModeSegment, ShapeStage } from './game/ModeStages';
import { useGameStore } from '../stores/useGameStore';
import { refreshGameReminder } from '../services/gameReminder';
import { maybeAskForReview } from '../services/reviewService';
import { APP_STORE_URL } from '../utils/links';

import { gt } from '../localization/game';
interface DailyGameModalProps {
  visible: boolean;
  onClose: () => void;
  currentLang: 'tr' | 'en';
}

export default function DailyGameModal({ visible, onClose, currentLang }: DailyGameModalProps) {
  const { colors } = useTheme();
  const styles = useStyles();
  const [query, setQuery] = useState('');
  const insets = useSafeAreaInsets();
  // KeyboardAvoidingView measures from its parent, not the screen, so inside a page sheet (which starts ~60pt down) it
  // under-corrects and the keyboard covers the input. The sheet's bottom is the screen's bottom, so the keyboard height is exact.
  const [keyboard, setKeyboard] = useState(0);
  useEffect(() => {
    const ios = Platform.OS === 'ios';
    const show = Keyboard.addListener(ios ? 'keyboardWillChangeFrame' : 'keyboardDidShow', (e) => setKeyboard(e.endCoordinates.height));
    const hide = Keyboard.addListener(ios ? 'keyboardWillHide' : 'keyboardDidHide', () => setKeyboard(0));
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);

  const days = useGameStore((s) => s.days);
  const stats = useGameStore((s) => s.stats);
  const modeDays = useGameStore((s) => s.modeDays);
  const modeStats = useGameStore((s) => s.modeStats);
  const guess = useGameStore((s) => s.guess);
  const reminder = useGameStore((s) => s.reminder);
  const setReminder = useGameStore((s) => s.setReminder);

  // The bonus modes appear after the first finished classic puzzle, so a new player only ever sees one puzzle
  const unlocked = bonusUnlocked(stats);
  const [chosenMode, setMode] = useState<GameMode>('clues');
  const mode: GameMode = unlocked ? chosenMode : 'clues';
  const bonus = mode === 'clues' ? null : (mode as BonusMode);
  const maxGuesses = MODE_GUESSES[mode];

  // Read on every render so a modal left alive past midnight shows the new puzzle
  const today = dayKeyOf();
  const secretId = useMemo(() => modeCountryId(mode, today), [mode, today]);
  const record = bonus ? modeDays[bonus][today] : days[today];
  const done = Boolean(record?.done);
  const clues = useMemo(
    () => (bonus ? buildModeClues(bonus, secretId, currentLang) : buildClues(secretId, currentLang)),
    [bonus, secretId, currentLang]
  );
  const secret = availableCatalog.find((c) => c.id === secretId)!;
  const open = bonus ? openModeClueCount(bonus, record, clues.length) : openClueCount(record);
  const doneByMode: Record<GameMode, boolean> = {
    clues: Boolean(days[today]?.done),
    flag: Boolean(modeDays.flag[today]?.done),
    shape: Boolean(modeDays.shape[today]?.done),
  };

  const close = () => {
    setQuery('');
    onClose();
  };

  const guessed = useMemo(() => record?.guesses ?? [], [record]);
  const suggestions = useMemo(
    () => searchCountries(query, availableCatalog.filter((c) => !guessed.includes(c.id)), 5),
    [query, guessed]
  );

  const submit = (id: string) => {
    const after = guess(id, mode);
    setQuery('');
    if (after.done) {
      Haptics.notificationAsync(
        after.won ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Warning
      );
      // the classic puzzle moves the evening reminder to tomorrow, and a win is a good moment to ask for a rating
      if (!bonus) {
        refreshGameReminder();
        if (after.won) setTimeout(() => maybeAskForReview(), 2500);
      }
    } else {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  };

  const onShare = () => {
    if (!record) return;
    const text = bonus ? bonusShareText(bonus, today, record, secretId, currentLang) : shareText(today, record, secretId, currentLang);
    Share.share({ message: `${text}\n${APP_STORE_URL}` }).catch(() => {});
  };

  const streak = liveStreak(stats, today);

  const toggleReminder = async (on: boolean) => {
    const ok = await setReminder(on);
    if (!ok) {
      Alert.alert(
        gt('notif_off_title', currentLang),
        gt('notif_off_body', currentLang)
      );
      return;
    }
    refreshGameReminder();
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={close}>
      <SafeAreaView style={styles.screen} edges={['bottom']}>
        <View style={[styles.flex, { paddingBottom: Math.max(0, keyboard - insets.bottom) }]}>
          <View style={styles.header}>
            <TouchableOpacity onPress={close} style={styles.closeBtn} accessibilityRole="button" accessibilityLabel={gt('close', currentLang)}>
              <X size={20} color={colors.text.primary} />
            </TouchableOpacity>
            {streak > 0 ? (
              <View style={styles.streak}>
                <Text style={styles.streakText}>{gt('streak_pill', currentLang, { n: streak })}</Text>
              </View>
            ) : null}
          </View>
          <View style={styles.heading}>
            <Text style={styles.eyebrow}>
              {[bonus ? gt(`mode_${bonus}` as 'mode_flag', currentLang) : gt('eyebrow', currentLang), new Date().toLocaleDateString(currentLang === 'tr' ? 'tr-TR' : 'en-US', { day: 'numeric', month: 'long' })].join(', ')}
            </Text>
            <Heading style={styles.title}>{gt('title', currentLang)}</Heading>
          </View>

          {unlocked ? <ModeSegment mode={mode} onChange={(m) => { setMode(m); setQuery(''); }} done={doneByMode} lang={currentLang} /> : null}

          <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
            {bonus === 'flag' ? <FlagStage flag={secret.flag} lang={currentLang} /> : null}
            {bonus === 'shape' ? <ShapeStage id={secretId} lang={currentLang} /> : null}
            {bonus ? <GuessPips used={guessed.length} total={maxGuesses} lang={currentLang} /> : null}
            <View style={styles.clueCard}>
              {clues.map((clue, i) => {
                const isOpen = i < open;
                // the bonus modes only hint at the next locked clue; the classic game shows the whole ladder
                if (bonus && !isOpen && i > open) return null;
                return isOpen ? (
                  <Animated.View key={i} entering={FadeInDown.duration(320)} style={[styles.clue, i > 0 && styles.clueLine]}>
                    <Text style={styles.clueIndex}>{i + 1}</Text>
                    <View style={styles.flex}>
                      <Text style={styles.clueText}>{clue.text}</Text>
                      <Text style={styles.clueLabel}>{clue.label}</Text>
                    </View>
                    {clue.flag ? <Text style={styles.clueFlag}>{clue.flag}</Text> : null}
                  </Animated.View>
                ) : (
                  <View key={i} style={[styles.clue, i > 0 && styles.clueLine]}>
                    <View style={styles.clueLock}><Lock size={16} color={colors.text.faint} /></View>
                    <Text style={styles.lockedText}>{gt('clue_locked', currentLang)}</Text>
                  </View>
                );
              })}
            </View>

            {guessed.length > 0 && (
              <View style={styles.guesses}>
                <Text style={styles.guessesTitle}>{gt('your_guesses', currentLang)}</Text>
                {guessed.map((id) => {
                  const c = availableCatalog.find((x) => x.id === id);
                  const fb = feedbackFor(id, secretId);
                  if (!c) return null;
                  const note = gt(fb === 'correct' ? 'fb_correct' : fb === 'continent' ? 'fb_continent' : 'fb_wrong', currentLang);
                  return (
                    <View key={id} style={styles.guessRow} accessible accessibilityLabel={`${getLocalizedCountryName(c, currentLang)}, ${note}`}>
                      <Text style={[styles.guessName, fb !== 'correct' && styles.guessWrong]} numberOfLines={1}>{getLocalizedCountryName(c, currentLang)}</Text>
                      <Text style={[styles.guessNote, fb !== 'wrong' && styles.guessNear]}>{note}</Text>
                    </View>
                  );
                })}
              </View>
            )}

            {done && record && (
              <Animated.View entering={FadeInDown.duration(400)} style={styles.result}>
                <Text style={styles.resultFlag}>{secret.flag}</Text>
                <Heading style={styles.resultTitle}>
                  {record.won
                    ? gt('found_in', currentLang, { n: record.guesses.length })
                    : gt('not_today', currentLang)}
                </Heading>
                <Text style={styles.resultName}>{getLocalizedCountryName(secret, currentLang)}</Text>
                <Text style={styles.resultSub}>
                  {bonus
                    ? gt('bonus_result_note', currentLang)
                    : gt('stats_line', currentLang, { streak, best: stats.best, won: stats.won, played: stats.played })}
                </Text>
                {!bonus && stats.played === 1 ? (
                  <View style={styles.unlock} accessible accessibilityLabel={`${gt('unlock_title', currentLang)}. ${gt('unlock_body', currentLang)}`}>
                    <Text style={styles.unlockTitle}>{gt('unlock_title', currentLang)}</Text>
                    <Text style={styles.unlockBody}>{gt('unlock_body', currentLang)}</Text>
                  </View>
                ) : null}
                <GuessDistribution
                  dist={bonus ? modeStats[bonus].dist : stats.dist}
                  highlight={record.won ? record.guesses.length - 1 : -1}
                  losses={bonus ? Math.max(0, modeStats[bonus].played - modeStats[bonus].won) : Math.max(0, stats.played - stats.won)}
                  lang={currentLang}
                />
                <Button
                  label={gt('share', currentLang)}
                  onPress={onShare}
                  icon={(color) => <Share2 size={16} color={color} />}
                />
                {bonus ? null : (
                  <View style={styles.reminderRow}>
                    <Text style={styles.reminderText}>
                      {gt('reminder', currentLang)}
                    </Text>
                    <Switch
                      value={reminder}
                      onValueChange={toggleReminder}
                      trackColor={{ true: colors.accent.base }}
                      accessibilityLabel={gt('reminder_a11y', currentLang)}
                    />
                  </View>
                )}
                <Text style={styles.resultNext}>
                  {gt('next_country', currentLang)}
                </Text>
              </Animated.View>
            )}
          </ScrollView>

          {!done && (
            <View style={styles.inputArea}>
              {suggestions.length > 0 && (
                <View style={styles.suggestions}>
                  {suggestions.map((c) => (
                    <TouchableOpacity key={c.id} style={styles.suggestion} onPress={() => submit(c.id)} activeOpacity={0.7}>
                      <Text style={styles.guessFlag}>{c.flag}</Text>
                      <Text style={styles.suggestionText}>{getLocalizedCountryName(c, currentLang)}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}
              <View style={styles.inputRow}>
                <View style={styles.inputWrap}>
                  <Search size={19} color={colors.text.secondary} />
                  <TextInput
                    accessibilityLabel={gt('search', currentLang)}
                    value={query}
                    onChangeText={setQuery}
                    placeholder={gt('search', currentLang)}
                    placeholderTextColor={colors.text.faint}
                    style={styles.input}
                    autoCorrect={false}
                    autoCapitalize="none"
                    returnKeyType="done"
                    onSubmitEditing={() => suggestions[0] && submit(suggestions[0].id)}
                  />
                </View>
                <Button label={gt('guess', currentLang)} disabled={!suggestions.length} onPress={() => suggestions[0] && submit(suggestions[0].id)} />
              </View>
              {bonus ? null : (
                <Text style={styles.remaining}>
                  {gt('guesses_left', currentLang, { n: maxGuesses - guessed.length })}
                </Text>
              )}
            </View>
          )}
        </View>
      </SafeAreaView>
    </Modal>
  );
}

/** Wordle-style bars: how many wins took 1..6 guesses. Wins from before this was tracked are not counted. */
function GuessDistribution({ dist, highlight, losses, lang }: { dist: number[]; highlight: number; losses: number; lang: 'tr' | 'en' }) {
  const styles = useStyles();
  const max = Math.max(1, ...dist);
  const summary = dist.map((n, i) => `${i + 1}: ${n}`).join(', ');
  return (
    <View
      style={styles.dist}
      accessible
      accessibilityLabel={`${gt('dist_a11y', lang)}. ${summary}. ${gt('dist_lost', lang)}: ${losses}`}
    >
      <Text style={styles.distTitle}>{gt('dist_title', lang)}</Text>
      {dist.map((n, i) => (
        <View key={i} style={styles.distRow}>
          <Text style={styles.distIndex}>{i + 1}</Text>
          <View style={styles.distTrack}>
            <View style={[styles.distBar, i === highlight && styles.distBarNow, { width: `${Math.max(n ? 8 : 0, (n / max) * 100)}%` }]} />
          </View>
          <Text style={styles.distCount}>{n}</Text>
        </View>
      ))}
      <Text style={styles.distLost}>{gt('dist_missed', lang, { n: losses })}</Text>
    </View>
  );
}

const useStyles = makeStyles((colors) =>
  StyleSheet.create({
    flex: { flex: 1 },
    screen: { flex: 1, backgroundColor: colors.canvas.base },
    header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: 18 },
    closeBtn: {
      width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center',
      backgroundColor: colors.canvas.surface, borderWidth: 1, borderColor: colors.glass.hairline,
    },
    streak: {
      height: 44, paddingHorizontal: 18, borderRadius: 22, justifyContent: 'center',
      backgroundColor: colors.canvas.surface, borderWidth: 1, borderColor: colors.glass.hairline,
    },
    streakText: { fontSize: 14, fontWeight: '700', color: colors.text.primary },
    heading: { paddingHorizontal: 24, paddingTop: 20, paddingBottom: 12 },
    eyebrow: { fontSize: 14, color: colors.text.secondary },
    title: { fontSize: 32, lineHeight: 40, color: colors.text.primary, fontFamily: fonts.display },
    body: { padding: 20, paddingTop: 8, gap: 14 },
    clueCard: { borderRadius: 22, paddingHorizontal: 18, backgroundColor: colors.canvas.surface, borderWidth: 1, borderColor: colors.glass.hairline },
    clue: { flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 62, paddingVertical: 12 },
    clueLine: { borderTopWidth: 1, borderTopColor: colors.glass.borderSoft },
    clueIndex: { width: 22, fontFamily: fonts.display, fontSize: 19, lineHeight: 25, color: colors.accent.base },
    clueLock: { width: 22 },
    clueLabel: { fontSize: 12, color: colors.text.muted, marginTop: 1 },
    clueText: { fontSize: 16, lineHeight: 22, fontWeight: '500', color: colors.text.primary },
    clueFlag: { fontSize: 38 },
    lockedText: { flex: 1, fontSize: 15, color: colors.text.faint },
    guesses: { gap: 4, paddingHorizontal: 4, marginTop: 4 },
    guessesTitle: { fontSize: 14, color: colors.text.secondary, marginBottom: 2 },
    guessRow: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 30 },
    guessFlag: { fontSize: 20 },
    guessName: { flexShrink: 1, fontSize: 16, fontWeight: '700', color: colors.text.primary },
    guessWrong: { textDecorationLine: 'line-through', textDecorationColor: colors.flag, fontWeight: '500' },
    guessNote: { fontSize: 13, color: colors.text.muted },
    guessNear: { color: colors.accent.base, fontWeight: '700' },
    result: {
      alignItems: 'center', gap: 8, padding: 20, borderRadius: 24, marginTop: 6,
      backgroundColor: colors.canvas.surface, borderWidth: 1, borderColor: colors.glass.hairline,
    },
    resultFlag: { fontSize: 64 },
    resultTitle: { fontSize: 24, lineHeight: 30, color: colors.text.primary, fontFamily: fonts.display, textAlign: 'center' },
    resultName: { fontSize: 16, fontWeight: '700', color: colors.accent.base },
    resultSub: { fontSize: 12, color: colors.text.secondary, marginBottom: 6 },
    dist: { alignSelf: 'stretch', gap: 4, paddingVertical: 6 },
    distTitle: { fontSize: 13, color: colors.text.secondary, marginBottom: 2 },
    distRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    distIndex: { width: 12, fontSize: 12, fontWeight: '700', color: colors.text.secondary },
    distTrack: { flex: 1, height: 14, borderRadius: 4, backgroundColor: colors.glass.fill, overflow: 'hidden' },
    distBar: { height: 14, borderRadius: 4, backgroundColor: colors.text.faint },
    distBarNow: { backgroundColor: colors.accent.base },
    distCount: { width: 24, fontSize: 12, color: colors.text.secondary, textAlign: 'right' },
    distLost: { fontSize: 11, color: colors.text.muted, marginTop: 2 },
    unlock: {
      alignSelf: 'stretch', padding: 12, borderRadius: 16, gap: 2, backgroundColor: colors.accent.tint,
      borderWidth: 1, borderColor: colors.accent.border,
    },
    unlockTitle: { fontSize: 14, fontWeight: '700', color: colors.accent.base },
    unlockBody: { fontSize: 12, color: colors.text.secondary },
    resultNext: { fontSize: 12, color: colors.text.muted },
    reminderRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', alignSelf: 'stretch', paddingTop: 6 },
    reminderText: { fontSize: 13, color: colors.text.secondary },
    inputArea: { paddingHorizontal: 20, paddingTop: 10, paddingBottom: 12, gap: 8 },
    inputRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
    inputWrap: {
      flex: 1, height: 54, borderRadius: 27, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 18,
      backgroundColor: colors.canvas.surface, borderWidth: 1, borderColor: colors.glass.hairline,
    },
    suggestions: {
      borderRadius: 16, overflow: 'hidden', backgroundColor: colors.canvas.elevated,
      borderWidth: 1, borderColor: colors.glass.hairline,
    },
    suggestion: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14, height: 44 },
    suggestionText: { fontSize: 15, color: colors.text.primary },
    input: { flex: 1, fontSize: 16, color: colors.text.primary, padding: 0 },
    remaining: { fontSize: 12, color: colors.text.muted, textAlign: 'center' },
  })
);
