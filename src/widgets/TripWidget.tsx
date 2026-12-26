import { HStack, Image, ProgressView, Spacer, Text, VStack } from '@expo/ui/swift-ui';
import {
  background,
  containerBackground,
  font,
  foregroundStyle,
  frame,
  lineLimit,
  minimumScaleFactor,
  padding,
  shapes,
  tint,
  widgetURL,
} from '@expo/ui/swift-ui/modifiers';
import { createWidget, type WidgetEnvironment } from 'expo-widgets';
import type { TripProps } from './widgetData';

/**
 * "Sonraki gezi" widget (small and medium): countdown to the next planned trip, with the checklist progress on medium.
 * Pure drawing: texts come in as props from `tripProps`.
 */
const TripWidget = (props: TripProps, environment: WidgetEnvironment) => {
  'widget';
  const dark = environment.colorScheme !== 'light';
  const petrol = dark ? '#5CC2BC' : '#0E6A6C';
  const ink = dark ? '#F4F1EA' : '#0F2E30';
  const muted = dark ? '#A3B8B7' : '#4B5F61';
  const onPetrol = dark ? '#06201F' : '#FFFFFF';
  const chip = dark ? 'rgba(226,244,240,0.09)' : 'rgba(92,78,44,0.08)';
  const bg = dark ? '#0F1E20' : '#FAF8F3';
  const root = [containerBackground(bg, 'widget'), widgetURL(props.url)];

  const counting = props.kind === 'upcoming' || props.kind === 'ongoing';

  const eyebrow = (
    <Text modifiers={[font({ size: 12, weight: 'medium' }), foregroundStyle(petrol), lineLimit(1)]}>
      {props.eyebrow}
    </Text>
  );

  const middle = counting ? (
    <HStack alignment="lastTextBaseline" spacing={4}>
      <Text modifiers={[font({ size: 54, weight: 'bold' }), foregroundStyle(ink), lineLimit(1), minimumScaleFactor(0.6)]}>
        {String(props.days)}
      </Text>
      <Text modifiers={[font({ size: 19, weight: 'semibold' }), foregroundStyle(petrol)]}>{props.unit}</Text>
    </HStack>
  ) : (
    <Text modifiers={[font({ size: 24, weight: 'bold' }), foregroundStyle(ink), lineLimit(2), minimumScaleFactor(0.8)]}>
      {props.headline}
    </Text>
  );

  const nameBlock = (
    <VStack alignment="leading" spacing={2}>
      <Text modifiers={[font({ size: 20, weight: 'bold' }), foregroundStyle(ink), lineLimit(1), minimumScaleFactor(0.7)]}>{props.country}</Text>
      <Text modifiers={[font({ size: 11, weight: 'medium' }), foregroundStyle(muted), lineLimit(1)]}>
        {props.kind === 'ongoing' ? props.range : props.dateLine}
      </Text>
    </VStack>
  );

  const pill = (text: string, icon?: string) => (
    <HStack spacing={5} modifiers={[padding({ horizontal: 11, vertical: 6 }), background(petrol, shapes.capsule())]}>
      {icon ? <Image systemName={icon as 'airplane'} size={12} color={onPetrol} /> : null}
      <Text modifiers={[font({ size: 12, weight: 'bold' }), foregroundStyle(onPetrol), lineLimit(1)]}>{text}</Text>
    </HStack>
  );

  const bottom =
    props.kind === 'today' ? (
      <VStack alignment="leading" spacing={4}>
        {pill(props.cta, 'airplane')}
        <Text modifiers={[font({ size: 11, weight: 'medium' }), foregroundStyle(muted), lineLimit(1)]}>{props.country}</Text>
      </VStack>
    ) : props.kind === 'empty' ? (
      <VStack alignment="leading" spacing={4}>
        {pill(props.cta)}
        {props.suggestionLine ? (
          <Text modifiers={[font({ size: 11, weight: 'medium' }), foregroundStyle(muted), lineLimit(1), minimumScaleFactor(0.8)]}>
            {props.suggestionLine}
          </Text>
        ) : null}
      </VStack>
    ) : (
      nameBlock
    );

  const small = (
    <VStack alignment="leading" spacing={0} modifiers={root}>
      <HStack>
        {eyebrow}
        <Spacer />
        {props.flag ? <Text modifiers={[font({ size: 24 })]}>{props.flag}</Text> : null}
      </HStack>
      <Spacer />
      {middle}
      <Spacer />
      {bottom}
    </VStack>
  );

  if (environment.widgetFamily !== 'systemMedium' || !counting) return small;

  const cities = props.cities.map((c, i) => (
    <Text
      key={`c${i}`}
      modifiers={[
        font({ size: 11, weight: 'semibold' }),
        foregroundStyle(ink),
        lineLimit(1),
        padding({ horizontal: 9, vertical: 4 }),
        background(chip, shapes.capsule()),
      ]}
    >
      {c}
    </Text>
  ));

  return (
    <HStack spacing={16} modifiers={root}>
      <VStack alignment="leading" spacing={0} modifiers={[frame({ width: 140 })]}>
        <HStack spacing={4}>
          {eyebrow}
        </HStack>
        <Spacer />
        {middle}
        <Spacer />
        <HStack spacing={5}>
          <Text modifiers={[font({ size: 20, weight: 'bold' }), foregroundStyle(ink), lineLimit(1), minimumScaleFactor(0.7)]}>{props.country}</Text>
          {props.flag ? <Text modifiers={[font({ size: 15 })]}>{props.flag}</Text> : null}
        </HStack>
        <Text modifiers={[font({ size: 11, weight: 'medium' }), foregroundStyle(muted), lineLimit(1)]}>{props.range}</Text>
      </VStack>
      <VStack alignment="leading" spacing={8} modifiers={[padding({ leading: 4 })]}>
        <HStack spacing={6}>{cities}</HStack>
        <Spacer />
        {props.total > 0 ? (
          <VStack alignment="leading" spacing={5}>
            <HStack>
              <Text modifiers={[font({ size: 12, weight: 'semibold' }), foregroundStyle(ink)]}>{props.progressLabel}</Text>
              <Spacer />
              <Text modifiers={[font({ size: 12, weight: 'semibold' }), foregroundStyle(petrol)]}>{`${props.done} / ${props.total}`}</Text>
            </HStack>
            <ProgressView value={props.done / props.total} modifiers={[tint(petrol)]} />
          </VStack>
        ) : null}
        {props.nextTask ? (
          <Text modifiers={[font({ size: 11, weight: 'medium' }), foregroundStyle(muted), lineLimit(2)]}>{props.nextTask}</Text>
        ) : null}
      </VStack>
    </HStack>
  );
};

export default createWidget('TripWidget', TripWidget);
