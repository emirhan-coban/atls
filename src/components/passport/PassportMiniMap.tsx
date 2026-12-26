import { useEffect, useMemo, useState } from 'react';
import { View, LayoutChangeEvent } from 'react-native';
import { Canvas, Group, Path } from '@shopify/react-native-skia';
import { getMapShapes, loadMapShapes, mergeByColor, MapShape } from '../../utils/mapShapes';
import { worldBounds } from '../../data/worldMapPaths';
import { lonLatToMap } from '../../utils/mapView';
import { labelOfIso } from '../../globe/countryIndex';
import FlagMark from '../ui/FlagMark';
import { Country } from '../../stores/types';
import { useTheme } from '../../theme/ThemeContext';

export interface MapTones {
  land: string;
  visited: string;
  lived: string;
  want: string;
}

const FLAG_SIZE = 22;

/**
 * Small flat world map: land in one colour, each marked country in its status colour. `tones` replaces the theme's map
 * colours (for a map on a coloured card) and `flagIso` stands the orange flag on a country.
 */
export function PassportMiniMap({ countries, tones, flagIso }: { countries: Country[]; tones?: MapTones; flagIso?: string | null }) {
  const { colors } = useTheme();
  const palette: MapTones = tones ?? colors.map;
  const [width, setWidth] = useState(0);
  const [shapes, setShapes] = useState<MapShape[] | null>(getMapShapes());

  useEffect(() => {
    if (shapes) return;
    let alive = true;
    loadMapShapes().then((s) => alive && setShapes(s)).catch(() => {});
    return () => {
      alive = false;
    };
  }, [shapes]);

  const groups = useMemo(() => {
    if (!shapes) return null;
    const colorById = new Map<string, string>();
    for (const c of countries) {
      colorById.set(c.id, palette[c.status]);
    }
    return mergeByColor(shapes, (id) => colorById.get(id) ?? palette.land);
  }, [shapes, countries, palette]);

  const scale = width / worldBounds.width;
  const height = worldBounds.height * scale;
  const spot = useMemo(() => {
    const label = flagIso ? labelOfIso(flagIso) : null;
    return label ? lonLatToMap(label.lon, label.lat) : null;
  }, [flagIso]);

  return (
    <View onLayout={(e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width)} style={{ width: '100%', height: height || 120 }}>
      {groups && width > 0 ? (
        <Canvas style={{ width, height }}>
          <Group transform={[{ scale }]}>
            {Array.from(groups.entries()).map(([color, path]) => (
              <Path key={color} path={path} color={color} />
            ))}
          </Group>
        </Canvas>
      ) : null}
      {groups && spot && width > 0 ? (
        // The foot of the pole stands on the country: it is near the left edge of the flag.
        <View pointerEvents="none" style={{ position: 'absolute', left: spot.x * scale - FLAG_SIZE * 0.04, top: spot.y * scale - FLAG_SIZE * 0.96 }}>
          <FlagMark size={FLAG_SIZE} pole={palette.lived} />
        </View>
      ) : null}
    </View>
  );
}
