import React from "react";
import {
  StyleProp,
  StyleSheet,
  Text as RNText,
  TextInput as RNTextInput,
  TextInputProps,
  TextProps,
  TextStyle,
} from "react-native";
import { useColors } from "@/constants/theme";

// React Native text is black unless told otherwise, which can't be read in dark
// mode. Use these instead: they follow the theme unless given a colour.
const HAS_COLOUR =
  /(^|\s)text-(ink|muted|faint|accent|accent-ink|on-accent|danger|on-danger|white)(\s|$)/;

const withColour = (className = "", style?: StyleProp<TextStyle>) =>
  HAS_COLOUR.test(className) || StyleSheet.flatten(style)?.color
    ? className
    : `text-ink ${className}`;

export const Text = ({ className, ...props }: TextProps) => (
  <RNText className={withColour(className, props.style)} {...props} />
);

export const TextInput = ({ className, ...props }: TextInputProps) => {
  const colors = useColors();
  return (
    <RNTextInput
      className={withColour(className, props.style)}
      placeholderTextColor={colors.faint}
      selectionColor={colors.accentInk}
      {...props}
    />
  );
};
