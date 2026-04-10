import { useEffect, useMemo, useState } from "react";
import { Alert, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Picker } from "@react-native-picker/picker";
import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import { collection, getDocs, query, where } from "firebase/firestore";
import { useLocalSearchParams } from "expo-router";
import { db } from "../../firebaseConfig";
import AppHeader from "../../components/AppHeader";
import EmptyState from "../../components/EmptyState";
import LoadingState from "../../components/LoadingState";
import ScreenWrapper from "../../components/ScreenWrapper";
import { useCachedCollection } from "../../hooks/useCachedCollection";
import { getProfile } from "../../services/sessionService";
import { displayDate, getMonthRange, monthOptions, yearOptions } from "../../utils/date";
import { COLORS, sharedStyles } from "../../utils/theme";

export default function FacultyMonthlyReportScreen() {
  const params = useLocalSearchParams();
  const [profile, setProfile] = useState(null);
  const [profileLoading, setProfileLoading] = useState(true);
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [selectedSubject, setSelectedSubject] = useState("");
  const [reportRows, setReportRows] = useState([]);
  const [loadingReport, setLoadingReport] = useState(false);

  useEffect(() => {
    getProfile()
      .then(setProfile)
      .finally(() => setProfileLoading(false));
  }, []);

  const classId = `${params.classId || ""}`;

  const { data: subjects, loading: subjectsLoading } = useCachedCollection({
    cacheKey: profile?.email ? `@smartattendance/report-subjects-${profile.email}-${classId}` : "@smartattendance/report-subjects-empty",
    queryFactory: () => {
      if (classId) {
        return query(
          collection(db, "subjects"),
          where("facultyEmail", "==", profile.email),
          where("classId", "==", classId)
        );
      }
      return query(collection(db, "subjects"), where("facultyEmail", "==", profile.email));
    },
    dependencies: [profile?.email, classId],
    enabled: !!profile?.email,
  });

  useEffect(() => {
    if (!selectedSubject && subjects.length > 0) {
      setSelectedSubject(subjects[0].subjectCode);
    }
  }, [subjects, selectedSubject]);

  const sortedSubjects = useMemo(
    () => [...subjects].sort((a, b) => (a.subjectName || "").localeCompare(b.subjectName || "")),
    [subjects]
  );

  const generateReport = async () => {
    if (!selectedSubject) {
      Alert.alert("Choose a subject", "Please select a subject before generating the report.");
      return;
    }

    try {
      setLoadingReport(true);
      const { start, end } = getMonthRange(Number(selectedMonth), Number(selectedYear));

      const [enrollmentSnapshot, attendanceSnapshot] = await Promise.all([
        getDocs(query(collection(db, "enrollments"), where("subjectCode", "==", selectedSubject))),
        getDocs(query(collection(db, "attendance"), where("subjectCode", "==", selectedSubject))),
      ]);

      const attendanceRecords = attendanceSnapshot.docs
        .map((doc) => ({ id: doc.id, ...doc.data() }))
        .filter((item) => item.date >= start && item.date <= end);

      const distinctDates = [...new Set(attendanceRecords.map((item) => item.date))];
      const totalClasses = distinctDates.length;

      const rows = enrollmentSnapshot.docs.map((docItem) => {
        const enrollment = docItem.data();
        const studentRecords = attendanceRecords.filter((record) => record.studentEmail === enrollment.studentEmail);
        const attendedClasses = studentRecords.filter((record) => record.status === "Present" || record.status === "Late").length;
        const lateCount = studentRecords.filter((record) => record.status === "Late").length;
        const percentage = totalClasses > 0 ? Number(((attendedClasses / totalClasses) * 100).toFixed(2)) : 0;

        return {
          studentName: enrollment.studentName,
          totalClasses,
          attendedClasses,
          percentage,
          lateCount,
          status: percentage >= 75 ? "Good" : "Low",
        };
      });

      setReportRows(rows);
      if (rows.length === 0) {
        Alert.alert("No data", "No enrollments were found for the selected subject.");
      }
    } catch (error) {
      Alert.alert("Report failed", error.message || "Unable to generate the report.");
    } finally {
      setLoadingReport(false);
    }
  };

  const exportPdf = async () => {
    if (reportRows.length === 0) {
      Alert.alert("No report", "Generate a report before exporting.");
      return;
    }

    try {
      const subjectInfo = sortedSubjects.find((item) => item.subjectCode === selectedSubject);
      const html = `
        <html>
          <body style="font-family: Arial; padding: 24px;">
            <h1 style="color: ${COLORS.primary};">Monthly Attendance Report</h1>
            <p><strong>Subject:</strong> ${subjectInfo?.subjectName || selectedSubject} (${selectedSubject})</p>
            <p><strong>Month:</strong> ${monthOptions.find((item) => item.value === Number(selectedMonth))?.label} ${selectedYear}</p>
            <table style="width:100%; border-collapse: collapse;" border="1" cellpadding="8">
              <tr>
                <th>Student</th>
                <th>Total Classes</th>
                <th>Attended</th>
                <th>Percentage</th>
                <th>Late Count</th>
                <th>Status</th>
              </tr>
              ${reportRows
                .map(
                  (row) => `
                    <tr>
                      <td>${row.studentName}</td>
                      <td>${row.totalClasses}</td>
                      <td>${row.attendedClasses}</td>
                      <td>${row.percentage}%</td>
                      <td>${row.lateCount}</td>
                      <td>${row.status}</td>
                    </tr>
                  `
                )
                .join("")}
            </table>
          </body>
        </html>
      `;

      const file = await Print.printToFileAsync({ html });
      const shareAvailable = await Sharing.isAvailableAsync();
      if (shareAvailable) {
        await Sharing.shareAsync(file.uri);
      } else {
        Alert.alert("PDF created", `Saved at ${file.uri}`);
      }
    } catch (error) {
      Alert.alert("Export failed", error.message || "Unable to export PDF.");
    }
  };

  return (
    <ScreenWrapper contentContainerStyle={styles.container}>
      <AppHeader title="Monthly Report" subtitle="Generate summary tables and export them to PDF" />
      <View style={styles.body}>
        <View style={sharedStyles.card}>
          <Text style={sharedStyles.label}>Month</Text>
          <View style={styles.pickerWrap}>
            <Picker selectedValue={selectedMonth} onValueChange={setSelectedMonth}>
              {monthOptions.map((month) => (
                <Picker.Item key={month.value} label={month.label} value={month.value} />
              ))}
            </Picker>
          </View>

          <Text style={sharedStyles.label}>Year</Text>
          <View style={styles.pickerWrap}>
            <Picker selectedValue={selectedYear} onValueChange={setSelectedYear}>
              {yearOptions().map((year) => (
                <Picker.Item key={year} label={`${year}`} value={year} />
              ))}
            </Picker>
          </View>

          <Text style={sharedStyles.label}>Subject</Text>
          <View style={styles.pickerWrap}>
            <Picker selectedValue={selectedSubject} onValueChange={setSelectedSubject}>
              {sortedSubjects.map((subject) => (
                <Picker.Item
                  key={subject.id}
                  label={`${subject.subjectName} (${subject.subjectCode})`}
                  value={subject.subjectCode}
                />
              ))}
            </Picker>
          </View>

          <TouchableOpacity style={[sharedStyles.button, styles.actionButton]} onPress={generateReport} disabled={loadingReport}>
            <Text style={sharedStyles.buttonText}>{loadingReport ? "Generating..." : "Generate Report"}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={sharedStyles.secondaryButton} onPress={exportPdf}>
            <Text style={sharedStyles.secondaryButtonText}>Export PDF</Text>
          </TouchableOpacity>
        </View>

        {profileLoading ? <LoadingState message="Loading profile..." /> : null}
        {subjectsLoading ? <LoadingState message="Loading your subjects..." /> : null}
        {!profileLoading && !subjectsLoading && sortedSubjects.length === 0 ? <EmptyState title="No subjects available" subtitle="Add subjects to classes before generating reports." /> : null}
        {loadingReport ? <LoadingState message="Building report..." /> : null}

        {reportRows.length > 0 ? (
          <View style={sharedStyles.card}>
            <Text style={sharedStyles.sectionTitle}>Report Table</Text>
            {reportRows.map((row) => (
              <View key={row.studentName} style={styles.reportRow}>
                <View style={styles.reportLeft}>
                  <Text style={styles.reportName}>{row.studentName}</Text>
                  <Text style={styles.reportMeta}>
                    Total: {row.totalClasses} | Attended: {row.attendedClasses} | Late: {row.lateCount}
                  </Text>
                </View>
                <View style={styles.reportRight}>
                  <Text style={[styles.reportPercentage, { color: row.percentage >= 75 ? COLORS.success : COLORS.danger }]}>
                    {row.percentage}%
                  </Text>
                  <Text style={[styles.reportStatus, { color: row.status === "Good" ? COLORS.success : COLORS.danger }]}>
                    {row.status}
                  </Text>
                </View>
              </View>
            ))}
          </View>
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
  },
  pickerWrap: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    backgroundColor: COLORS.white,
    marginBottom: 16,
    overflow: "hidden",
  },
  actionButton: {
    marginBottom: 12,
  },
  reportRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#F0F0F0",
  },
  reportLeft: {
    flex: 1,
    paddingRight: 12,
  },
  reportName: {
    fontSize: 16,
    fontWeight: "700",
    color: COLORS.dark,
  },
  reportMeta: {
    marginTop: 6,
    color: COLORS.muted,
  },
  reportRight: {
    alignItems: "flex-end",
  },
  reportPercentage: {
    fontSize: 18,
    fontWeight: "800",
  },
  reportStatus: {
    marginTop: 6,
    fontWeight: "700",
  },
});
