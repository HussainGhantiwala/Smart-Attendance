const EMAILJS_URL = "https://api.emailjs.com/api/v1.0/email/send";

const EMAILJS_SERVICE_ID = "service_ajca9fq";
const EMAILJS_PUBLIC_KEY = "DXvMWrFi_VE9YFBbX";
const TEMPLATE_ID = "template_ruhqsht";

// 🔥 COMMON EMAIL REQUEST FUNCTION
const sendEmailRequest = async (templateParams) => {
  try {
    console.log("📤 Sending Email:", templateParams);

    const response = await fetch(EMAILJS_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        service_id: EMAILJS_SERVICE_ID,
        template_id: TEMPLATE_ID,
        user_id: EMAILJS_PUBLIC_KEY,
        template_params: templateParams,
      }),
    });

    console.log("📩 Email Status:", response.status);

    if (!response.ok) {
      const err = await response.text();
      console.log("❌ Email Error:", err);
    }

    return response.ok;
  } catch (error) {
    console.log("❌ Email Exception:", error);
    return false;
  }
};



// 🚀 LOW ATTENDANCE EMAIL (<75%)
export const sendWarningEmail = async (
  studentEmail,
  parentEmail,
  facultyEmail,
  studentName,
  percentage,
  lateCount
) => {
  const message = `Attendance is ${percentage}%. Late count: ${lateCount}. Please improve.`;

  const requests = [];

  // 📩 SEND TO STUDENT
  if (studentEmail) {
    requests.push(
      sendEmailRequest({
        student_name: studentName,
        student_email: studentEmail,
        parent_email: parentEmail,
        message,
        name: studentName,
        email: studentEmail,
        to_email: studentEmail,
      })
    );
  }

  // 📩 SEND TO PARENT
  if (parentEmail) {
    requests.push(
      sendEmailRequest({
        student_name: studentName,
        student_email: studentEmail,
        parent_email: parentEmail,
        message,
        name: studentName,
        email: studentEmail,
        to_email: parentEmail,
      })
    );
  }

  const results = await Promise.all(requests);
  return results.every(Boolean);
};



// 🚀 3 CONSECUTIVE LATE ALERT
export const sendConsecutiveLateAlert = async ({
  studentName,
  studentEmail,
  parentEmail,
  facultyEmail,
  hodEmail,
  subjectName,
  consecutiveDates,
}) => {
  const datesText = Array.isArray(consecutiveDates)
    ? consecutiveDates.join(", ")
    : consecutiveDates;

  const msg = `Student ${studentName} was late for 3 consecutive days (${datesText}) in ${subjectName}`;

  // 👇 SEND TO ALL
  const emails = [
    studentEmail,
    parentEmail,
    facultyEmail,
    hodEmail,
  ].filter(Boolean);

  const requests = emails.map((receiver) =>
    sendEmailRequest({
      student_name: studentName,
      student_email: studentEmail,
      parent_email: receiver,
      message: msg,
      name: studentName,
      email: studentEmail,
      to_email: receiver,
    })
  );

  const results = await Promise.all(requests);
  return results.every(Boolean);
};