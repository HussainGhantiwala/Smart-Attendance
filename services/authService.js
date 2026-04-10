import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
} from "firebase/auth";
import { auth } from "../firebaseConfig";
import { getSession, saveProfile, saveSession } from "./sessionService";

export const ADMIN_EMAIL = "admin@university.com";
export const ADMIN_PASSWORD = "admin123";

export const signInAndStoreSession = async ({ email, password, role, profile }) => {
  const result = await signInWithEmailAndPassword(auth, email, password);
  await saveSession({ email, password, role });
  if (profile) {
    await saveProfile({ ...profile, role });
  }
  return result.user;
};

export const ensureAdminAccount = async () => {
  try {
    const result = await signInWithEmailAndPassword(auth, ADMIN_EMAIL, ADMIN_PASSWORD);
    await saveSession({ email: ADMIN_EMAIL, password: ADMIN_PASSWORD, role: "admin" });
    await saveProfile({ email: ADMIN_EMAIL, name: "System Admin", role: "admin" });
    return result.user;
  } catch (error) {
    if (error.code === "auth/user-not-found" || error.code === "auth/invalid-credential") {
      const result = await createUserWithEmailAndPassword(auth, ADMIN_EMAIL, ADMIN_PASSWORD);
      await saveSession({ email: ADMIN_EMAIL, password: ADMIN_PASSWORD, role: "admin" });
      await saveProfile({ email: ADMIN_EMAIL, name: "System Admin", role: "admin" });
      return result.user;
    }
    throw error;
  }
};

export const createManagedAuthUser = async ({ email, password }) => {
  const session = await getSession();
  if (!session?.email || !session?.password) {
    throw new Error("Unable to restore the current session after creating a user.");
  }

  const createdUser = await createUserWithEmailAndPassword(auth, email, password);
  await signOut(auth);
  await signInWithEmailAndPassword(auth, session.email, session.password);
  return createdUser.user;
};

export const restoreStoredSession = async () => {
  const session = await getSession();
  if (!session?.email || !session?.password) {
    return null;
  }
  try {
    const result = await signInWithEmailAndPassword(auth, session.email, session.password);
    return result.user;
  } catch (error) {
    return null;
  }
};
