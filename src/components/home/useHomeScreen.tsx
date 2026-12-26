import { useReduceMotion } from '../../utils/useReduceMotion';
import { useTheme } from '../../theme/ThemeContext';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useDerivedValue, useSharedValue } from 'react-native-reanimated';
import { GlobeHandle } from '../../globe/GlobeView';
import { SheetHandle, SnapName, sheetSnaps } from '../../globe/HomeSheet';
import { createCelebrationDetector, createCelebrationQueue } from '../../globe/celebration';
import { resolveHomeCountry } from '../../globe/homeCountry';
import { useCountryStore } from '../../stores/useCountryStore';
import { useTripStore } from '../../stores/useTripStore';
import { availableCatalog } from '../../data/travelData';
import { useStyles } from '../HomeScreen.styles';
import { buildPostcards, newestMarkedIso } from '../../utils/postcards';
import { useTabBarHeight } from '../BottomNav';
import { HomeScreenProps, useAppIsActive } from './shared';

export function useHomeScreen({
  countries,
  profile,
  onOpenAddModal,
  onSelectCountry,
  onNavigateToPassport,
  onNavigateToExplore,
  t,
  currentLang,
  onToggleLang,
  onOpenAuth,
  tripCount = 0,
  onOpenJourney,
  onOpenPlanner,
  onOpenGame,
  isActive = true,
  isCovered = false,
  isModalOpen = false,
  onEditCountry,
}: HomeScreenProps) {
  const { colors } = useTheme();
  const reduceMotion = useReduceMotion();
  const styles = useStyles();
  const dock = useTabBarHeight();
  const trips = useTripStore((s) => s.trips);

  const recent = useMemo(() => buildPostcards(countries, trips).slice(0, 4), [countries, trips]);
  const flagIso = useMemo(() => newestMarkedIso(countries, trips), [countries, trips]);

  const visitedCount = countries.filter((c) => c.status === 'visited').length;
  const livedCount = countries.filter((c) => c.status === 'lived').length;
  const wantCount = countries.filter((c) => c.status === 'want').length;

  // ---- Globe + bottom sheet ----
  const [area, setArea] = useState({ w: 0, h: 0 });
  const [selectedIso, setSelectedIso] = useState<string | null>(null);
  /** The country that was just marked: the sheet offers to make its postcard. */
  const [postcardIso, setPostcardIso] = useState<string | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [sheetName, setSheetName] = useState<SnapName>('peek');
  const [introDone, setIntroDone] = useState(false);
  const globeRef = useRef<GlobeHandle>(null);
  const sheetRef = useRef<SheetHandle>(null);
  const returnSnap = useRef<SnapName>('peek');
  const sheetVisible = useSharedValue(0);
  // the tab is hidden with display: none, which drops the native views; re-attach the sheet's gestures on return
  const [gestureEpoch, setGestureEpoch] = useState(0);
  const wasActive = useRef(isActive);
  useEffect(() => {
    if (isActive && !wasActive.current) setGestureEpoch((n) => n + 1);
    wasActive.current = isActive;
  }, [isActive]);
  const appActive = useAppIsActive();

  const { peek: peekH, half: halfH } = sheetSnaps(area.h - dock);
  // The globe rides up with the sheet (up to half) so it stays in the clear part of the screen
  const extraLift = useDerivedValue(() => Math.min(Math.max((sheetVisible.value - dock - peekH) * 0.5, 0), (halfH - peekH) * 0.5));

  const homeTarget = useMemo(() => resolveHomeCountry(profile, availableCatalog), [profile]);
  const running = isActive && appActive && !isCovered;
  const celebrationsVisible = running && !isModalOpen && introDone;

  const selectCountry = useCallback((iso: string) => {
    if (!selectedIso && !postcardIso) returnSnap.current = sheetRef.current?.current() ?? 'peek';
    setPostcardIso(null);
    setSelectedIso(iso);
    sheetRef.current?.snapTo('half');
    globeRef.current?.flyTo(iso);
  }, [selectedIso, postcardIso]);

  const closeCountry = useCallback(() => {
    setSelectedIso(null);
    setPostcardIso(null);
    sheetRef.current?.snapTo(returnSnap.current);
    globeRef.current?.glideHome();
  }, []);

  const handleSnapChange = useCallback((name: SnapName) => {
    setSheetName(name);
    if (name === 'peek' && (selectedIso || postcardIso)) {
      setSelectedIso(null);
      setPostcardIso(null);
      globeRef.current?.glideHome();
    }
  }, [selectedIso, postcardIso]);

  // Celebrations: diff the store, ignore hydration and bulk loads, queue while Home is hidden
  const [queue] = useState(createCelebrationQueue);
  const playing = useRef(false);
  const visibleRef = useRef(celebrationsVisible);
  const flushRef = useRef<() => void>(() => {});
  const flush = useCallback(() => {
    if (playing.current) return;
    const next = queue.next(visibleRef.current);
    if (!next) return;
    playing.current = true;
    if (next.status !== 'want') {
      // the country gets the stage: globe zooms in, sheet offers the postcard
      returnSnap.current = 'peek';
      setSearchOpen(false);
      setSelectedIso(null);
      setPostcardIso(next.id);
      sheetRef.current?.snapTo('half');
    }
    globeRef.current?.celebrate(next.id, next.status, () => {
      playing.current = false;
      flushRef.current();
    });
  }, [queue]);
  useEffect(() => {
    flushRef.current = flush;
  }, [flush]);
  useEffect(() => {
    visibleRef.current = celebrationsVisible;
    if (celebrationsVisible) flush();
  }, [celebrationsVisible, flush]);
  useEffect(() => {
    const mountedAt = Date.now();
    const diff = createCelebrationDetector(() => Date.now() - mountedAt > 1500);
    diff(useCountryStore.getState().countries);
    const unsubCountries = useCountryStore.subscribe((state) => {
      const events = diff(state.countries);
      if (events.length) {
        queue.push(events);
        flush();
      }
    });
    return unsubCountries;
  }, [queue, flush]);

  return { area, closeCountry, colors, countries, currentLang, dock, extraLift, flagIso, gestureEpoch, globeRef, handleSnapChange, homeTarget, introDone, livedCount, onEditCountry, onNavigateToExplore, onNavigateToPassport, onOpenAddModal, onOpenGame, onOpenJourney, onOpenPlanner, onSelectCountry, peekH, postcardIso, recent, reduceMotion, running, searchOpen, selectCountry, selectedIso, setArea, setIntroDone, setSearchOpen, sheetName, sheetRef, sheetVisible, styles, t, tripCount, visitedCount, wantCount };
}

export type HomeCtx = ReturnType<typeof useHomeScreen>;
