import { HStack, ProgressView, Spacer, Text, VStack } from '@expo/ui/swift-ui';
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
import type { PassportProps } from './widgetData';

/**
 * Home screen "Pasaport" widget (small and medium). Pure drawing: every number and text comes in as props from
 * `passportProps`. Widgets run in an isolated runtime, so constants live inside the function.
 */
const PassportWidget = (props: PassportProps, environment: WidgetEnvironment) => {
  'widget';
  const dark = environment.colorScheme !== 'light';
  const petrol = dark ? '#5CC2BC' : '#0E6A6C';
  const ink = dark ? '#F4F1EA' : '#0F2E30';
  const muted = dark ? '#A3B8B7' : '#4B5F61';
  const tile = dark ? 'rgba(226,244,240,0.09)' : 'rgba(92,78,44,0.08)';
  const bg = dark ? '#0F1E20' : '#FAF8F3';

  const brand = (
    <HStack spacing={0}>
      <Text modifiers={[font({ size: 17, weight: 'bold' }), foregroundStyle(ink)]}>atls</Text>
      <Text modifiers={[font({ size: 17, weight: 'bold' }), foregroundStyle(petrol)]}>.</Text>
    </HStack>
  );

  const figure = (
    <VStack alignment="leading" spacing={2}>
      <Text modifiers={[font({ size: 12, weight: 'medium' }), foregroundStyle(petrol)]}>{props.eyebrow}</Text>
      <HStack alignment="lastTextBaseline" spacing={4}>
        <Text modifiers={[font({ size: 54, weight: 'bold' }), foregroundStyle(ink), lineLimit(1), minimumScaleFactor(0.6)]}>
          {String(props.count)}
        </Text>
        <Text modifiers={[font({ size: 19, weight: 'semibold' }), foregroundStyle(petrol)]}>{props.unit}</Text>
      </HStack>
    </VStack>
  );

  const progress = (
    <VStack alignment="leading" spacing={5}>
      <ProgressView value={props.percent / 100} modifiers={[tint(petrol)]} />
      <Text modifiers={[font({ size: 11, weight: 'medium' }), foregroundStyle(muted), lineLimit(1), minimumScaleFactor(0.8)]}>
        {props.worldLine}
      </Text>
    </VStack>
  );

  const root = [containerBackground(bg, 'widget'), widgetURL(props.url)];

  if (environment.widgetFamily === 'systemMedium') {
    const flagCell = (flag: string, key: string) => (
      <Text
        key={key}
        modifiers={[
          font({ size: 23 }),
          frame({ width: 48, height: 34 }),
          background(tile, shapes.roundedRectangle({ cornerRadius: 12 })),
        ]}
      >
        {flag}
      </Text>
    );
    const flags = props.flags;
    return (
      <HStack spacing={16} modifiers={[...root, padding({ vertical: 4 })]}>
        <VStack alignment="leading" spacing={0} modifiers={[frame({ width: 132 })]}>
          {brand}
          <Spacer />
          {figure}
          <Spacer minLength={6} />
          {progress}
        </VStack>
        <VStack alignment="leading" spacing={6}>
          <Text modifiers={[font({ size: 12, weight: 'medium' }), foregroundStyle(petrol)]}>{props.recentLabel}</Text>
          <HStack spacing={6}>{flags.slice(0, 3).map((f, i) => flagCell(f, `a${i}`))}</HStack>
          <HStack spacing={6}>{flags.slice(3, 6).map((f, i) => flagCell(f, `b${i}`))}</HStack>
          <Spacer minLength={4} />
          <Text modifiers={[font({ size: 12, weight: 'semibold' }), foregroundStyle(muted), lineLimit(1), padding({ top: 0 })]}>
            {props.metaLine}
          </Text>
        </VStack>
      </HStack>
    );
  }

  return (
    <VStack alignment="leading" spacing={0} modifiers={root}>
      {brand}
      <Spacer />
      {figure}
      <Spacer minLength={6} />
      {progress}
    </VStack>
  );
};

export default createWidget('PassportWidget', PassportWidget);
