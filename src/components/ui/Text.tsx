import React, { createContext, useContext } from 'react';
import { StyleSheet, Text as NativeText, TextInput as NativeTextInput, TextInputProps, TextProps, TextStyle } from 'react-native';
import { bodyFont } from '../../theme/typography';

/** True inside another Text: a nested span without its own weight keeps the parent's face. */
const InsideText = createContext(false);

/**
 * iOS and Android pick a face of a custom family by name, not by `fontWeight`, so the weight a style asks for is
 * turned into the matching DM Sans file here. Styles that name a family themselves (headings) keep it.
 */
function faceFor(style: TextStyle | undefined, nested: boolean): TextStyle | null {
  if (style?.fontFamily) return style.fontWeight ? { fontWeight: undefined } : null;
  if (nested && !style?.fontWeight) return null;
  return { fontFamily: bodyFont(style?.fontWeight), fontWeight: undefined };
}

/** Text in the brand face. Use this instead of the one from react-native. */
export function Text({ style, children, ...rest }: TextProps & { ref?: React.Ref<NativeText> }) {
  const nested = useContext(InsideText);
  const face = faceFor(StyleSheet.flatten(style), nested);
  return (
    <NativeText {...rest} style={face ? [style, face] : style}>
      {nested ? children : <InsideText.Provider value>{children}</InsideText.Provider>}
    </NativeText>
  );
}

/** Text field in the brand face. */
export function TextInput({ style, ...rest }: TextInputProps & { ref?: React.Ref<NativeTextInput> }) {
  const face = faceFor(StyleSheet.flatten(style), false);
  return <NativeTextInput {...rest} style={face ? [style, face] : style} />;
}
