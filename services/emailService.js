const EMAILJS_URL = "https://api.emailjs.com/api/v1.0/email/send";
const EMAILJS_SERVICE_ID = "YOUR_SERVICE_ID";
const EMAILJS_PUBLIC_KEY = "YOUR_PUBLIC_KEY";
const WARNING_TEMPLATE_ID = "YOUR_TEMPLATE_ID";
const PARENT_LATE_TEMPLATE_ID = "parent_late_alert";
const FACULTY_LATE_TEMPLATE_ID = "faculty_late_alert";
const HOD_LATE_TEMPLATE_ID = "hod_late_alert";

const sendEmailRequest = async (templateId, templateParams) => {
  const response = await fetch(EMAILJS_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      service_id: EMAILJS_SERVICE_ID,
      template_id: templateId,
      user_id: EMAILJS_PUBLIC_KEY,
      template_params: templateParams,
    }),
  });

  return response.ok;
};

export const sendWarningEmail = async (
  studentEmail,
  parentEmail,
  facultyEmail,
  studentName,
  percentage,
  lateCount
) => {
  try {
    return await sendEmailRequest(WARNING_TEMPLATE_ID, {
      student_name: studentName,
      student_email: studentEmail,
      parent_email: parentEmail || "N/A",
      faculty_email: facultyEmail || "N/A",
      percentage: `${percentage.toFixed(2)}%`,
      lateCount,
    });
  } catch (error) {
    console.warn("EmailJS warning email failed", error);
    return false;
  }
};

export const sendConsecutiveLateAlert = async ({
  studentName,
  studentEmail,
  parentEmail,
  facultyEmail,
  hodEmail,
  subjectName,
  subjectCode,
  consecutiveDates,
}) => {
  const datesText = consecutiveDates.join(", ");
  const deliveries = [];

  try {
    if (parentEmail) {
      deliveries.push(
        sendEmailRequest(PARENT_LATE_TEMPLATE_ID, {
          to_email: parentEmail,
          student_name: studentName,
          student_email: studentEmail,
          subject_name: subjectName,
          subject_code: subjectCode,
          dates: datesText,
          message: `Your child ${studentName} has been marked Late for ${subjectName} for 3 consecutive days (${datesText}). Please ensure timely attendance.`,
        })
      );
    }

    if (facultyEmail) {
      deliveries.push(
        sendEmailRequest(FACULTY_LATE_TEMPLATE_ID, {
          to_email: facultyEmail,
          student_name: studentName,
          student_email: studentEmail,
          subject_name: subjectName,
          subject_code: subjectCode,
          dates: datesText,
          message: `Student ${studentName} has been marked Late for your subject ${subjectName} for 3 consecutive days (${datesText}).`,
        })
      );
    }

    if (hodEmail) {
      deliveries.push(
        sendEmailRequest(HOD_LATE_TEMPLATE_ID, {
          to_email: hodEmail,
          student_name: studentName,
          student_email: studentEmail,
          subject_name: subjectName,
          subject_code: subjectCode,
          dates: datesText,
          message: `Alert: Student ${studentName} (Email: ${studentEmail}) has been marked Late for ${subjectName} for 3 consecutive days (${datesText}). Faculty: ${facultyEmail || "N/A"}`,
        })
      );
    }

    if (!deliveries.length) {
      return false;
    }

    const results = await Promise.all(deliveries);
    return results.every(Boolean);
  } catch (error) {
    console.warn("Consecutive late alert emails failed", error);
    return false;
  }
};
