import React from 'react';
import { StyleProp, TextStyle } from 'react-native';
import { Text } from './Text';

interface HeadingProps {
  children?: React.ReactNode;
  style?: StyleProp<TextStyle>;
  numberOfLines?: number;
}

/** Screen or sheet title: plain ink, announced as a header. The caller's style brings the display face and size. */
export default function Heading({ children, style, numberOfLines }: HeadingProps) {
  return (
    <Text style={style} numberOfLines={numberOfLines} accessibilityRole="header">
      {children}
    </Text>
  );
}
