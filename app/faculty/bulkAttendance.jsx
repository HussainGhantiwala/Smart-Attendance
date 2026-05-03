import { useEffect, useMemo, useState } from "react";
import { Alert, StyleSheet, Text, View } from "react-native";
import { collection, query, where } from "firebase/firestore";
import { useLocalSearchParams } from "expo-router";
import AppHeader from "../../components/AppHeader";
import AnimatedPressable from "../../components/AnimatedPressable";
import EmptyState from "../../components/EmptyState";
import LoadingState from "../../components/LoadingState";
import ScreenWrapper from "../../components/ScreenWrapper";
import { db } from "../../firebaseConfig";
import { useCachedCollection } from "../../hooks/useCachedCollection";
import { checkAlreadyMarked, saveAttendanceRecord, updateAttendanceStats } from "../../services/attendanceService";
import { goBackOrReplace } from "../../utils/navigation";
import { displayDate } from "../../utils/date";
import { COLORS, SHADOWS, sharedStyles } from "../../utils/theme";

const STATUS_OPTIONS = [
  { label: "P", value: "Present", color: COLORS.success },
  { label: "L", value: "Late", color: COLORS.warning },
  { label: "A", value: "Absent", color: COLORS.danger },
];

export default function FacultyBulkAttendanceScreen() {
  const params = useLocalSearchParams();
  const subjectCode = `${params.subjectCode || ""}`;
  const date = `${params.date || ""}`;
  const [statuses, setStatuses] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [infoMessage, setInfoMessage] = useState("");

  const { data: students, loading } = useCachedCollection({
    cacheKey: `@smartattendance/enrollments-${subjectCode}`,
    queryFactory: () => query(collection(db, "enrollments"), where("subjectCode", "==", subjectCode)),
    dependencies: [subjectCode],
    enabled: !!subjectCode,
  });

  const sortedStudents = useMemo(
    () => [...students].sort((a, b) => (a.studentName || "").localeCompare(b.studentName || "")),
    [students]
  );

  useEffect(() => {
    const defaultStatuses = {};
    sortedStudents.forEach((student) => {
      defaultStatuses[student.studentEmail] = "Present";
    });
    setStatuses(defaultStatuses);
  }, [sortedStudents]);

  const submitAll = async () => {
    try {
      setSubmitting(true);
      let savedCount = 0;
      let skippedCount = 0;

      for (const student of sortedStudents) {
        const currentStatus = statuses[student.studentEmail] || "Present";
        const alreadyMarked = await checkAlreadyMarked(student.studentEmail, subjectCode, date, db);
        if (alreadyMarked) {
          skippedCount += 1;
          continue;
        }

        await saveAttendanceRecord({
          db,
          payload: {
            studentEmail: student.studentEmail,
            studentName: student.studentName,
            subjectCode,
            status: currentStatus,
            date,
          },
        });

        await updateAttendanceStats(student.studentEmail, subjectCode, db, currentStatus);
        if (currentStatus === "Late") {
          setInfoMessage("Checking consecutive late pattern...");
        }
        savedCount += 1;
      }

      Alert.alert("Bulk attendance complete", `Saved: ${savedCount}, Skipped already marked: ${skippedCount}`);
      goBackOrReplace("/faculty/classes");
    } catch (error) {
      Alert.alert("Submission failed", error.message || "Unable to submit bulk attendance.");
    } finally {
      setTimeout(() => setInfoMessage(""), 1500);
      setSubmitting(false);
    }
  };

  return (
    <ScreenWrapper contentContainerStyle={styles.container}>
      <AppHeader title={`Bulk - ${subjectCode}`} subtitle={displayDate(date)} fallbackHref="/faculty/classes" />
      <View style={styles.body}>
        <View style={sharedStyles.card}>
          <Text style={styles.infoBanner}>All students default to Present. Tap P/L/A to change.</Text>
          <View style={styles.legendRow}>
            {STATUS_OPTIONS.map((item) => (
              <Text key={item.value} style={[styles.legendText, { color: item.color }]}>
                {item.value}
              </Text>
            ))}
          </View>
        </View>

        {infoMessage ? (
          <View style={styles.messageBanner}>
            <Text style={styles.messageText}>{infoMessage}</Text>
          </View>
        ) : null}

        {loading ? <LoadingState message="Loading students..." /> : null}
        {!loading && sortedStudents.length === 0 ? <EmptyState title="No students enrolled" subtitle="Add students to use bulk attendance." /> : null}
        {!loading &&
          sortedStudents.map((student) => (
            <View key={student.id} style={sharedStyles.card}>
              <View style={styles.studentRow}>
                <View style={styles.avatar}>
                  <Text style={styles.avatarText}>{student.studentName?.charAt(0)?.toUpperCase() || "S"}</Text>
                </View>
                <View style={styles.studentInfo}>
                  <Text style={styles.studentName}>{student.studentName}</Text>
                  <Text style={styles.studentEmail}>{student.studentEmail}</Text>
                </View>
              </View>
              <View style={styles.toggleRow}>
                {STATUS_OPTIONS.map((option) => {
                  const active = (statuses[student.studentEmail] || "Present") === option.value;
                  return (
                    <AnimatedPressable
                      key={option.value}
                      style={[
                        styles.statusButton,
                        {
                          borderColor: option.color,
                          backgroundColor: active ? option.color : COLORS.white,
                        },
                      ]}
                      onPress={() =>
                        setStatuses((current) => ({
                          ...current,
                          [student.studentEmail]: option.value,
                        }))
                      }
                    >
                      <Text style={[styles.statusButtonText, { color: active ? COLORS.white : option.color }]}>
                        {option.label}
                      </Text>
                    </AnimatedPressable>
                  );
                })}
              </View>
            </View>
          ))}

        {sortedStudents.length > 0 ? (
          <AnimatedPressable style={[sharedStyles.button, styles.submitButton]} onPress={submitAll} disabled={submitting}>
            <Text style={sharedStyles.buttonText}>{submitting ? "Submitting..." : "Submit All Attendance"}</Text>
          </AnimatedPressable>
        ) : null}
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
    paddingBottom: 32,
  },
  infoBanner: {
    color: COLORS.primary,
    fontWeight: "700",
    lineHeight: 22,
  },
  legendRow: {
    marginTop: 14,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  legendText: {
    fontWeight: "700",
  },
  messageBanner: {
    backgroundColor: `${COLORS.warning}18`,
    borderRadius: 16,
    padding: 14,
    marginBottom: 12,
  },
  messageText: {
    color: COLORS.warning,
    fontWeight: "800",
  },
  studentRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: `${COLORS.primary}16`,
    marginRight: 12,
    ...SHADOWS.soft,
  },
  avatarText: {
    color: COLORS.primary,
    fontWeight: "700",
    fontSize: 18,
  },
  studentInfo: {
    flex: 1,
  },
  studentName: {
    fontSize: 17,
    fontWeight: "700",
    color: COLORS.dark,
  },
  studentEmail: {
    marginTop: 4,
    color: COLORS.muted,
  },
  toggleRow: {
    flexDirection: "row",
    gap: 10,
    marginTop: 14,
  },
  statusButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
    ...SHADOWS.soft,
  },
  statusButtonText: {
    fontWeight: "800",
    fontSize: 15,
  },
  submitButton: {
    marginTop: 8,
    marginBottom: 16,
  },
});
