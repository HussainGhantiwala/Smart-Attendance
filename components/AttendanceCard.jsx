import { StyleSheet, Text, View } from "react-native";
import { COLORS, sharedStyles } from "../utils/theme";
import { getPercentageColor } from "../utils/date";
import ProgressBar from "./ProgressBar";
import WarningBadge from "./WarningBadge";

export default function AttendanceCard({ name, email, percentage = 0, lateCount = 0, showWarning = false }) {
  const percentageColor = getPercentageColor(percentage);

  return (
    <View style={sharedStyles.card}>
      <Text style={styles.name}>{name}</Text>
      {email ? <Text style={styles.email}>{email}</Text> : null}
      <View style={styles.row}>
        <Text style={styles.metaLabel}>Attendance</Text>
        <Text style={[styles.percentage, { color: percentageColor }]}>{percentage.toFixed(1)}%</Text>
      </View>
      <ProgressBar percentage={percentage} />
      <View style={styles.bottomRow}>
        <Text style={styles.lateText}>Late Count: {lateCount}</Text>
        {showWarning ? <WarningBadge label="Below 75%" color={COLORS.danger} /> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  name: {
    fontSize: 18,
    fontWeight: "700",
    color: COLORS.dark,
  },
  email: {
    fontSize: 13,
    color: COLORS.muted,
    marginTop: 4,
    marginBottom: 10,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  metaLabel: {
    color: COLORS.muted,
    fontSize: 14,
    fontWeight: "600",
  },
  percentage: {
    fontSize: 18,
    fontWeight: "700",
  },
  bottomRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 12,
    gap: 12,
  },
  lateText: {
    color: COLORS.dark,
    fontWeight: "600",
  },
});
