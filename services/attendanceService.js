import {
  addDoc,
  doc,
  collection,
  getDocs,
  getDoc,
  limit,
  query,
  updateDoc,
  where,
} from "firebase/firestore";
import { sendConsecutiveLateAlert, sendWarningEmail } from "./emailService";

const DAY_IN_MS = 24 * 60 * 60 * 1000;

export const areDatesConsecutive = (date1, date2) => {
  const firstDate = new Date(`${date1}T00:00:00`);
  const secondDate = new Date(`${date2}T00:00:00`);
  const difference = Math.abs(firstDate.getTime() - secondDate.getTime());
  return difference === DAY_IN_MS;
};

export const checkConsecutiveLate = async (studentEmail, subjectCode, db) => {
  try {
    const attendanceQuery = query(
      collection(db, "attendance"),
      where("studentEmail", "==", studentEmail),
      where("subjectCode", "==", subjectCode)
    );
    const attendanceSnapshot = await getDocs(attendanceQuery);
    const lateRecords = attendanceSnapshot.docs
      .map((snapshotItem) => ({ id: snapshotItem.id, ...snapshotItem.data() }))
      .filter((item) => item.status === "Late")
      .sort((a, b) => b.date.localeCompare(a.date));

    if (lateRecords.length < 3) {
      return false;
    }

    const latestThree = lateRecords.slice(0, 3).map((item) => item.date);
    const isConsecutive =
      areDatesConsecutive(latestThree[0], latestThree[1]) &&
      areDatesConsecutive(latestThree[1], latestThree[2]);

    if (!isConsecutive) {
      return false;
    }

    const existingAlertsQuery = query(
      collection(db, "consecutiveLateAlerts"),
      where("studentEmail", "==", studentEmail),
      where("subjectCode", "==", subjectCode)
    );
    const existingAlertsSnapshot = await getDocs(existingAlertsQuery);
    const duplicateAlert = existingAlertsSnapshot.docs.some((snapshotItem) => {
      const data = snapshotItem.data();
      return Array.isArray(data.dates) && data.dates.join("|") === latestThree.join("|");
    });

    if (duplicateAlert) {
      return false;
    }

    const studentQuery = query(collection(db, "students"), where("email", "==", studentEmail), limit(1));
    const subjectQuery = query(collection(db, "subjects"), where("subjectCode", "==", subjectCode), limit(1));
    const settingsRef = doc(db, "settings", "hod_settings");
    const hodFacultyQuery = query(collection(db, "faculty"), where("role", "==", "hod"), limit(1));

    const [studentSnapshot, subjectSnapshot, settingsSnapshot, hodFacultySnapshot] = await Promise.all([
      getDocs(studentQuery),
      getDocs(subjectQuery),
      getDoc(settingsRef),
      getDocs(hodFacultyQuery),
    ]);

    const student = studentSnapshot.empty ? {} : studentSnapshot.docs[0].data();
    const subject = subjectSnapshot.empty ? {} : subjectSnapshot.docs[0].data();
    const hodEmail =
      settingsSnapshot.exists()
        ? settingsSnapshot.data()?.hodEmail || ""
        : hodFacultySnapshot.empty
          ? ""
          : hodFacultySnapshot.docs[0].data()?.email || "";

    const parentEmail = student.parentEmail || "";
    const facultyEmail = subject.facultyEmail || "";
    const subjectName = subject.subjectName || subjectCode;
    const studentName = student.name || lateRecords[0]?.studentName || "Student";
    const alertRecipients = [parentEmail, facultyEmail, hodEmail].filter(Boolean);

    if (typeof sendConsecutiveLateAlert === "function") {
      await sendConsecutiveLateAlert({
        studentName,
        studentEmail,
        parentEmail,
        facultyEmail,
        hodEmail,
        subjectName,
        subjectCode,
        consecutiveDates: latestThree,
      });
    }

    await addDoc(collection(db, "consecutiveLateAlerts"), {
      studentEmail,
      studentName,
      subjectCode,
      subjectName,
      dates: latestThree,
      alertSentAt: new Date(),
      alertSentTo: alertRecipients,
    });

    return true;
  } catch (error) {
    console.error("checkConsecutiveLate failed", error);
    return false;
  }
};

export const updateAttendanceStats = async (studentEmail, subjectCode, db, markedStatus = "") => {
  try {
    const attendanceQuery = query(
      collection(db, "attendance"),
      where("studentEmail", "==", studentEmail),
      where("subjectCode", "==", subjectCode)
    );
    const attendanceSnapshot = await getDocs(attendanceQuery);
    const records = attendanceSnapshot.docs.map((doc) => doc.data());
    const total = records.length;
    const attended = records.filter((item) => item.status === "Present" || item.status === "Late").length;
    const lateCount = records.filter((item) => item.status === "Late").length;
    const percentage = total > 0 ? Number(((attended / total) * 100).toFixed(2)) : 0;

    const enrollmentQuery = query(
      collection(db, "enrollments"),
      where("studentEmail", "==", studentEmail),
      where("subjectCode", "==", subjectCode),
      limit(1)
    );
    const enrollmentSnapshot = await getDocs(enrollmentQuery);

    if (!enrollmentSnapshot.empty) {
      await updateDoc(enrollmentSnapshot.docs[0].ref, {
        attendancePercentage: percentage,
        lateCount,
      });
    }

    if (percentage < 75 || lateCount >= 3) {
      const studentQuery = query(
        collection(db, "students"),
        where("email", "==", studentEmail),
        limit(1)
      );
      const subjectQuery = query(
        collection(db, "subjects"),
        where("subjectCode", "==", subjectCode),
        limit(1)
      );

      const [studentSnapshot, subjectSnapshot] = await Promise.all([
        getDocs(studentQuery),
        getDocs(subjectQuery),
      ]);

      if (!studentSnapshot.empty) {
        const student = studentSnapshot.docs[0].data();
        const subject = subjectSnapshot.empty ? {} : subjectSnapshot.docs[0].data();
        if (typeof sendWarningEmail === "function") {
          await sendWarningEmail(
            student.email || studentEmail,
            student.parentEmail || "",
            subject.facultyEmail || "",
            student.name || enrollmentSnapshot.docs[0]?.data()?.studentName || "Student",
            percentage,
            lateCount
          );
        }
      }
    }

    if (markedStatus === "Late") {
      await checkConsecutiveLate(studentEmail, subjectCode, db);
    }

    return {
      studentEmail,
      subjectCode,
      total,
      attended,
      lateCount,
      percentage,
    };
  } catch (error) {
    console.error("updateAttendanceStats failed", error);
    throw error;
  }
};

export const checkAlreadyMarked = async (studentEmail, subjectCode, date, db) => {
  try {
    const attendanceQuery = query(
      collection(db, "attendance"),
      where("studentEmail", "==", studentEmail),
      where("subjectCode", "==", subjectCode),
      where("date", "==", date),
      limit(1)
    );
    const snapshot = await getDocs(attendanceQuery);
    return !snapshot.empty;
  } catch (error) {
    console.error("checkAlreadyMarked failed", error);
    throw error;
  }
};

export const isHoliday = async (date, db) => {
  try {
    const holidayQuery = query(collection(db, "holidays"), where("date", "==", date), limit(1));
    const snapshot = await getDocs(holidayQuery);
    return !snapshot.empty;
  } catch (error) {
    console.error("isHoliday failed", error);
    throw error;
  }
};

export const saveAttendanceRecord = async ({ db, payload }) => addDoc(collection(db, "attendance"), payload);
