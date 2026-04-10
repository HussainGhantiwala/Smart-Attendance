import { useEffect, useMemo, useState } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { collection, query, where } from "firebase/firestore";
import AppHeader from "../../components/AppHeader";
import EmptyState from "../../components/EmptyState";
import GradientInfoCard from "../../components/GradientInfoCard";
import LoadingState from "../../components/LoadingState";
import ScreenWrapper from "../../components/ScreenWrapper";
import { db } from "../../firebaseConfig";
import { useCachedCollection } from "../../hooks/useCachedCollection";
import { getProfile } from "../../services/sessionService";
import { dayOptions, getCurrentDayName, shortDayOptions } from "../../utils/date";
import { COLORS, sharedStyles } from "../../utils/theme";

export default function StudentTimetableScreen() {
  const [profile, setProfile] = useState(null);
  const [profileLoading, setProfileLoading] = useState(true);
  const [selectedDay, setSelectedDay] = useState(getCurrentDayName());

  useEffect(() => {
    getProfile()
      .then(setProfile)
      .finally(() => setProfileLoading(false));
  }, []);

  const { data: enrollments, loading: enrollmentsLoading } = useCachedCollection({
    cacheKey: profile?.email ? `@smartattendance/student-timetable-enrollments-${profile.email}` : "@smartattendance/student-timetable-enrollments-empty",
    queryFactory: () => query(collection(db, "enrollments"), where("studentEmail", "==", profile.email)),
    dependencies: [profile?.email],
    enabled: !!profile?.email,
  });

  const { data: timetable, loading: timetableLoading } = useCachedCollection({
    cacheKey: "@smartattendance/student-timetable-all",
    queryFactory: () => collection(db, "timetable"),
  });

  const subjectCodes = useMemo(
    () => enrollments.map((item) => item.subjectCode).filter(Boolean),
    [enrollments]
  );

  const relevantTimetable = useMemo(
    () =>
      timetable
        .filter((item) => subjectCodes.includes(item.subjectCode))
        .sort((a, b) => `${a.dayOfWeek}${a.startTime}`.localeCompare(`${b.dayOfWeek}${b.startTime}`)),
    [timetable, subjectCodes]
  );

  const todayDay = getCurrentDayName();
  const todaysEntries = relevantTimetable.filter((item) => item.dayOfWeek === todayDay);
  const selectedEntries = relevantTimetable.filter((item) => item.dayOfWeek === selectedDay);

  return (
    <ScreenWrapper contentContainerStyle={styles.container}>
      <AppHeader title="My Timetable" subtitle={profile?.email || "Student schedule"} />
      <View style={styles.body}>
        {profileLoading ? <LoadingState message="Loading profile..." /> : null}
        {enrollmentsLoading || timetableLoading ? <LoadingState message="Loading timetable..." /> : null}

        <GradientInfoCard>
          <Text style={styles.highlightTitle}>Today's Timetable</Text>
          <Text style={styles.highlightSubtitle}>{todayDay}</Text>
          {todaysEntries.length === 0 ? (
            <Text style={styles.noClassText}>No classes today</Text>
          ) : (
            todaysEntries.map((item) => (
              <View key={item.id} style={styles.highlightItem}>
                <Text style={styles.highlightName}>{item.subjectName}</Text>
                <Text style={styles.highlightMeta}>{item.startTime} - {item.endTime}</Text>
              </View>
            ))
          )}
        </GradientInfoCard>

        <View style={styles.tabRow}>
          {dayOptions.map((day, index) => {
            const active = selectedDay === day;
            return (
              <TouchableOpacity
                key={day}
                style={[styles.tabButton, active && styles.activeTabButton]}
                onPress={() => setSelectedDay(day)}
              >
                <Text style={[styles.tabText, active && styles.activeTabText]}>{shortDayOptions[index]}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <Text style={sharedStyles.sectionTitle}>{selectedDay}</Text>
        {!timetableLoading && selectedEntries.length === 0 ? (
          <EmptyState title="No classes for this day" subtitle="Your weekly classes will appear here automatically." />
        ) : null}
        {!timetableLoading &&
          selectedEntries.map((item) => (
            <View key={item.id} style={sharedStyles.card}>
              <Text style={styles.entryTitle}>{item.subjectName}</Text>
              <Text style={styles.entryMeta}>{item.subjectCode}</Text>
              <Text style={styles.entryMeta}>{item.startTime} - {item.endTime}</Text>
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
    paddingBottom: 32,
  },
  highlightTitle: {
    fontSize: 22,
    fontWeight: "800",
    color: COLORS.white,
  },
  highlightSubtitle: {
    color: "rgba(255,255,255,0.86)",
    marginTop: 8,
    marginBottom: 10,
  },
  noClassText: {
    color: COLORS.white,
    fontWeight: "600",
  },
  highlightItem: {
    backgroundColor: "rgba(255,255,255,0.14)",
    borderRadius: 12,
    padding: 12,
    marginTop: 10,
  },
  highlightName: {
    color: COLORS.white,
    fontSize: 17,
    fontWeight: "700",
  },
  highlightMeta: {
    color: "rgba(255,255,255,0.88)",
    marginTop: 6,
  },
  tabRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 16,
  },
  tabButton: {
    backgroundColor: COLORS.white,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  activeTabButton: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  tabText: {
    color: COLORS.dark,
    fontWeight: "700",
  },
  activeTabText: {
    color: COLORS.white,
  },
  entryTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: COLORS.dark,
  },
  entryMeta: {
    marginTop: 6,
    color: COLORS.muted,
  },
});
