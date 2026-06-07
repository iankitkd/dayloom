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
    text: "#F3F4F6",
    textSecondary: "#9CA3AF",

    background: "#0F1115",
    backgroundElement: "#171A21",
    backgroundSelected: "#1F2937",

    border: "#2A2F3A",

    primary: "#7CC7A5",
    primarySoft: "#1F3A32",

    accent: "#E6A37A",
    accentSoft: "#3D2A24",

    success: "#4ADE80",
    warning: "#FBBF24",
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
