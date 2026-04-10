import { useMemo } from "react";
import { StyleSheet, Text, View } from "react-native";
import { collection, query, where } from "firebase/firestore";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams } from "expo-router";
import { db } from "../../firebaseConfig";
import AppHeader from "../../components/AppHeader";
import EmptyState from "../../components/EmptyState";
import GradientInfoCard from "../../components/GradientInfoCard";
import LoadingState from "../../components/LoadingState";
import ScreenWrapper from "../../components/ScreenWrapper";
import { useCachedCollection } from "../../hooks/useCachedCollection";
import { displayDate, getStatusColor } from "../../utils/date";
import { COLORS, sharedStyles } from "../../utils/theme";

const ICON_MAP = {
  Present: "checkmark-circle",
  Late: "time",
  Absent: "close-circle",
};

export default function FacultyAttendanceHistoryScreen() {
  const params = useLocalSearchParams();
  const studentEmail = `${params.studentEmail || ""}`;
  const studentName = `${params.studentName || "Student"}`;
  const subjectCode = `${params.subjectCode || ""}`;

  const { data: records, loading } = useCachedCollection({
    cacheKey: `@smartattendance/history-${studentEmail}-${subjectCode}`,
    queryFactory: () =>
      query(
        collection(db, "attendance"),
        where("studentEmail", "==", studentEmail),
        where("subjectCode", "==", subjectCode)
      ),
    dependencies: [studentEmail, subjectCode],
    enabled: !!studentEmail && !!subjectCode,
  });

  const sortedRecords = useMemo(
    () => [...records].sort((a, b) => b.date.localeCompare(a.date)),
    [records]
  );

  return (
    <ScreenWrapper contentContainerStyle={styles.container}>
      <AppHeader title={`History - ${studentName}`} subtitle={subjectCode} />
      <View style={styles.body}>
        <GradientInfoCard>
          <Text style={styles.heroName}>{studentName}</Text>
          <Text style={styles.heroMeta}>{studentEmail}</Text>
          <Text style={styles.heroMeta}>Subject: {subjectCode}</Text>
        </GradientInfoCard>

        <View style={styles.legendRow}>
          {["Present", "Late", "Absent"].map((status) => (
            <View key={status} style={styles.legendItem}>
              <Ionicons name={ICON_MAP[status]} size={16} color={getStatusColor(status)} />
              <Text style={[styles.legendText, { color: getStatusColor(status) }]}>{status}</Text>
            </View>
          ))}
        </View>

        {loading ? <LoadingState message="Loading attendance history..." /> : null}
        {!loading && sortedRecords.length === 0 ? <EmptyState title="No records found" subtitle="Attendance will appear here once it is marked." /> : null}
        {!loading &&
          sortedRecords.map((record) => (
            <View key={record.id} style={sharedStyles.card}>
              <View style={styles.recordRow}>
                <Text style={styles.recordDate}>{displayDate(record.date)}</Text>
                <View style={[styles.statusBadge, { backgroundColor: `${getStatusColor(record.status)}18` }]}>
                  <Ionicons name={ICON_MAP[record.status]} size={16} color={getStatusColor(record.status)} />
                  <Text style={[styles.statusText, { color: getStatusColor(record.status) }]}>{record.status}</Text>
                </View>
              </View>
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
  heroName: {
    fontSize: 24,
    fontWeight: "800",
    color: COLORS.white,
  },
  heroMeta: {
    marginTop: 8,
    color: "rgba(255,255,255,0.88)",
  },
  legendRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 14,
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
  },
  legendText: {
    marginLeft: 6,
    fontWeight: "700",
  },
  recordRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  recordDate: {
    fontSize: 16,
    fontWeight: "700",
    color: COLORS.dark,
  },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 999,
  },
  statusText: {
    marginLeft: 6,
    fontWeight: "700",
  },
});
