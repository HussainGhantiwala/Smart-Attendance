import { useEffect, useMemo, useState } from "react";
import { Alert, Modal, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { addDoc, collection, query, where } from "firebase/firestore";
import { router } from "expo-router";
import { db } from "../../firebaseConfig";
import AppHeader from "../../components/AppHeader";
import EmptyState from "../../components/EmptyState";
import FormInput from "../../components/FormInput";
import LoadingState from "../../components/LoadingState";
import ScreenWrapper from "../../components/ScreenWrapper";
import { useCachedCollection } from "../../hooks/useCachedCollection";
import { getProfile, logoutUser } from "../../services/sessionService";
import { COLORS, sharedStyles } from "../../utils/theme";

export default function FacultyClassesScreen() {
  const [profile, setProfile] = useState(null);
  const [profileLoading, setProfileLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [className, setClassName] = useState("");
  const [section, setSection] = useState("");
  const [totalStudents, setTotalStudents] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getProfile()
      .then(setProfile)
      .finally(() => setProfileLoading(false));
  }, []);

  const { data: classes, loading } = useCachedCollection({
    cacheKey: profile?.email ? `@smartattendance/classes-${profile.email}` : "@smartattendance/classes-empty",
    queryFactory: () => query(collection(db, "classes"), where("facultyEmail", "==", profile.email)),
    dependencies: [profile?.email],
    enabled: !!profile?.email,
  });

  const sortedClasses = useMemo(
    () => [...classes].sort((a, b) => `${a.className}${a.section || ""}`.localeCompare(`${b.className}${b.section || ""}`)),
    [classes]
  );

  const handleLogout = async () => {
    await logoutUser();
    router.replace("/");
  };

  const saveClass = async () => {
    if (!className.trim()) {
      Alert.alert("Class required", "Please enter a class name.");
      return;
    }
    try {
      setSaving(true);
      await addDoc(collection(db, "classes"), {
        className: className.trim(),
        section: section.trim(),
        facultyEmail: profile.email,
        totalStudents: Number(totalStudents) || 0,
      });
      setClassName("");
      setSection("");
      setTotalStudents("");
      setModalVisible(false);
      Alert.alert("Class created", "Your class has been saved successfully.");
    } catch (error) {
      Alert.alert("Save failed", error.message || "Unable to create class.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScreenWrapper contentContainerStyle={styles.container}>
      <AppHeader
        title="My Classes"
        showBack={false}
        subtitle={profile?.name || profile?.email || "Faculty workspace"}
        actions={[
          { icon: "calendar-clear-outline", onPress: () => router.push("/faculty/timetable") },
          { icon: "log-out-outline", onPress: handleLogout },
        ]}
      />

      <View style={styles.body}>
        <View style={styles.heroCard}>
          <View style={styles.heroText}>
            <Text style={styles.heroEyebrow}>Faculty Studio</Text>
            <Text style={styles.heroTitle}>Manage your classes with clarity and confidence.</Text>
            <Text style={styles.heroMeta}>Organize sections, student strength, and attendance workflows from one clean place.</Text>
          </View>
          <View style={styles.heroCount}>
            <Text style={styles.heroCountValue}>{sortedClasses.length}</Text>
            <Text style={styles.heroCountLabel}>Classes</Text>
          </View>
        </View>
        {profileLoading ? <LoadingState message="Loading profile..." /> : null}
        {loading ? <LoadingState message="Loading classes..." /> : null}
        {!profileLoading && !loading && sortedClasses.length === 0 ? <EmptyState title="No classes yet. Create one!" subtitle="Use the + button to add your first class." /> : null}
        {!loading &&
          sortedClasses.map((item) => (
            <TouchableOpacity
              key={item.id}
              style={[sharedStyles.card, styles.classCard]}
              onPress={() =>
                router.push({
                  pathname: "/faculty/classDetail",
                  params: {
                    classId: item.id,
                    className: item.className,
                    section: item.section || "",
                  },
                })
              }
            >
              <Text style={styles.cardTitle}>{item.className}</Text>
              <Text style={styles.cardMeta}>Section: {item.section || "N/A"}</Text>
              <Text style={styles.cardMeta}>Total Students: {item.totalStudents || 0}</Text>
              <Text style={styles.cardHint}>Tap to open attendance tools</Text>
            </TouchableOpacity>
          ))}
      </View>

      <TouchableOpacity style={styles.fab} onPress={() => setModalVisible(true)}>
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>

      <Modal visible={modalVisible} transparent animationType="slide" onRequestClose={() => setModalVisible(false)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={sharedStyles.sectionTitle}>Create New Class</Text>
            <FormInput label="Class Name" icon="business-outline" value={className} onChangeText={setClassName} placeholder="BSc Computer Science" />
            <FormInput label="Section" icon="layers-outline" value={section} onChangeText={setSection} placeholder="A" />
            <FormInput
              label="Total Students"
              icon="people-outline"
              value={totalStudents}
              onChangeText={setTotalStudents}
              placeholder="60"
              keyboardType="number-pad"
            />
            <TouchableOpacity style={sharedStyles.button} onPress={saveClass} disabled={saving}>
              <Text style={sharedStyles.buttonText}>{saving ? "Saving..." : "Save Class"}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[sharedStyles.secondaryButton, styles.cancelButton]} onPress={() => setModalVisible(false)}>
              <Text style={sharedStyles.secondaryButtonText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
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
    backgroundColor: COLORS.dark,
    borderRadius: 28,
    padding: 22,
    marginBottom: 12,
  },
  heroText: {
    flex: 1,
    paddingRight: 14,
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
    color: COLORS.white,
    fontSize: 23,
    fontWeight: "800",
  },
  heroMeta: {
    marginTop: 10,
    color: "rgba(255,255,255,0.72)",
    lineHeight: 20,
  },
  heroCount: {
    width: 92,
    height: 92,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.08)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.10)",
  },
  heroCountValue: {
    color: COLORS.white,
    fontSize: 24,
    fontWeight: "800",
  },
  heroCountLabel: {
    color: "rgba(255,255,255,0.72)",
  },
  classCard: {
    borderLeftWidth: 5,
    borderLeftColor: COLORS.secondary,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: COLORS.dark,
  },
  cardMeta: {
    marginTop: 6,
    color: COLORS.muted,
  },
  cardHint: {
    marginTop: 12,
    color: COLORS.secondary,
    fontWeight: "700",
  },
  fab: {
    position: "absolute",
    right: 20,
    bottom: 28,
    width: 64,
    height: 64,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLORS.primary,
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 14 },
    shadowOpacity: 0.18,
    shadowRadius: 22,
    elevation: 8,
  },
  fabText: {
    color: COLORS.white,
    fontSize: 30,
    fontWeight: "700",
    lineHeight: 32,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.35)",
    justifyContent: "flex-end",
  },
  modalCard: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    padding: 20,
    paddingBottom: 32,
  },
  cancelButton: {
    marginTop: 12,
  },
});
