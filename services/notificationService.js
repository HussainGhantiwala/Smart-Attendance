import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Notifications from "expo-notifications";
import Constants from "expo-constants";
import { Platform } from "react-native";
import { collection, getDocs, query, setDoc, doc, where } from "firebase/firestore";
import { db as defaultDb } from "../firebaseConfig";
import { getCurrentDayName, getWeekdayNumber, parseTimeString } from "../utils/date";

const STORAGE_PREFIX = "@smartattendance/notifications";
export const isExpoGo = Constants.appOwnership === "expo";
let handlerConfigured = false;

const getStorageKey = (userEmail, role) => `${STORAGE_PREFIX}/${role}/${userEmail}`;

const getEntriesForUser = async (userEmail, role, firestoreDb) => {
  if (role === "faculty") {
    const snapshot = await getDocs(
      query(collection(firestoreDb, "timetable"), where("facultyEmail", "==", userEmail))
    );
    return snapshot.docs.map((item) => ({ id: item.id, ...item.data() }));
  }

  const enrollmentSnapshot = await getDocs(
    query(collection(firestoreDb, "enrollments"), where("studentEmail", "==", userEmail))
  );
  const subjectCodes = enrollmentSnapshot.docs.map((item) => item.data().subjectCode).filter(Boolean);

  if (!subjectCodes.length) {
    return [];
  }

  const timetableSnapshot = await getDocs(collection(firestoreDb, "timetable"));
  return timetableSnapshot.docs
    .map((item) => ({ id: item.id, ...item.data() }))
    .filter((item) => subjectCodes.includes(item.subjectCode));
};

const getReminderTrigger = (entry) => {
  const parsedTime = parseTimeString(entry.startTime);
  if (!parsedTime) {
    return null;
  }

  let hour = parsedTime.hours;
  let minute = parsedTime.minutes - 15;
  let weekday = getWeekdayNumber(entry.dayOfWeek || getCurrentDayName());

  if (minute < 0) {
    minute += 60;
    hour -= 1;
  }

  if (hour < 0) {
    hour += 24;
    weekday -= 1;
    if (weekday < 1) {
      weekday = 7;
    }
  }

  return {
    weekday,
    hour,
    minute,
    repeats: true,
    ...(Platform.OS === "android" ? { channelId: "default" } : {}),
  };
};

export const registerForPushNotifications = async () => {
  if (isExpoGo) {
    console.log("Push notifications disabled in Expo Go");
    return null;
  }

  try {
    if (Platform.OS === "android") {
      await Notifications.setNotificationChannelAsync("default", {
        name: "default",
        importance: Notifications.AndroidImportance.MAX,
      });
    }

    const existing = await Notifications.getPermissionsAsync();
    let finalStatus = existing.status;

    if (existing.status !== "granted") {
      const requested = await Notifications.requestPermissionsAsync();
      finalStatus = requested.status;
    }

    if (finalStatus !== "granted") {
      return null;
    }

    const tokenResponse = await Notifications.getExpoPushTokenAsync();
    return tokenResponse.data || null;
  } catch (error) {
    console.log("Notification error:", error);
    return null;
  }
};

export const savePushToken = async (userEmail, token, role) => {
  try {
    if (!userEmail || !token || !role) {
      return false;
    }

    const safeId = `${role}_${userEmail.replace(/[^a-zA-Z0-9]/g, "_")}`;
    await setDoc(doc(defaultDb, "pushTokens", safeId), {
      email: userEmail,
      token,
      role,
      updatedAt: new Date(),
    });
    return true;
  } catch (error) {
    console.log("Notification error:", error);
    return false;
  }
};

export const scheduleTimetableNotifications = async (userEmail, role, firestoreDb = defaultDb) => {
  if (isExpoGo) {
    console.log("Timetable notifications disabled in Expo Go");
    return [];
  }

  try {
    if (!userEmail || !role) {
      return [];
    }

    const storageKey = getStorageKey(userEmail, role);
    const previousIds = (await AsyncStorage.getItem(storageKey)) || "[]";
    const parsedIds = JSON.parse(previousIds);

    if (Array.isArray(parsedIds) && parsedIds.length > 0) {
      await Promise.all(
        parsedIds.map(async (identifier) => {
          try {
            await Notifications.cancelScheduledNotificationAsync(identifier);
          } catch (error) {
            console.log("Notification error:", error);
          }
        })
      );
    }

    const entries = await getEntriesForUser(userEmail, role, firestoreDb);
    const scheduledIds = [];

    for (const entry of entries) {
      const trigger = getReminderTrigger(entry);
      if (!trigger) {
        continue;
      }

      const identifier = `${entry.subjectCode || "subject"}-${entry.dayOfWeek || getCurrentDayName()}`;
      const id = await Notifications.scheduleNotificationAsync({
        content: {
          title: "Class Reminder",
          body:
            role === "faculty"
              ? `Your ${entry.subjectName} class starts in 15 minutes!`
              : `${entry.subjectName} class starts in 15 minutes!`,
          data: {
            identifier,
            subjectCode: entry.subjectCode,
            dayOfWeek: entry.dayOfWeek,
            role,
          },
        },
        trigger,
      });
      scheduledIds.push(id);
    }

    await AsyncStorage.setItem(storageKey, JSON.stringify(scheduledIds));
    return scheduledIds;
  } catch (error) {
    console.log("Notification error:", error);
    return [];
  }
};

export const cancelAllNotifications = async () => {
  if (isExpoGo) {
    console.log("Notifications disabled in Expo Go");
    return true;
  }

  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
    return true;
  } catch (error) {
    console.log("Notification error:", error);
    return false;
  }
};

export const setupNotificationHandler = () => {
  if (isExpoGo) {
    console.log("Notification handler disabled in Expo Go");
    return;
  }

  if (handlerConfigured) {
    return;
  }

  try {
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowBanner: true,
        shouldShowList: true,
        shouldPlaySound: true,
        shouldSetBadge: false,
      }),
    });

    handlerConfigured = true;
  } catch (error) {
    console.log("Notification error:", error);
  }
};
