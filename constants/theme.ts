import { StyleSheet } from "react-native";
import { useSelector } from "react-redux";
import type { RootState } from "@/store/store";
import palette from "./palette.json";

// palette.json is the only place colours are written. Tailwind reads it too,
// so `bg-card` in a className and `colors.card` here are always the same.
//
// canvas: the page        card: boxes on it      raised: inputs, icon circles
// ink/muted/faint: text, from strongest to weakest
// accent: main buttons, with onAccent text on them
// accentInk: accent-coloured text and icons      accentSoft: finished items
// bar: the floating tab bar, with onBar icons on it
// hero: the calorie card's gradient, with heroTrack for its empty ring
// danger: deleting and errors only
export type Theme = keyof typeof palette;
export type Colors = (typeof palette)["dark"];

export const useTheme = (): Theme =>
  useSelector((state: RootState) => state.settings.theme);

export const useColors = (): Colors => palette[useTheme()];

// StyleSheet.create for styles that need colours. Returns a hook.
export const themed = <T extends StyleSheet.NamedStyles<T>>(
  create: (colors: Colors) => T & StyleSheet.NamedStyles<any>,
) => {
  const styles = {
    dark: StyleSheet.create(create(palette.dark)),
    light: StyleSheet.create(create(palette.light)),
  };
  return (): T => styles[useTheme()];
};
