import AsyncStorage from "@react-native-async-storage/async-storage";

export const getCachedValue = async (key, fallback = null) => {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (error) {
    return fallback;
  }
};

export const setCachedValue = async (key, value) => {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.warn("Cache write failed", error);
  }
};

export const removeCachedValue = async (key) => {
  try {
    await AsyncStorage.removeItem(key);
  } catch (error) {
    console.warn("Cache removal failed", error);
  }
};
