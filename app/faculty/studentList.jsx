import { useMemo, useState } from "react";
import { Alert, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { collection, query, where } from "firebase/firestore";
import { router, useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import AppHeader from "../../components/AppHeader";
import AnimatedPressable from "../../components/AnimatedPressable";
import ActionSheetModal from "../../components/ActionSheetModal";
import EmptyState from "../../components/EmptyState";
import LoadingState from "../../components/LoadingState";
import ScreenWrapper from "../../components/ScreenWrapper";
import { db } from "../../firebaseConfig";
import { useCachedCollection } from "../../hooks/useCachedCollection";
import { checkAlreadyMarked, saveAttendanceRecord, updateAttendanceStats } from "../../services/attendanceService";
import { displayDate } from "../../utils/date";
import { COLORS, SHADOWS, sharedStyles } from "../../utils/theme";

export default function FacultyStudentListScreen() {
  const params = useLocalSearchParams();
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [warningMessage, setWarningMessage] = useState("");

  const subjectCode = `${params.subjectCode || ""}`;
  const date = `${params.date || ""}`;

  const { data: students, loading } = useCachedCollection({
    cacheKey: `@smartattendance/enrollments-${subjectCode}`,
    queryFactory: () => query(collection(db, "enrollments"), where("subjectCode", "==", subjectCode)),
    dependencies: [subjectCode],
    enabled: !!subjectCode,
  });

  const { data: alertRecords } = useCachedCollection({
    cacheKey: `@smartattendance/consecutive-alerts-${subjectCode}`,
    queryFactory: () => query(collection(db, "consecutiveLateAlerts"), where("subjectCode", "==", subjectCode)),
    dependencies: [subjectCode],
    enabled: !!subjectCode,
  });

  const sortedStudents = useMemo(
    () => [...students].sort((a, b) => (a.studentName || "").localeCompare(b.studentName || "")),
    [students]
  );

  const recentAlertMap = useMemo(() => {
    const sevenDaysAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
    const map = {};

    alertRecords.forEach((item) => {
      const sentAt = item.alertSentAt?.toDate
        ? item.alertSentAt.toDate().getTime()
        : item.alertSentAt?.seconds
          ? item.alertSentAt.seconds * 1000
          : 0;

      if (sentAt >= sevenDaysAgo) {
        map[item.studentEmail] = item;
      }
    });

    return map;
  }, [alertRecords]);

  const handleMarkPress = async (student) => {
    try {
      const alreadyMarked = await checkAlreadyMarked(student.studentEmail, subjectCode, date, db);
      if (alreadyMarked) {
        setWarningMessage(`${student.studentName} is already marked for ${displayDate(date)}.`);
        setTimeout(() => setWarningMessage(""), 2500);
        return;
      }
      setSelectedStudent(student);
    } catch (error) {
      Alert.alert("Check failed", error.message || "Unable to verify attendance state.");
    }
  };

  const submitStatus = async (status) => {
    if (!selectedStudent) {
      return;
    }

    try {
      setSubmitting(true);
      await saveAttendanceRecord({
        db,
        payload: {
          studentEmail: selectedStudent.studentEmail,
          studentName: selectedStudent.studentName,
          subjectCode,
          status,
          date,
        },
      });

      await updateAttendanceStats(selectedStudent.studentEmail, subjectCode, db, status);
      if (status === "Late") {
        setWarningMessage("Checking consecutive late pattern...");
      }
      Alert.alert("Attendance saved", `${selectedStudent.studentName} marked as ${status}.`);
      setSelectedStudent(null);
      setTimeout(() => setWarningMessage(""), 1500);
    } catch (error) {
      Alert.alert("Save failed", error.message || "Unable to save attendance.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ScreenWrapper contentContainerStyle={styles.container}>
      <AppHeader title={`Students - ${subjectCode}`} subtitle={displayDate(date)} />
      <View style={styles.body}>
        {warningMessage ? (
          <View style={styles.warningBanner}>
            <Text style={styles.warningText}>{warningMessage}</Text>
          </View>
        ) : null}
        {loading ? <LoadingState message="Loading students..." /> : null}
        {!loading && sortedStudents.length === 0 ? (
          <EmptyState title="No students enrolled" subtitle="Add students to this subject to start marking attendance." />
        ) : null}
        {!loading &&
          sortedStudents.map((student) => (
            <View key={student.id} style={sharedStyles.card}>
              <View style={styles.studentTopRow}>
                <AnimatedPressable
                  style={styles.studentInfoWrap}
                  onPress={() =>
                    router.push({
                      pathname: "/faculty/attendanceHistory",
                      params: {
                        studentEmail: student.studentEmail,
                        studentName: student.studentName,
                        subjectCode,
                      },
                    })
                  }
                >
                  <View style={styles.studentIdentity}>
                    <View style={styles.avatar}>
                      <Text style={styles.avatarText}>{student.studentName?.charAt(0)?.toUpperCase() || "S"}</Text>
                    </View>
                    <View style={styles.studentCopy}>
                      <Text style={styles.studentName}>{student.studentName}</Text>
                      <Text style={styles.studentEmail}>{student.studentEmail}</Text>
                    </View>
                  </View>
                </AnimatedPressable>
                {recentAlertMap[student.studentEmail] ? (
                  <TouchableOpacity
                    style={styles.alertBadge}
                    onPress={() =>
                      Alert.alert(
                        "Recent Consecutive Late Alert",
                        `${student.studentName} triggered a consecutive late alert on ${(recentAlertMap[student.studentEmail].dates || []).join(", ")}.`
                      )
                    }
                  >
                    <Ionicons name="warning-outline" size={16} color={COLORS.warning} />
                    <Text style={styles.alertBadgeText}>Alert</Text>
                  </TouchableOpacity>
                ) : null}
              </View>
              <AnimatedPressable style={styles.markButton} onPress={() => handleMarkPress(student)}>
                <Text style={styles.markText}>Mark</Text>
              </AnimatedPressable>
            </View>
          ))}
      </View>

      <TouchableOpacity
        style={styles.fab}
        onPress={() =>
          router.push({
            pathname: "/faculty/addStudent",
            params: { subjectCode },
          })
        }
      >
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>

      <ActionSheetModal
        visible={!!selectedStudent}
        onClose={() => setSelectedStudent(null)}
        title={selectedStudent ? `Mark ${selectedStudent.studentName}` : "Mark Attendance"}
        subtitle={selectedStudent ? selectedStudent.studentEmail : ""}
        actions={[
          {
            label: submitting ? "Saving..." : "Present",
            onPress: () => submitStatus("Present"),
            backgroundColor: COLORS.success,
          },
          {
            label: submitting ? "Saving..." : "Late",
            onPress: () => submitStatus("Late"),
            backgroundColor: COLORS.warning,
          },
          {
            label: submitting ? "Saving..." : "Absent",
            onPress: () => submitStatus("Absent"),
            backgroundColor: COLORS.danger,
          },
          {
            label: "Cancel",
            variant: "secondary",
            onPress: () => setSelectedStudent(null),
          },
        ]}
      />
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
  warningBanner: {
    backgroundColor: `${COLORS.warning}18`,
    borderRadius: 16,
    padding: 14,
    marginBottom: 12,
  },
  warningText: {
    color: COLORS.warning,
    fontWeight: "800",
  },
  studentTopRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 12,
  },
  studentInfoWrap: {
    flex: 1,
  },
  studentIdentity: {
    flexDirection: "row",
    alignItems: "center",
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: `${COLORS.primary}14`,
    marginRight: 12,
    ...SHADOWS.soft,
  },
  avatarText: {
    color: COLORS.primary,
    fontWeight: "800",
    fontSize: 18,
  },
  studentCopy: {
    flex: 1,
  },
  studentName: {
    fontSize: 17,
    fontWeight: "800",
    color: COLORS.dark,
  },
  studentEmail: {
    marginTop: 6,
    color: COLORS.muted,
  },
  alertBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: `${COLORS.warning}18`,
  },
  alertBadgeText: {
    marginLeft: 6,
    color: COLORS.warning,
    fontWeight: "700",
  },
  markButton: {
    marginTop: 14,
    backgroundColor: COLORS.primary,
    borderRadius: 18,
    paddingVertical: 14,
    alignItems: "center",
    ...SHADOWS.medium,
  },
  markText: {
    color: COLORS.white,
    fontWeight: "800",
  },
  fab: {
    position: "absolute",
    right: 20,
    bottom: 28,
    width: 58,
    height: 58,
    borderRadius: 29,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLORS.primary,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 5,
  },
  fabText: {
    color: COLORS.white,
    fontSize: 30,
    fontWeight: "700",
    lineHeight: 32,
  },
});
