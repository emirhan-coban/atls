import { fonts } from '../theme/typography';
import { makeStyles } from '../theme/ThemeContext';
import { StyleSheet } from 'react-native';

export const useStyles = makeStyles((colors) => StyleSheet.create({
  outerWrapper: { flex: 1, backgroundColor: colors.canvas.base, overflow: 'hidden' },
  sheetArea: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, overflow: 'hidden' },

  searchRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  searchBar: { flex: 1, height: 52, borderRadius: 26, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 18, backgroundColor: colors.glass.fill },
  searchPlaceholder: { fontSize: 16, color: colors.text.secondary },
  plusButton: { width: 52, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.accent.base },

  // recent journeys
  recentList: { marginTop: 10 },
  recentRow: { flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 68 },
  recentArt: { width: 50, height: 50, borderRadius: 14 },
  recentBody: { flex: 1, minWidth: 0 },
  recentName: { fontFamily: fonts.display, fontSize: 17, lineHeight: 22, color: colors.text.primary },
  recentMeta: { fontSize: 13, color: colors.text.secondary, marginTop: 1 },
  recentDate: { fontSize: 13, color: colors.text.secondary },
  viewAll: { minHeight: 44, justifyContent: 'center' },
  viewAllText: { fontSize: 14, fontWeight: '700', color: colors.accent.base },

  emptyRecentCard: { flexDirection: 'row', alignItems: 'center', gap: 14, marginTop: 16, padding: 18, borderRadius: 18, borderWidth: 1.5, borderStyle: 'dashed', borderColor: colors.accent.border },
  emptyRecentText: { flex: 1, fontSize: 15, lineHeight: 21, fontWeight: '500', color: colors.text.primary },

  // link to the travel guide
  guideCard: { flexDirection: 'row', alignItems: 'center', gap: 14, marginTop: 10, padding: 16, borderRadius: 18, backgroundColor: colors.glass.fill },
  guideBody: { flex: 1 },
  guideTitle: { fontSize: 15, fontWeight: '700', color: colors.text.primary },
  guideSub: { fontSize: 13, color: colors.text.secondary, marginTop: 2 },
}));
