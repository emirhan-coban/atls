import Svg, { Path } from 'react-native-svg';
import { useTheme } from '../../theme/ThemeContext';

/** The small orange flag of the brand: the same shape that stands on the globe. */
export default function FlagMark({ size = 30, pole }: { size?: number; pole?: string }) {
  const { colors } = useTheme();
  return (
    <Svg width={(size * 27) / 40} height={size} viewBox="0 0 27 40">
      <Path d="M1.5 1.5V38.5" stroke={pole ?? colors.map.lived} strokeWidth={2.4} strokeLinecap="round" />
      <Path d="M2.7 2H26.5L20.5 10L26.5 18H2.7Z" fill={colors.flag} />
    </Svg>
  );
}
