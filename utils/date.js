const pad = (value) => `${value}`.padStart(2, "0");

export const formatDate = (input = new Date()) => {
  const date = input instanceof Date ? input : new Date(input);
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
};

export const parseDateString = (value) => {
  if (!value) {
    return new Date();
  }
  return new Date(`${value}T00:00:00`);
};

export const displayDate = (input, options) =>
  parseDateString(input).toLocaleDateString("en-IN", options || {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

export const monthOptions = [
  { label: "January", value: 0 },
  { label: "February", value: 1 },
  { label: "March", value: 2 },
  { label: "April", value: 3 },
  { label: "May", value: 4 },
  { label: "June", value: 5 },
  { label: "July", value: 6 },
  { label: "August", value: 7 },
  { label: "September", value: 8 },
  { label: "October", value: 9 },
  { label: "November", value: 10 },
  { label: "December", value: 11 },
];

export const yearOptions = (span = 6) => {
  const currentYear = new Date().getFullYear();
  return Array.from({ length: span }, (_, index) => currentYear - 2 + index);
};

export const getMonthRange = (month, year) => {
  const start = new Date(year, month, 1);
  const end = new Date(year, month + 1, 0);
  return {
    start: formatDate(start),
    end: formatDate(end),
  };
};

export const dayOptions = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
export const shortDayOptions = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export const getCurrentDayName = (input = new Date()) => {
  const date = input instanceof Date ? input : new Date(input);
  return dayOptions[(date.getDay() + 6) % 7];
};

export const formatTime = (input) => {
  const date = input instanceof Date ? input : new Date(input);
  return date.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
};

export const parseTimeString = (value) => {
  if (!value) {
    return null;
  }

  const normalized = value.trim().toUpperCase();
  const twelveHourMatch = normalized.match(/^(\d{1,2}):(\d{2})\s?(AM|PM)$/);
  if (twelveHourMatch) {
    let hours = Number(twelveHourMatch[1]);
    const minutes = Number(twelveHourMatch[2]);
    const meridiem = twelveHourMatch[3];

    if (meridiem === "PM" && hours < 12) {
      hours += 12;
    }
    if (meridiem === "AM" && hours === 12) {
      hours = 0;
    }

    return { hours, minutes };
  }

  const twentyFourHourMatch = normalized.match(/^(\d{1,2}):(\d{2})$/);
  if (twentyFourHourMatch) {
    return {
      hours: Number(twentyFourHourMatch[1]),
      minutes: Number(twentyFourHourMatch[2]),
    };
  }

  return null;
};

export const getWeekdayNumber = (dayOfWeek) => {
  const mapping = {
    Sunday: 1,
    Monday: 2,
    Tuesday: 3,
    Wednesday: 4,
    Thursday: 5,
    Friday: 6,
    Saturday: 7,
  };

  return mapping[dayOfWeek] || 1;
};

export const getPercentageColor = (percentage) => (percentage >= 75 ? "#27AE60" : "#E74C3C");

export const getStatusColor = (status) => {
  if (status === "Present") {
    return "#27AE60";
  }
  if (status === "Late") {
    return "#E67E22";
  }
  return "#E74C3C";
};
