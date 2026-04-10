import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { useEffect } from "react";
import { StyleSheet, Text, View } from "react-native";
import ScreenWrapper from "../components/ScreenWrapper";
import RoleButton from "../components/RoleButton";
import { setupNotificationHandler } from "../services/notificationService";
import { COLORS } from "../utils/theme";

export default function HomeScreen() {
  useEffect(() => {
    setupNotificationHandler();
  }, []);

  return (
    <LinearGradient colors={[COLORS.primary, COLORS.secondary, "#B19CD9"]} style={styles.gradient}>
      <ScreenWrapper backgroundColor="transparent" barStyle="light" keyboard={false} contentContainerStyle={styles.container}>
        <View style={styles.hero}>
          <View style={styles.iconWrap}>
            <Ionicons name="school" size={48} color={COLORS.white} />
          </View>
          <Text style={styles.title}>Smart Attendance System</Text>
          <Text style={styles.subtitle}>Select your role to continue</Text>
        </View>

        <View style={styles.buttonList}>
          <RoleButton icon="shield-checkmark-outline" label="Admin Login" onPress={() => router.push("/admin/login")} />
          <RoleButton icon="person-outline" label="Faculty Login" onPress={() => router.push("/faculty/login")} />
          <RoleButton icon="school-outline" label="Student Login" onPress={() => router.push("/student/login")} />
        </View>

        <View style={styles.footer}>
          <MaterialCommunityIcons name="qrcode-scan" size={18} color={COLORS.white} />
          <Text style={styles.footerText}>Realtime attendance, alerts, reports, and QR-powered check-ins.</Text>
        </View>
      </ScreenWrapper>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: {
    flex: 1,
  },
  container: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingVertical: 36,
    justifyContent: "center",
  },
  hero: {
    alignItems: "center",
    marginBottom: 40,
  },
  iconWrap: {
    width: 104,
    height: 104,
    borderRadius: 52,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.18)",
    marginBottom: 20,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.25)",
  },
  title: {
    fontSize: 30,
    fontWeight: "800",
    color: COLORS.white,
    textAlign: "center",
  },
  subtitle: {
    marginTop: 10,
    fontSize: 16,
    color: "rgba(255,255,255,0.88)",
    textAlign: "center",
  },
  buttonList: {
    marginBottom: 24,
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
  },
});
