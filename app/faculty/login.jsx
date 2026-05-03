import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, Alert, StyleSheet, Text, View } from "react-native";
import { collection, getDocs, limit, query, where } from "firebase/firestore";
import { db } from "../../firebaseConfig";
import AnimatedPressable from "../../components/AnimatedPressable";
import AppHeader from "../../components/AppHeader";
import FormInput from "../../components/FormInput";
import ScreenWrapper from "../../components/ScreenWrapper";
import {
  isExpoGo,
  registerForPushNotifications,
  savePushToken,
  scheduleTimetableNotifications,
} from "../../services/notificationService";
import { signInAndStoreSession } from "../../services/authService";
import { clearLocalSession, logoutUser, saveProfile } from "../../services/sessionService";
import { COLORS, SHADOWS, sharedStyles } from "../../utils/theme";

export default function FacultyLoginScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert("Missing details", "Please enter your faculty email and password.");
      return;
    }

    try {
      setLoading(true);
      const normalizedEmail = email.trim().toLowerCase();
      await signInAndStoreSession({
        email: normalizedEmail,
        password,
        role: "faculty",
      });

      const facultyQuery = query(collection(db, "faculty"), where("email", "==", normalizedEmail), limit(1));
      const facultySnapshot = await getDocs(facultyQuery);

      if (facultySnapshot.empty) {
        await logoutUser();
        Alert.alert("Access denied", "This account is not registered as faculty.");
        return;
      }

      const faculty = { id: facultySnapshot.docs[0].id, ...facultySnapshot.docs[0].data() };
      if (!faculty.isActive) {
        await logoutUser();
        Alert.alert("Account deactivated", "Your faculty account has been deactivated.");
        return;
      }

      await saveProfile({ ...faculty, role: "faculty" });
      try {
        if (!isExpoGo) {
          const token = await registerForPushNotifications();
          if (token) {
            await savePushToken(normalizedEmail, token, "faculty");
          }
          await scheduleTimetableNotifications(normalizedEmail, "faculty", db);
        }
      } catch (notificationError) {
        console.log("Notification error:", notificationError);
      }
      router.replace("/faculty/classes");
    } catch (error) {
      await clearLocalSession();
      Alert.alert("Login failed", error.message || "Wrong credentials or network issue.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScreenWrapper contentContainerStyle={styles.container}>
      <AppHeader title="Faculty Login" subtitle="Manage classes, attendance, and reports" />
      <View style={styles.formWrap}>
        <View style={styles.card}>
          <View style={styles.glow} />
          <View style={styles.iconWrap}>
            <Ionicons name="person" size={42} color={COLORS.primary} />
          </View>
          <Text style={styles.title}>Faculty Login</Text>
          <Text style={styles.pill}>Teaching Workspace</Text>
          <Text style={styles.subtitle}>Step into a presentation-ready workspace for classes, schedules, live QR attendance, and reports.</Text>
          <FormInput
            label="Email"
            icon="mail-outline"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            placeholder="faculty@university.com"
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
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: "rgba(106,167,232,0.10)",
    top: -52,
    right: -46,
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
