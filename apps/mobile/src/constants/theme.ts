import { Platform } from "react-native";

export const Colors = {
  light: {
    text: "#1D1D1F",
    textSecondary: "#6B7280",

    background: "#F6F4EE",
    backgroundElement: "#FFFFFF",
    backgroundSelected: "#E8F1EC",

    border: "#E5E7EB",

    primary: "#2F6E5B",
    primarySoft: "#DCEBE4",

    accent: "#C9734F",
    accentSoft: "#F4E1D8",

    success: "#3FA26A",
    warning: "#D29A2E",
  },
  dark: {
    text: "#F5F5F4",
    textSecondary: "#A1A1AA",

    background: "#111715",
    backgroundElement: "#1A221F",
    backgroundSelected: "#24312B",

    border: "#2D3A35",

    primary: "#8BC7AE",
    primarySoft: "#21352C",

    accent: "#E3A07A",
    accentSoft: "#402B24",

    success: "#6FD19B",
    warning: "#E6B85C",
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: "system-ui",
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: "ui-serif",
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: "ui-rounded",
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: "ui-monospace",
  },
  default: {
    sans: "normal",
    serif: "serif",
    rounded: "normal",
    mono: "monospace",
  },
  web: {
    sans: "Spline Sans, Inter, system-ui, sans-serif",
    serif: "Georgia, Times New Roman, serif",
    rounded: "SF Pro Rounded, system-ui, sans-serif",
    mono: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 720;
