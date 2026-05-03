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

export default function StudentLoginScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("student123");
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert("Missing details", "Please enter your student email and password.");
      return;
    }

    try {
      setLoading(true);
      const normalizedEmail = email.trim().toLowerCase();
      await signInAndStoreSession({
        email: normalizedEmail,
        password,
        role: "student",
      });

      const studentQuery = query(collection(db, "students"), where("email", "==", normalizedEmail), limit(1));
      const studentSnapshot = await getDocs(studentQuery);

      if (studentSnapshot.empty) {
        await logoutUser();
        Alert.alert("Login blocked", "Not a registered student.");
        return;
      }

      const student = { id: studentSnapshot.docs[0].id, ...studentSnapshot.docs[0].data() };
      await saveProfile({ ...student, role: "student" });
      try {
        if (!isExpoGo) {
          const token = await registerForPushNotifications();
          if (token) {
            await savePushToken(normalizedEmail, token, "student");
          }
          await scheduleTimetableNotifications(normalizedEmail, "student", db);
        }
      } catch (notificationError) {
        console.log("Notification error:", notificationError);
      }
      router.replace({
        pathname: "/student/dashboard",
        params: {
          studentEmail: student.email,
          studentName: student.name,
        },
      });
    } catch (error) {
      await clearLocalSession();
      Alert.alert("Login failed", error.message || "Wrong credentials or network issue.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScreenWrapper contentContainerStyle={styles.container}>
      <AppHeader title="Student Login" subtitle="Track your attendance and scan QR check-ins" />
      <View style={styles.formWrap}>
        <View style={styles.card}>
          <View style={styles.glow} />
          <View style={styles.iconWrap}>
            <Ionicons name="school" size={42} color={COLORS.primary} />
          </View>
          <Text style={styles.title}>Student Login</Text>
          <Text style={styles.pill}>Smart Student Portal</Text>
          <Text style={styles.helper}>Default password: student123</Text>
          <Text style={styles.subtitle}>A polished mobile-first portal for attendance tracking, timetable access, alerts, and QR check-ins.</Text>
          <FormInput
            label="Email"
            icon="mail-outline"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            placeholder="student@university.com"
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
    backgroundColor: "rgba(123,198,255,0.10)",
    top: -52,
    right: -44,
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
  helper: {
    color: COLORS.secondary,
    textAlign: "center",
    marginTop: 8,
    marginBottom: 8,
    fontWeight: "600",
  },
  subtitle: {
    color: COLORS.muted,
    textAlign: "center",
    marginTop: 4,
    marginBottom: 24,
    lineHeight: 21,
  },
});
