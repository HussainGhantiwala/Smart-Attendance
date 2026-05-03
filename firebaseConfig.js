import AsyncStorage from "@react-native-async-storage/async-storage";
import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth, initializeAuth } from "firebase/auth";
import { getFirestore, initializeFirestore } from "firebase/firestore";

// Firebase config
const firebaseConfig = {
  apiKey: "AIzaSyCexsHINrTJZZtskIv6S3dl5BBwIU0CGOI",
  authDomain: "smart-attendance-app-76b65.firebaseapp.com",
  projectId: "smart-attendance-app-76b65",
  storageBucket: "smart-attendance-app-76b65.firebasestorage.app",
  messagingSenderId: "584637339583",
  appId: "1:584637339583:web:b3c52373647dfa45beb30a"
};

const getReactNativePersistence = (storage) => {
  class ReactNativePersistence {
    constructor() {
      this.type = "LOCAL";
    }

    async _isAvailable() {
      try {
        if (!storage) {
          return false;
        }

        await storage.setItem("__firebase_storage_test__", "1");
        await storage.removeItem("__firebase_storage_test__");
        return true;
      } catch {
        return false;
      }
    }

    _set(key, value) {
      return storage.setItem(key, JSON.stringify(value));
    }

    async _get(key) {
      const value = await storage.getItem(key);
      return value ? JSON.parse(value) : null;
    }

    _remove(key) {
      return storage.removeItem(key);
    }

    _addListener() {}

    _removeListener() {}
  }

  ReactNativePersistence.type = "LOCAL";
  return ReactNativePersistence;
};

// Initialize app ONLY once
const app = getApps().length === 0
  ? initializeApp(firebaseConfig)
  : getApp();

let auth;
try {
  auth = initializeAuth(app, {
    persistence: getReactNativePersistence(AsyncStorage),
  });
} catch (error) {
  console.warn("Firebase Auth persistence initialization skipped:", error?.message || error);
  auth = getAuth(app);
}

let db;
try {
  db = initializeFirestore(app, {
    experimentalForceLongPolling: true,
  });
} catch (error) {
  console.warn("Firebase Firestore initialization reused:", error?.message || error);
  db = getFirestore(app);
}

export { app, auth, db };
