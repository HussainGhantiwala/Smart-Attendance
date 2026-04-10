import { signOut } from "firebase/auth";
import { auth } from "../firebaseConfig";
import { getCachedValue, removeCachedValue, setCachedValue } from "./cacheService";

const SESSION_KEY = "@smartattendance/session";
const PROFILE_KEY = "@smartattendance/profile";

export const saveSession = async (payload) => setCachedValue(SESSION_KEY, payload);

export const getSession = async () => getCachedValue(SESSION_KEY, null);

export const saveProfile = async (payload) => setCachedValue(PROFILE_KEY, payload);

export const getProfile = async () => getCachedValue(PROFILE_KEY, null);

export const clearLocalSession = async () => {
  await removeCachedValue(SESSION_KEY);
  await removeCachedValue(PROFILE_KEY);
};

export const logoutUser = async () => {
  await signOut(auth);
  await clearLocalSession();
};
