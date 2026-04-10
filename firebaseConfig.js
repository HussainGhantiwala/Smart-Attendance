import AsyncStorage from "@react-native-async-storage/async-storage";
import { initializeApp, getApps, getApp } from "firebase/app";
import { initializeAuth, getReactNativePersistence } from "firebase/auth";
import { initializeFirestore } from "firebase/firestore";

// Firebase config
const firebaseConfig = {
  apiKey: "AIzaSyCexsHINrTJZZtskIv6S3dl5BBwIU0CGOI",
  authDomain: "smart-attendance-app-76b65.firebaseapp.com",
  projectId: "smart-attendance-app-76b65",
  storageBucket: "smart-attendance-app-76b65.firebasestorage.app",
  messagingSenderId: "584637339583",
  appId: "1:584637339583:web:b3c52373647dfa45beb30a"
};

// Initialize app ONLY once
const app = getApps().length === 0
  ? initializeApp(firebaseConfig)
  : getApp();

// Initialize auth ONLY once (NO getAuth fallback)
const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage),
});

// Initialize Firestore
const db = initializeFirestore(app, {
  experimentalForceLongPolling: true,
});

export { app, auth, db };
