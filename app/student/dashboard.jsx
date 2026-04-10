import { useEffect, useMemo, useState } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { collection, query, where } from "firebase/firestore";
import { Ionicons } from "@expo/vector-icons";
import { db } from "../../firebaseConfig";
import AppHeader from "../../components/AppHeader";
import EmptyState from "../../components/EmptyState";
import GradientInfoCard from "../../components/GradientInfoCard";
import LoadingState from "../../components/LoadingState";
import ProgressBar from "../../components/ProgressBar";
import ScreenWrapper from "../../components/ScreenWrapper";
import WarningBadge from "../../components/WarningBadge";
import { useCachedCollection } from "../../hooks/useCachedCollection";
import { getProfile, logoutUser } from "../../services/sessionService";
import { COLORS, sharedStyles } from "../../utils/theme";

export default function StudentDashboardScreen() {
  const params = useLocalSearchParams();
  const [profile, setProfile] = useState(null);
  const [profileLoading, setProfileLoading] = useState(true);

  useEffect(() => {
    getProfile()
      .then((value) => {
        if (value) {
          setProfile(value);
        } else if (params.studentEmail) {
          setProfile({
            email: `${params.studentEmail}`,
            name: `${params.studentName || "Student"}`,
          });
        }
      })
      .finally(() => setProfileLoading(false));
  }, [params.studentEmail, params.studentName]);

  const { data: enrollments, loading } = useCachedCollection({
    cacheKey: profile?.email ? `@smartattendance/student-enrollments-${profile.email}` : "@smartattendance/student-enrollments-empty",
    queryFactory: () => query(collection(db, "enrollments"), where("studentEmail", "==", profile.email)),
    dependencies: [profile?.email],
    enabled: !!profile?.email,
  });

  const { data: alerts, loading: alertsLoading } = useCachedCollection({
    cacheKey: profile?.email ? `@smartattendance/student-alerts-${profile.email}` : "@smartattendance/student-alerts-empty",
    queryFactory: () => query(collection(db, "consecutiveLateAlerts"), where("studentEmail", "==", profile.email)),
    dependencies: [profile?.email],
    enabled: !!profile?.email,
  });

  const sortedEnrollments = useMemo(
    () => [...enrollments].sort((a, b) => (a.subjectCode || "").localeCompare(b.subjectCode || "")),
    [enrollments]
  );

  const recentAlerts = useMemo(
    () =>
      [...alerts]
        .sort((a, b) => (b.alertSentAt?.seconds || 0) - (a.alertSentAt?.seconds || 0))
        .slice(0, 3),
    [alerts]
  );

  const overallPercentage = useMemo(() => {
    if (!sortedEnrollments.length) {
      return 0;
    }
    const total = sortedEnrollments.reduce((sum, item) => sum + (item.attendancePercentage || 0), 0);
    return Number((total / sortedEnrollments.length).toFixed(2));
  }, [sortedEnrollments]);

  const handleLogout = async () => {
    await logoutUser();
    router.replace("/");
  };

  const overallStatus = overallPercentage >= 75 ? "Good" : "Low";

  return (
    <ScreenWrapper contentContainerStyle={styles.container}>
      <AppHeader
        title="My Attendance"
        subtitle={profile?.email || "Student dashboard"}
        showBack={false}
        actions={[{ icon: "log-out-outline", onPress: handleLogout }]}
      />
      <View style={styles.body}>
        <GradientInfoCard style={styles.welcomeCard}>
          <View style={styles.welcomeContent}>
            <View>
              <Text style={styles.welcomeName}>{profile?.name || "Student"}</Text>
              <Text style={styles.welcomeEmail}>{profile?.email || "Loading..."}</Text>
            </View>
            <View style={styles.circleWrap}>
              <Text style={styles.circleValue}>{overallPercentage}%</Text>
            </View>
          </View>
        </GradientInfoCard>

        <View style={sharedStyles.card}>
          <View style={styles.progressHeader}>
            <Text style={styles.progressLabel}>Overall Attendance</Text>
            <Text style={[styles.progressValue, { color: overallPercentage >= 75 ? COLORS.success : COLORS.danger }]}>
              {overallPercentage}%
            </Text>
          </View>
          <ProgressBar percentage={overallPercentage} />
          <View style={styles.progressFooter}>
            <Text style={styles.progressMeta}>Total subjects: {sortedEnrollments.length}</Text>
            <Text style={[styles.progressMeta, { color: overallStatus === "Good" ? COLORS.success : COLORS.danger }]}>
              {overallStatus}
            </Text>
          </View>
        </View>

        <TouchableOpacity style={[sharedStyles.card, styles.actionCard]} onPress={() => router.push("/student/timetable")}>
          <Ionicons name="calendar-clear-outline" size={28} color={COLORS.primary} />
          <View style={styles.actionTextWrap}>
            <Text style={styles.actionTitle}>My Timetable</Text>
            <Text style={styles.actionMeta}>View today's classes and your full weekly schedule.</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={COLORS.primary} />
        </TouchableOpacity>

        <TouchableOpacity
          style={[sharedStyles.card, styles.actionCard]}
          onPress={() =>
            router.push({
              pathname: "/student/qrScanner",
              params: {
                studentEmail: profile?.email || "",
                studentName: profile?.name || "",
              },
            })
          }
        >
          <Ionicons name="qr-code-outline" size={28} color={COLORS.primary} />
          <View style={styles.actionTextWrap}>
            <Text style={styles.actionTitle}>Scan QR Attendance</Text>
            <Text style={styles.actionMeta}>Use the live QR code shared by your faculty.</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={COLORS.primary} />
        </TouchableOpacity>

        <Text style={sharedStyles.sectionTitle}>Recent Alerts</Text>
        {alertsLoading ? <LoadingState message="Loading alerts..." /> : null}
        {!alertsLoading && recentAlerts.length === 0 ? (
          <EmptyState
            icon="notifications-off-outline"
            title="No recent alerts"
            subtitle="Consecutive late alerts will appear here if one is issued for your attendance."
          />
        ) : null}
        {!alertsLoading &&
          recentAlerts.map((alert) => (
            <View key={alert.id} style={[sharedStyles.card, styles.alertCard]}>
              <View style={styles.alertHeader}>
                <Ionicons name="warning-outline" size={22} color={COLORS.danger} />
                <Text style={styles.alertTitle}>{alert.subjectName || alert.subjectCode}</Text>
              </View>
              <Text style={styles.alertMeta}>
                Alert sent on {alert.alertSentAt?.toDate ? alert.alertSentAt.toDate().toLocaleDateString("en-IN") : "recently"}
              </Text>
              <Text style={styles.alertMessage}>
                You were marked late consecutively for {alert.subjectName || alert.subjectCode} on {(alert.dates || []).join(", ")}. Email sent to your parent.
              </Text>
            </View>
          ))}

        <Text style={sharedStyles.sectionTitle}>Subject-wise Attendance</Text>
        {profileLoading ? <LoadingState message="Loading profile..." /> : null}
        {loading ? <LoadingState message="Loading your attendance..." /> : null}
        {!profileLoading && !loading && sortedEnrollments.length === 0 ? (
          <EmptyState title="No subjects yet" subtitle="Your enrolled subjects will appear here once your faculty adds you." />
        ) : null}
        {!loading &&
          sortedEnrollments.map((item) => (
            <TouchableOpacity
              key={item.id}
              style={sharedStyles.card}
              onPress={() =>
                router.push({
                  pathname: "/student/history",
                  params: {
                    subjectCode: item.subjectCode,
                    studentEmail: item.studentEmail,
                    studentName: item.studentName,
                  },
                })
              }
            >
              <View style={styles.subjectHeader}>
                <View style={styles.subjectLeft}>
                  <Ionicons name="book-outline" size={22} color={COLORS.primary} />
                  <Text style={styles.subjectCode}>{item.subjectCode}</Text>
                </View>
                <View style={[styles.badge, { backgroundColor: `${(item.attendancePercentage || 0) >= 75 ? COLORS.success : COLORS.danger}18` }]}>
                  <Text style={[styles.badgeText, { color: (item.attendancePercentage || 0) >= 75 ? COLORS.success : COLORS.danger }]}>
                    {item.attendancePercentage || 0}%
                  </Text>
                </View>
              </View>
              <ProgressBar percentage={item.attendancePercentage || 0} />
              <Text style={styles.subjectMeta}>Late count: {item.lateCount || 0}</Text>
              <Text style={styles.subjectHint}>Tap to see history -></Text>
              {(item.attendancePercentage || 0) < 75 ? <WarningBadge label="Attendance below 75%" color={COLORS.danger} /> : null}
              {(item.lateCount || 0) >= 3 ? <WarningBadge label="Late count warning" color={COLORS.warning} /> : null}
            </TouchableOpacity>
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
  welcomeCard: {
    marginBottom: 14,
  },
  welcomeContent: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  welcomeName: {
    fontSize: 24,
    fontWeight: "800",
    color: COLORS.white,
  },
  welcomeEmail: {
    marginTop: 8,
    color: "rgba(255,255,255,0.9)",
  },
  circleWrap: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: COLORS.white,
    alignItems: "center",
    justifyContent: "center",
  },
  circleValue: {
    fontSize: 18,
    fontWeight: "800",
    color: COLORS.primary,
  },
  progressHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  progressLabel: {
    fontSize: 17,
    fontWeight: "700",
    color: COLORS.dark,
  },
  progressValue: {
    fontSize: 20,
    fontWeight: "800",
  },
  progressFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 12,
  },
  progressMeta: {
    color: COLORS.muted,
    fontWeight: "600",
  },
  actionCard: {
    flexDirection: "row",
    alignItems: "center",
  },
  actionTextWrap: {
    flex: 1,
    marginHorizontal: 12,
  },
  actionTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: COLORS.dark,
  },
  actionMeta: {
    marginTop: 6,
    color: COLORS.muted,
  },
  alertCard: {
    borderLeftWidth: 4,
    borderLeftColor: COLORS.danger,
  },
  alertHeader: {
    flexDirection: "row",
    alignItems: "center",
  },
  alertTitle: {
    marginLeft: 8,
    fontSize: 17,
    fontWeight: "700",
    color: COLORS.dark,
  },
  alertMessage: {
    marginTop: 10,
    color: COLORS.dark,
    lineHeight: 21,
  },
  alertMeta: {
    marginTop: 8,
    color: COLORS.muted,
    fontWeight: "600",
  },
  subjectHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  subjectLeft: {
    flexDirection: "row",
    alignItems: "center",
  },
  subjectCode: {
    marginLeft: 10,
    fontSize: 18,
    fontWeight: "700",
    color: COLORS.dark,
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  badgeText: {
    fontWeight: "700",
  },
  subjectMeta: {
    marginTop: 12,
    color: COLORS.dark,
    fontWeight: "600",
  },
  subjectHint: {
    marginTop: 8,
    color: COLORS.secondary,
    fontWeight: "700",
    marginBottom: 10,
  },
});
