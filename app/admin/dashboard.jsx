import { useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { addDoc, collection, doc, getDocs, limit, query, updateDoc, where } from "firebase/firestore";
import { router } from "expo-router";
import { db } from "../../firebaseConfig";
import AppHeader from "../../components/AppHeader";
import EmptyState from "../../components/EmptyState";
import FormInput from "../../components/FormInput";
import LoadingState from "../../components/LoadingState";
import ScreenWrapper from "../../components/ScreenWrapper";
import { useCachedCollection } from "../../hooks/useCachedCollection";
import { createManagedAuthUser } from "../../services/authService";
import { logoutUser } from "../../services/sessionService";
import { COLORS, sharedStyles } from "../../utils/theme";

export default function AdminDashboardScreen() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [saving, setSaving] = useState(false);
  const [togglingId, setTogglingId] = useState("");

  const { data: faculty, loading } = useCachedCollection({
    cacheKey: "@smartattendance/faculty",
    queryFactory: () => collection(db, "faculty"),
  });

  const sortedFaculty = useMemo(
    () => [...faculty].sort((a, b) => (a.name || "").localeCompare(b.name || "")),
    [faculty]
  );

  const handleLogout = async () => {
    await logoutUser();
    router.replace("/");
  };

  const handleAddFaculty = async () => {
    if (!name.trim() || !email.trim() || !password.trim()) {
      Alert.alert("Missing details", "Faculty name, email, and password are required.");
      return;
    }

    try {
      setSaving(true);
      const normalizedEmail = email.trim().toLowerCase();
      const existingQuery = query(collection(db, "faculty"), where("email", "==", normalizedEmail), limit(1));
      const existingSnapshot = await getDocs(existingQuery);

      if (!existingSnapshot.empty) {
        Alert.alert("Already exists", "A faculty member with this email already exists.");
        return;
      }

      await createManagedAuthUser({
        email: normalizedEmail,
        password,
      });

      await addDoc(collection(db, "faculty"), {
        name: name.trim(),
        email: normalizedEmail,
        password,
        isActive: true,
      });

      setName("");
      setEmail("");
      setPassword("");
      Alert.alert("Faculty added", "Faculty account created and activated successfully.");
    } catch (error) {
      if (error.code === "auth/email-already-in-use") {
        try {
          await addDoc(collection(db, "faculty"), {
            name: name.trim(),
            email: email.trim().toLowerCase(),
            password,
            isActive: true,
          });
          setName("");
          setEmail("");
          setPassword("");
          Alert.alert("Faculty added", "Auth account already existed, so the faculty profile was linked.");
        } catch (firestoreError) {
          Alert.alert("Save failed", firestoreError.message || "Unable to save faculty details.");
        }
      } else {
        Alert.alert("Creation failed", error.message || "Unable to create the faculty account.");
      }
    } finally {
      setSaving(false);
    }
  };

  const toggleFaculty = async (item) => {
    try {
      setTogglingId(item.id);
      await updateDoc(doc(db, "faculty", item.id), {
        isActive: !item.isActive,
      });
    } catch (error) {
      Alert.alert("Update failed", error.message || "Unable to update faculty status.");
    } finally {
      setTogglingId("");
    }
  };

  return (
    <ScreenWrapper contentContainerStyle={styles.container}>
      <AppHeader
        title="Admin Dashboard"
        showBack={false}
        actions={[
          { icon: "bar-chart-outline", onPress: () => router.push("/admin/attendance") },
          { icon: "sunny-outline", onPress: () => router.push("/admin/holidays") },
          { icon: "calendar-outline", onPress: () => router.push("/admin/timetable") },
          { icon: "log-out-outline", onPress: handleLogout },
        ]}
      />

      <View style={styles.body}>
        <View style={styles.heroCard}>
          <View>
            <Text style={styles.heroEyebrow}>Administration</Text>
            <Text style={styles.heroTitle}>Build and manage your academic team.</Text>
            <Text style={styles.heroMeta}>Create faculty profiles, control activation, and keep operations organized from one clean dashboard.</Text>
          </View>
          <View style={styles.heroBadge}>
            <Text style={styles.heroBadgeValue}>{sortedFaculty.length}</Text>
            <Text style={styles.heroBadgeLabel}>Faculty</Text>
          </View>
        </View>

        <View style={sharedStyles.card}>
          <Text style={sharedStyles.sectionTitle}>Add New Faculty</Text>
          <FormInput label="Faculty Name" icon="person-outline" value={name} onChangeText={setName} placeholder="Dr. Jane Doe" />
          <FormInput
            label="Faculty Email"
            icon="mail-outline"
            value={email}
            onChangeText={setEmail}
            placeholder="faculty@university.com"
            autoCapitalize="none"
            keyboardType="email-address"
          />
          <FormInput
            label="Password"
            icon="lock-closed-outline"
            value={password}
            onChangeText={setPassword}
            placeholder="Create a password"
            secureTextEntry
          />
          <TouchableOpacity style={sharedStyles.button} onPress={handleAddFaculty} disabled={saving}>
            {saving ? <ActivityIndicator color={COLORS.white} /> : <Text style={sharedStyles.buttonText}>Add Faculty</Text>}
          </TouchableOpacity>
        </View>

        <Text style={sharedStyles.sectionTitle}>Faculty List</Text>
        {loading ? <LoadingState message="Loading faculty..." /> : null}
        {!loading && sortedFaculty.length === 0 ? <EmptyState title="No faculty added yet" subtitle="Create faculty accounts to start assigning classes and subjects." /> : null}

        {!loading &&
          sortedFaculty.map((item) => (
            <View key={item.id} style={[sharedStyles.card, styles.facultyCard]}>
              <View style={styles.facultyRow}>
                <View style={styles.facultyInfo}>
                  <Text style={styles.facultyName}>{item.name}</Text>
                  <Text style={styles.facultyEmail}>{item.email}</Text>
                </View>
                {togglingId === item.id ? (
                  <ActivityIndicator color={COLORS.primary} />
                ) : (
                  <Switch
                    value={!!item.isActive}
                    trackColor={{ false: COLORS.danger, true: COLORS.success }}
                    thumbColor={COLORS.white}
                    onValueChange={() => toggleFaculty(item)}
                  />
                )}
              </View>
              <Text style={[styles.statusText, { color: item.isActive ? COLORS.success : COLORS.danger }]}>
                {item.isActive ? "Active" : "Inactive"}
              </Text>
            </View>
          ))}
      </View>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.background,
  },
  body: {
    padding: 16,
  },
  heroCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderRadius: 28,
    padding: 22,
    marginBottom: 10,
    backgroundColor: COLORS.dark,
    overflow: "hidden",
  },
  heroEyebrow: {
    color: COLORS.accentStrong,
    fontSize: 12,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.4,
  },
  heroTitle: {
    marginTop: 8,
    fontSize: 24,
    fontWeight: "800",
    color: COLORS.white,
    maxWidth: 220,
  },
  heroMeta: {
    marginTop: 10,
    color: "rgba(255,255,255,0.74)",
    lineHeight: 20,
    maxWidth: 220,
  },
  heroBadge: {
    width: 92,
    height: 92,
    borderRadius: 30,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.08)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.10)",
  },
  heroBadgeValue: {
    color: COLORS.white,
    fontSize: 24,
    fontWeight: "800",
  },
  heroBadgeLabel: {
    color: "rgba(255,255,255,0.74)",
    marginTop: 4,
  },
  facultyCard: {
    borderLeftWidth: 5,
    borderLeftColor: COLORS.secondary,
  },
  facultyRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  facultyInfo: {
    flex: 1,
    paddingRight: 12,
  },
  facultyName: {
    fontSize: 17,
    fontWeight: "700",
    color: COLORS.dark,
  },
  facultyEmail: {
    marginTop: 4,
    color: COLORS.muted,
  },
  statusText: {
    marginTop: 12,
    fontWeight: "700",
  },
});
