import { AccessoryWidgetBackground, Gauge, HStack, Image, Spacer, Text, VStack, ZStack } from '@expo/ui/swift-ui';
import {
  background,
  containerBackground,
  font,
  foregroundStyle,
  gaugeStyle,
  lineLimit,
  minimumScaleFactor,
  padding,
  shapes,
  widgetURL,
} from '@expo/ui/swift-ui/modifiers';
import { createWidget, type WidgetEnvironment } from 'expo-widgets';
import type { GameProps } from './widgetData';

/**
 * "Gizli Ülke" widget: home screen (small) and lock screen (circular, rectangular, inline).
 * The lock screen is tinted to one colour by the system, so state is told apart by shape and words, never by colour alone.
 * Pure drawing: texts and the state come in as props from `gameProps`.
 */
const GameWidget = (props: GameProps, environment: WidgetEnvironment) => {
  'widget';
  const family = environment.widgetFamily;

  if (family === 'accessoryInline') {
    return <Text modifiers={[widgetURL(props.url)]}>{props.inline}</Text>;
  }

  if (family === 'accessoryCircular') {
    return (
      <ZStack modifiers={[widgetURL(props.url)]}>
        <AccessoryWidgetBackground />
        <Gauge value={props.done ? 1 : 0} modifiers={[gaugeStyle('circularCapacity')]} currentValueLabel={<Text>{String(props.streak)}</Text>}>
          <Image systemName="flame.fill" />
        </Gauge>
      </ZStack>
    );
  }

  if (family === 'accessoryRectangular') {
    return (
      <VStack alignment="leading" spacing={1} modifiers={[widgetURL(props.url)]}>
        <HStack spacing={4}>
          <Image systemName="flame.fill" size={12} />
          <Text modifiers={[font({ size: 12, weight: 'bold' }), lineLimit(1)]}>{props.lockTitle}</Text>
        </HStack>
        <Text modifiers={[font({ size: 14, weight: 'semibold' }), lineLimit(1), minimumScaleFactor(0.8)]}>{props.lockStatus}</Text>
        <Text modifiers={[font({ size: 12 }), foregroundStyle('rgba(255,255,255,0.7)'), lineLimit(1)]}>{props.lockSub}</Text>
      </VStack>
    );
  }

  // --- home screen, small ---
  const dark = environment.colorScheme !== 'light';
  const petrol = dark ? '#5CC2BC' : '#0E6A6C';
  const ink = dark ? '#F4F1EA' : '#0F2E30';
  const muted = dark ? '#A3B8B7' : '#4B5F61';
  const onPetrol = dark ? '#06201F' : '#FFFFFF';
  const bg = dark ? '#0F1E20' : '#FAF8F3';

  const accent = props.state === 'lost' ? muted : petrol;
  const label = props.state === 'risk' ? props.cta : props.eyebrow;
  const flameColor = props.state === 'lost' ? muted : accent;

  const header = (
    <HStack>
      <Text modifiers={[font({ size: 12, weight: 'medium' }), foregroundStyle(accent), lineLimit(1)]}>
        {label}
      </Text>
      <Spacer />
      {props.state === 'won' ? <Image systemName="checkmark.circle.fill" size={18} color={petrol} /> : null}
      {props.state === 'lost' ? <Image systemName="xmark.circle.fill" size={18} color={muted} /> : null}
    </HStack>
  );

  const middle =
    props.state === 'won' ? (
      <Text modifiers={[font({ size: 50, weight: 'bold' }), foregroundStyle(ink)]}>{props.score}</Text>
    ) : props.state === 'lost' ? (
      <Text modifiers={[font({ size: 24, weight: 'bold' }), foregroundStyle(ink), lineLimit(2), minimumScaleFactor(0.8)]}>{props.headline}</Text>
    ) : (
      <HStack spacing={6}>
        <Image systemName="flame.fill" size={32} color={flameColor} />
        <Text modifiers={[font({ size: 54, weight: 'bold' }), foregroundStyle(ink)]}>{String(props.streak)}</Text>
      </HStack>
    );

  const bottom =
    props.state === 'unplayed' ? (
      <Text
        modifiers={[
          font({ size: 12, weight: 'bold' }),
          foregroundStyle(onPetrol),
          padding({ horizontal: 11, vertical: 6 }),
          background(petrol, shapes.capsule()),
        ]}
      >
        {`${props.cta} →`}
      </Text>
    ) : (
      <VStack alignment="leading" spacing={2}>
        {props.state === 'lost' ? null : (
          <Text modifiers={[font({ size: 12, weight: 'semibold' }), foregroundStyle(ink), lineLimit(2), minimumScaleFactor(0.8)]}>
            {props.headline}
          </Text>
        )}
        <Text modifiers={[font({ size: 11, weight: 'medium' }), foregroundStyle(muted), lineLimit(1)]}>{props.sub}</Text>
      </VStack>
    );

  return (
    <VStack alignment="leading" spacing={0} modifiers={[containerBackground(bg, 'widget'), widgetURL(props.url)]}>
      {header}
      <Spacer />
      {middle}
      <Spacer />
      {bottom}
    </VStack>
  );
};

export default createWidget('GameWidget', GameWidget);
