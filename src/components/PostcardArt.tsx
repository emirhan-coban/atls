import { StyleProp, View, ViewStyle } from 'react-native';
import { Image } from 'expo-image';
import Svg, { Circle, Path } from 'react-native-svg';
import { silhouetteFor } from '../game/silhouette';
import { useTheme } from '../theme/ThemeContext';
import { photoUri } from '../utils/photos';

/** Longest side, in map units, under which an outline is only a few rounded points. */
const MIN_OUTLINE = 0.5;

interface Props {
  iso: string;
  /** File name in the app's photo folder; without one the outline of the country is drawn. */
  photo: string | null;
  lived?: boolean;
  style?: StyleProp<ViewStyle>;
}

/** Picture side of a postcard: the traveller's own photo, or the country's shape in the globe colours. */
export default function PostcardArt({ iso, photo, lived, style }: Props) {
  const { colors } = useTheme();
  const shape = photo ? null : silhouetteFor(iso);
  // a handful of microstates are too small for the map data to carry a shape: they get a dot, like on a paper map
  const outline = shape && Math.max(shape.width, shape.height) >= MIN_OUTLINE ? shape : null;
  const fill = lived ? colors.map.lived : colors.map.visited;
  return (
    <View style={[{ overflow: 'hidden', backgroundColor: colors.map.ocean }, style]}>
      {photo ? (
        <Image source={{ uri: photoUri(photo) }} style={{ flex: 1 }} contentFit="cover" cachePolicy="memory" transition={120} />
      ) : outline ? (
        <Svg width="100%" height="100%" viewBox={outline.viewBox} preserveAspectRatio="xMidYMid meet">
          <Path d={outline.d} fill={fill} />
        </Svg>
      ) : (
        <Svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet">
          <Circle cx={50} cy={50} r={11} fill={fill} />
        </Svg>
      )}
    </View>
  );
}
