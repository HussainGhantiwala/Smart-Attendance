import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { useEffect, useRef } from "react";
import { Animated, Easing, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import ScreenWrapper from "../components/ScreenWrapper";
import RoleButton from "../components/RoleButton";
import { isExpoGo, setupNotificationHandler } from "../services/notificationService";
import { COLORS } from "../utils/theme";

export default function HomeScreen() {
  const { width } = useWindowDimensions();
  const compact = width < 380;
  const heroOpacity = useRef(new Animated.Value(0)).current;
  const heroTranslate = useRef(new Animated.Value(18)).current;
  const buttonsOpacity = useRef(new Animated.Value(0)).current;
  const cardsTranslate = useRef(new Animated.Value(26)).current;
  const glowPulse = useRef(new Animated.Value(0.92)).current;

  useEffect(() => {
    try {
      if (!isExpoGo) {
        setupNotificationHandler();
      }
    } catch (notificationError) {
      console.log("Notification error:", notificationError);
    }
    Animated.sequence([
      Animated.parallel([
        Animated.timing(heroOpacity, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        }),
        Animated.timing(heroTranslate, {
          toValue: 0,
          duration: 500,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]),
      Animated.parallel([
        Animated.timing(buttonsOpacity, {
          toValue: 1,
          duration: 450,
          useNativeDriver: true,
        }),
        Animated.timing(cardsTranslate, {
          toValue: 0,
          duration: 450,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]),
    ]).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(glowPulse, {
          toValue: 1.04,
          duration: 1500,
          useNativeDriver: true,
        }),
        Animated.timing(glowPulse, {
          toValue: 0.92,
          duration: 1500,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  return (
    <LinearGradient colors={["#071C33", COLORS.primary, COLORS.secondary]} style={styles.gradient}>
      <View style={styles.topAurora} />
      <View style={styles.goldComet} />
      <View style={styles.gridWash} />
      <ScreenWrapper
        backgroundColor="transparent"
        barStyle="light"
        keyboard={false}
        gradient={false}
        contentContainerStyle={styles.container}
      >
        <Animated.View
          style={[
            styles.hero,
            compact && styles.heroCompact,
            { opacity: heroOpacity, transform: [{ translateY: heroTranslate }] },
          ]}
        >
          <View style={styles.heroBadge}>
            <MaterialCommunityIcons name="star-four-points-outline" size={16} color={COLORS.gold} />
            <Text style={styles.heroBadgeText}>AI-powered academic attendance platform</Text>
          </View>
          <Animated.View style={[styles.glow, { transform: [{ scale: glowPulse }] }]} />
          <View style={[styles.heroPanel, compact && styles.heroPanelCompact]}>
            <View style={styles.heroOrnamentLarge} />
            <View style={styles.heroOrnamentSmall} />
            <View style={styles.iconWrap}>
              <Ionicons name="school" size={48} color={COLORS.white} />
            </View>
            <Text style={[styles.title, compact && styles.titleCompact]}>Smart Attendance</Text>
            <Text style={styles.subtitle}>
              A professional campus-grade experience for QR attendance, live insights, notifications, and role-based dashboards.
            </Text>
            <View style={[styles.metricsRow, compact && styles.metricsRowCompact]}>
              <View style={styles.metricCard}>
                <Text style={styles.metricValue}>3</Text>
                <Text style={styles.metricLabel}>Role Portals</Text>
              </View>
              <View style={styles.metricCard}>
                <Text style={styles.metricValue}>Live</Text>
                <Text style={styles.metricLabel}>Realtime Data</Text>
              </View>
              <View style={styles.metricCard}>
                <Text style={styles.metricValue}>QR</Text>
                <Text style={styles.metricLabel}>Smart Check-in</Text>
              </View>
            </View>
          </View>
        </Animated.View>

        <Animated.View
          style={[
            styles.buttonList,
            { opacity: buttonsOpacity, transform: [{ translateY: cardsTranslate }] },
          ]}
        >
          <Text style={styles.sectionKicker}>Choose your workspace</Text>
          <RoleButton
            icon="shield-checkmark-outline"
            label="Admin Login"
            hint="Manage faculty, timetables, holidays, and attendance controls."
            accentColors={["rgba(255,255,255,0.99)", "rgba(232,244,255,0.95)"]}
            onPress={() => router.push("/admin/login")}
          />
          <RoleButton
            icon="person-outline"
            label="Faculty Login"
            hint="Create classes, monitor students, generate QR, and export reports."
            accentColors={["rgba(255,255,255,0.99)", "rgba(236,247,255,0.95)"]}
            onPress={() => router.push("/faculty/login")}
          />
          <RoleButton
            icon="school-outline"
            label="Student Login"
            hint="Track progress, view alerts, open timetable, and scan attendance QR."
            accentColors={["rgba(255,255,255,0.99)", "rgba(240,248,255,0.95)"]}
            onPress={() => router.push("/student/login")}
          />
        </Animated.View>

        <View style={[styles.highlightsWrap, compact && styles.highlightsWrapCompact]}>
          <View style={styles.highlightCard}>
            <Ionicons name="scan-circle-outline" size={22} color={COLORS.white} />
            <Text style={styles.highlightTitle}>Fast QR Check-ins</Text>
            <Text style={styles.highlightText}>Secure and elegant attendance capture for every lecture.</Text>
          </View>
          <View style={styles.highlightCard}>
            <Ionicons name="analytics-outline" size={22} color={COLORS.white} />
            <Text style={styles.highlightTitle}>Insightful Dashboards</Text>
            <Text style={styles.highlightText}>Attendance trends, alerts, and reports presented clearly.</Text>
          </View>
        </View>

        <View style={styles.footer}>
          <MaterialCommunityIcons name="qrcode-scan" size={18} color={COLORS.white} />
          <Text style={styles.footerText}>Built to look confident, modern, and presentation-ready during project evaluation.</Text>
        </View>
      </ScreenWrapper>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: {
    flex: 1,
  },
  topAurora: {
    position: "absolute",
    top: -120,
    left: -80,
    width: 320,
    height: 320,
    borderRadius: 160,
    backgroundColor: "rgba(123,198,255,0.20)",
  },
  goldComet: {
    position: "absolute",
    top: 120,
    right: -90,
    width: 240,
    height: 240,
    borderRadius: 120,
    backgroundColor: "rgba(242,196,109,0.16)",
  },
  gridWash: {
    position: "absolute",
    left: 24,
    right: 24,
    bottom: 54,
    height: 1,
    backgroundColor: "rgba(255,255,255,0.22)",
    shadowColor: COLORS.accentStrong,
    shadowOffset: { width: 0, height: -80 },
    shadowOpacity: 0.25,
    shadowRadius: 44,
  },
  container: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingVertical: 26,
    justifyContent: "center",
  },
  hero: {
    alignItems: "center",
    marginBottom: 26,
  },
  heroCompact: {
    marginBottom: 18,
  },
  heroBadge: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "center",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: "rgba(255,255,255,0.12)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.18)",
    marginBottom: 16,
  },
  heroBadgeText: {
    marginLeft: 8,
    color: "rgba(255,255,255,0.92)",
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 0.3,
  },
  heroPanel: {
    width: "100%",
    borderRadius: 34,
    paddingHorizontal: 24,
    paddingVertical: 28,
    backgroundColor: "rgba(255,255,255,0.12)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.18)",
    overflow: "hidden",
  },
  heroPanelCompact: {
    paddingHorizontal: 18,
    paddingVertical: 22,
    borderRadius: 28,
  },
  glow: {
    position: "absolute",
    top: 26,
    width: 190,
    height: 190,
    borderRadius: 95,
    backgroundColor: "rgba(123,198,255,0.18)",
    shadowColor: COLORS.white,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 28,
  },
  heroOrnamentLarge: {
    position: "absolute",
    right: -32,
    top: -24,
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: "rgba(255,255,255,0.12)",
  },
  heroOrnamentSmall: {
    position: "absolute",
    left: -18,
    bottom: -20,
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: "rgba(255,255,255,0.08)",
  },
  iconWrap: {
    width: 104,
    height: 104,
    borderRadius: 32,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.20)",
    marginBottom: 20,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.30)",
    alignSelf: "center",
  },
  title: {
    fontSize: 32,
    fontWeight: "800",
    color: COLORS.white,
    textAlign: "center",
  },
  titleCompact: {
    fontSize: 28,
  },
  subtitle: {
    marginTop: 10,
    fontSize: 16,
    color: "rgba(255,255,255,0.88)",
    textAlign: "center",
    lineHeight: 24,
    maxWidth: 330,
    alignSelf: "center",
  },
  metricsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 22,
    gap: 10,
  },
  metricsRowCompact: {
    gap: 7,
  },
  metricCard: {
    flex: 1,
    borderRadius: 20,
    paddingVertical: 14,
    paddingHorizontal: 10,
    backgroundColor: "rgba(255,255,255,0.12)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.14)",
  },
  metricValue: {
    color: COLORS.white,
    fontSize: 18,
    fontWeight: "800",
    textAlign: "center",
  },
  metricLabel: {
    marginTop: 5,
    color: "rgba(255,255,255,0.82)",
    fontSize: 12,
    textAlign: "center",
  },
  buttonList: {
    marginBottom: 22,
  },
  sectionKicker: {
    color: "rgba(255,255,255,0.86)",
    fontSize: 13,
    fontWeight: "700",
    letterSpacing: 0.5,
    textTransform: "uppercase",
    marginBottom: 14,
  },
  highlightsWrap: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 20,
  },
  highlightsWrapCompact: {
    flexDirection: "column",
  },
  highlightCard: {
    flex: 1,
    borderRadius: 24,
    padding: 16,
    backgroundColor: "rgba(255,255,255,0.10)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.16)",
  },
  highlightTitle: {
    marginTop: 12,
    color: COLORS.white,
    fontSize: 15,
    fontWeight: "800",
  },
  highlightText: {
    marginTop: 8,
    color: "rgba(255,255,255,0.80)",
    lineHeight: 19,
    fontSize: 13,
  },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 8,
  },
  footerText: {
    marginLeft: 8,
    color: "rgba(255,255,255,0.86)",
    textAlign: "center",
    lineHeight: 20,
    flex: 1,
    fontSize: 13,
  },
});
