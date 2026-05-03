import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, Alert, StyleSheet, Text, View } from "react-native";
import AnimatedPressable from "../../components/AnimatedPressable";
import ScreenWrapper from "../../components/ScreenWrapper";
import AppHeader from "../../components/AppHeader";
import FormInput from "../../components/FormInput";
import { ensureAdminAccount, signInAndStoreSession, ADMIN_EMAIL, ADMIN_PASSWORD } from "../../services/authService";
import { COLORS, SHADOWS, sharedStyles } from "../../utils/theme";

export default function AdminLoginScreen() {
  const [email, setEmail] = useState(ADMIN_EMAIL);
  const [password, setPassword] = useState(ADMIN_PASSWORD);
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert("Missing details", "Please enter both email and password.");
      return;
    }

    try {
      setLoading(true);

      if (email.trim().toLowerCase() === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
        await ensureAdminAccount();
      } else {
        await signInAndStoreSession({
          email: email.trim().toLowerCase(),
          password,
          role: "admin",
          profile: { email: email.trim().toLowerCase(), name: "System Admin" },
        });
      }

      router.replace("/admin/dashboard");
    } catch (error) {
      Alert.alert("Login failed", error.message || "Unable to sign in. Please check your credentials.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScreenWrapper contentContainerStyle={styles.container}>
      <AppHeader title="Admin Login" subtitle="Secure portal for attendance management" />
      <View style={styles.formWrap}>
        <View style={styles.card}>
          <View style={styles.glow} />
          <View style={styles.iconWrap}>
            <Ionicons name="shield-checkmark" size={44} color={COLORS.primary} />
          </View>
          <Text style={styles.title}>Admin Login</Text>
          <Text style={styles.pill}>Control Center</Text>
          <Text style={styles.subtitle}>Premium access to faculty management, timetables, attendance controls, and system-wide operations.</Text>
          <FormInput
            label="Email"
            icon="mail-outline"
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
            placeholder="admin@university.com"
          />
          <FormInput
            label="Password"
            icon="lock-closed-outline"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            placeholder="Enter your password"
          />
          <AnimatedPressable style={sharedStyles.button} onPress={handleLogin} disabled={loading}>
            {loading ? <ActivityIndicator color={COLORS.white} /> : <Text style={sharedStyles.buttonText}>Login</Text>}
          </AnimatedPressable>
        </View>
      </View>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
  },
  formWrap: {
    flex: 1,
    paddingHorizontal: 18,
    justifyContent: "center",
  },
  card: {
    ...sharedStyles.card,
    marginVertical: 0,
    paddingTop: 28,
    overflow: "hidden",
  },
  glow: {
    position: "absolute",
    width: 170,
    height: 170,
    borderRadius: 85,
    backgroundColor: "rgba(123,198,255,0.10)",
    top: -60,
    right: -50,
  },
  iconWrap: {
    width: 92,
    height: 92,
    borderRadius: 28,
    alignSelf: "center",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: `${COLORS.primary}14`,
    marginBottom: 18,
    ...SHADOWS.soft,
  },
  title: {
    fontSize: 26,
    fontWeight: "800",
    color: COLORS.dark,
    textAlign: "center",
  },
  pill: {
    alignSelf: "center",
    marginTop: 10,
    marginBottom: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    color: COLORS.secondary,
    backgroundColor: "rgba(43,108,176,0.08)",
    fontWeight: "700",
    fontSize: 12,
    letterSpacing: 0.4,
    textTransform: "uppercase",
  },
  subtitle: {
    color: COLORS.muted,
    textAlign: "center",
    marginTop: 10,
    marginBottom: 24,
    lineHeight: 21,
  },
});
