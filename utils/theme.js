import { StyleSheet } from "react-native";

export const COLORS = {
  primary: "#1F4D8C",
  secondary: "#2B6CB0",
  tertiary: "#6AA7E8",
  accent: "#DDEEFF",
  accentStrong: "#7BC6FF",
  gold: "#F2C46D",
  success: "#27AE60",
  warning: "#E67E22",
  danger: "#E74C3C",
  info: "#2E82FF",
  background: "#F4F8FC",
  backgroundAlt: "#E7F0FB",
  white: "#FFFFFF",
  surface: "rgba(255,255,255,0.92)",
  surfaceStrong: "#FFFFFF",
  glass: "rgba(255,255,255,0.16)",
  dark: "#0F172A",
  darkMuted: "#1E293B",
  border: "#D5E3F3",
  muted: "#64748B",
  mutedLight: "#94A3B8",
  shadow: "#0E2546",
};

export const GRADIENTS = {
  primary: ["#163660", COLORS.primary, COLORS.secondary],
  screen: ["#F8FBFF", "#F2F7FD", "#EAF2FB"],
  header: ["#102B4C", "#194C86", "#2C79C7"],
  hero: ["#0C2444", "#16406F", "#2669AE"],
  spotlight: ["rgba(123,198,255,0.32)", "rgba(255,255,255,0.02)"],
};

export const SPACING = {
  xs: 6,
  sm: 10,
  md: 16,
  lg: 18,
  xl: 24,
  xxl: 32,
};

export const TYPOGRAPHY = {
  title: 24,
  subtitle: 17,
  body: 15,
  small: 13,
};

export const SHADOWS = {
  soft: {
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 18,
    elevation: 4,
  },
  medium: {
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 14 },
    shadowOpacity: 0.12,
    shadowRadius: 24,
    elevation: 7,
  },
  strong: {
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 20 },
    shadowOpacity: 0.18,
    shadowRadius: 30,
    elevation: 10,
  },
};

export function getStatusColor(value) {
  if (value > 75) {
    return COLORS.success;
  }
  if (value >= 50) {
    return COLORS.warning;
  }
  return COLORS.danger;
}

export const sharedStyles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "transparent",
  },
  contentContainer: {
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.xxl,
  },
  header: {
    paddingTop: SPACING.md,
    paddingBottom: SPACING.lg,
    paddingHorizontal: SPACING.lg,
    flexDirection: "row",
    alignItems: "center",
    borderBottomLeftRadius: 34,
    borderBottomRightRadius: 34,
    overflow: "hidden",
    ...SHADOWS.medium,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 24,
    padding: 20,
    marginVertical: 10,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.72)",
    ...SHADOWS.medium,
  },
  button: {
    backgroundColor: COLORS.primary,
    borderRadius: 22,
    paddingVertical: 16,
    paddingHorizontal: 18,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 58,
    ...SHADOWS.medium,
  },
  secondaryButton: {
    backgroundColor: "rgba(255,255,255,0.84)",
    borderRadius: 22,
    paddingVertical: 15,
    paddingHorizontal: 18,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(31,77,140,0.14)",
  },
  input: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 18,
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginBottom: 16,
    backgroundColor: COLORS.white,
  },
  sectionTitle: {
    fontSize: 25,
    fontWeight: "800",
    color: COLORS.dark,
    marginTop: 8,
    marginBottom: 14,
  },
  label: {
    fontSize: 14,
    fontWeight: "700",
    color: COLORS.darkMuted,
    marginBottom: 8,
  },
  buttonText: {
    color: COLORS.white,
    fontWeight: "800",
    fontSize: 16,
  },
  secondaryButtonText: {
    color: COLORS.primary,
    fontWeight: "800",
    fontSize: 16,
  },
});
