import React, { useEffect, useState } from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { Globe, Compass, IdCard } from 'lucide-react-native';
import { Text } from './ui/Text';
import { makeStyles, useTheme } from '../theme/ThemeContext';

interface BottomNavProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  t?: Record<string, string>;
}

const BAR = 56;

/** Height of the tab bar including the home indicator strip; screens keep this much clear at the bottom. */
export function useTabBarHeight() {
  const { bottom } = useSafeAreaInsets();
  return BAR + Math.max(bottom - 6, 4);
}

function BottomNav({ activeTab, onTabChange, t }: BottomNavProps) {
  const { colors } = useTheme();
  const styles = useStyles();
  const height = useTabBarHeight();
  // Optimistic tab state for instantaneous visual reaction without waiting for parent tree re-render
  const [selectedTab, setSelectedTab] = useState(activeTab);

  useEffect(() => {
    setSelectedTab(activeTab);
  }, [activeTab]);

  const tabs = [
    { id: 'home', icon: Globe, label: t ? t.navHome : 'My World', active: selectedTab === 'home' },
    { id: 'explore', icon: Compass, label: t ? t.navExplore : 'Explore', active: selectedTab === 'explore' },
    { id: 'profile', icon: IdCard, label: t ? t.navPassport || t.navProfile : 'Passport', active: selectedTab === 'profile' || selectedTab === 'passport' },
  ];

  const handlePress = (id: string) => {
    setSelectedTab(id);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onTabChange(id);
  };

  return (
    <View style={[styles.bar, { height }]} accessibilityRole="tablist">
      {tabs.map(({ id, icon: Icon, label, active }) => (
        <TouchableOpacity
          key={id}
          onPress={() => handlePress(id)}
          delayPressIn={0}
          activeOpacity={0.7}
          accessibilityRole="tab"
          accessibilityLabel={label}
          accessibilityState={{ selected: active }}
          style={styles.tab}
        >
          <Icon size={23} color={active ? colors.accent.base : colors.text.muted} strokeWidth={active ? 2.3 : 2} />
          <Text style={[styles.label, active && styles.labelActive]}>{label}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

const useStyles = makeStyles((colors) => StyleSheet.create({
  bar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 100,
    flexDirection: 'row',
    paddingHorizontal: 20,
    backgroundColor: colors.canvas.surface,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.glass.border,
  },
  tab: { flex: 1, height: BAR, alignItems: 'center', justifyContent: 'center', gap: 4 },
  label: { fontSize: 11, fontWeight: '500', color: colors.text.muted },
  labelActive: { color: colors.accent.base, fontWeight: '700' },
}));

export default React.memo(BottomNav);
