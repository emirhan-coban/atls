import React from 'react';
import { View, TouchableOpacity } from 'react-native';
import { Text } from './ui/Text';
import * as Haptics from 'expo-haptics';
import { Search, Plus } from 'lucide-react-native';
import GlobeView from '../globe/GlobeView';
import HomeSheet from '../globe/HomeSheet';
import GlobeOverlay from '../globe/GlobeOverlay';
import GlobeLegend from '../globe/GlobeLegend';
import CountryPanel from '../globe/CountryPanel';
import { useHomeScreen } from './home/useHomeScreen';
import { RecentList } from './home/RecentList';
import { TodayStrip } from './home/TodayStrip';
import { PostcardPrompt } from './home/PostcardPrompt';
import { DiscoverBanner } from './home/DiscoverBanner';
import { HomeScreenProps } from './home/shared';
import { tHomeScreen } from '../localization/screens/HomeScreen';

/** Room kept free above the resting sheet for the colour legend. */
const LEGEND_H = 36;

function HomeScreen({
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
  onEditCountry }: HomeScreenProps) {
  const ctx = useHomeScreen({ countries, profile, onOpenAddModal, onSelectCountry, onNavigateToPassport, onNavigateToExplore, t, currentLang, onToggleLang, onOpenAuth, tripCount, onOpenJourney, onOpenPlanner, onOpenGame, isActive, isCovered, isModalOpen, onEditCountry });
  const { area, closeCountry, colors, dock, extraLift, flagIso, gestureEpoch, globeRef, handleSnapChange, homeTarget, introDone, livedCount, peekH, postcardIso, reduceMotion, running, searchOpen, selectCountry, selectedIso, setArea, setIntroDone, setSearchOpen, sheetName, sheetRef, sheetVisible, styles, visitedCount, wantCount } = ctx;

  return (
    <View
      style={styles.outerWrapper}
      onLayout={(e) => {
        const { width, height } = e.nativeEvent.layout;
        // a hidden tab (display: none) reports 0x0; keep the last real size so the globe and sheet stay mounted
        if (width > 0 && height > 0) setArea((prev) => (prev.w === width && prev.h === height ? prev : { w: width, h: height }));
      }}
    >
      {area.h > 0 ? (
        <>
          <GlobeView
            ref={globeRef}
            countries={countries}
            selectedIso={selectedIso}
            flagIso={flagIso}
            lang={currentLang}
            running={running}
            autoSpin={!reduceMotion && !selectedIso && !postcardIso && sheetName === 'peek'}
            bottomInset={peekH + dock + LEGEND_H}
            extraLift={extraLift}
            home={homeTarget}
            onPickCountry={selectCountry}
            onIntroDone={() => setIntroDone(true)}
          />
          {introDone && !selectedIso && !postcardIso ? (
            <GlobeLegend visited={visitedCount} lived={livedCount} want={wantCount} lang={currentLang} bottom={peekH + dock} sheetVisible={sheetVisible} />
          ) : null}
          <View style={styles.sheetArea} pointerEvents="box-none">
            <HomeSheet ref={sheetRef} areaHeight={area.h} dock={dock} epoch={gestureEpoch} visible={sheetVisible} onSnapChange={handleSnapChange}>
              {postcardIso ? (
                <PostcardPrompt key={postcardIso} ctx={ctx} iso={postcardIso} />
              ) : selectedIso ? (
                <CountryPanel
                  iso={selectedIso}
                  countries={countries}
                  lang={currentLang}
                  onClose={closeCountry}
                  onEditStatus={(c) => onEditCountry?.(c)}
                  onMoreDetails={(iso) => onSelectCountry(iso)}
                />
              ) : (
                <>
                  <View style={styles.searchRow}>
                    <TouchableOpacity
                      onPress={() => {
                        Haptics.selectionAsync();
                        sheetRef.current?.snapTo('peek');
                        setSearchOpen(true);
                      }}
                      activeOpacity={0.8}
                      style={styles.searchBar}
                      accessibilityRole="search"
                      accessibilityLabel={tHomeScreen('search_country', currentLang)}
                    >
                      <Search size={20} color={colors.text.secondary} />
                      <Text style={styles.searchPlaceholder}>{tHomeScreen('search_country', currentLang)}</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() => {
                        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                        onOpenAddModal();
                      }}
                      activeOpacity={0.85}
                      style={styles.plusButton}
                      accessibilityRole="button"
                      accessibilityLabel={tHomeScreen('add_country', currentLang)}
                    >
                      <Plus size={24} color={colors.accent.onAccent} strokeWidth={2.4} />
                    </TouchableOpacity>
                  </View>

                  <TodayStrip ctx={ctx} />
                  <RecentList ctx={ctx} />
                  <DiscoverBanner ctx={ctx} />
                </>
              )}
            </HomeSheet>
          </View>
          <GlobeOverlay lang={currentLang} open={searchOpen} onClose={() => setSearchOpen(false)} onPickCountry={selectCountry} />
        </>
      ) : null}
    </View>
  );
}

export default React.memo(HomeScreen);
