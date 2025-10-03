import AsyncStorage from "@react-native-async-storage/async-storage";
import { Platform } from "react-native";
const IMAGES_KEY = "MY_GALLERY_IMAGES";

export async function getAllImages() {
  if (Platform.OS === "web") {
    const raw = localStorage.getItem(IMAGES_KEY);
    return raw ? JSON.parse(raw) : [];
  }
  const raw = await AsyncStorage.getItem(IMAGES_KEY);
  return raw ? JSON.parse(raw) : [];
}

export async function saveImageMeta(item) {
  const arr = await getAllImages();
  arr.push(item);

  if (Platform.OS === "web") {
    localStorage.setItem(IMAGES_KEY, JSON.stringify(arr));
  } else {
    await AsyncStorage.setItem(IMAGES_KEY, JSON.stringify(arr));
  }
}


export async function removeImage(id) {
  console.log("removing image", id);
  const arr = await getAllImages();
  const filtered = arr.filter((i) => i.id !== id);

  if (Platform.OS === "web") {
    localStorage.setItem(IMAGES_KEY, JSON.stringify(filtered));
  } else {
    await AsyncStorage.setItem(IMAGES_KEY, JSON.stringify(filtered));
  }
}

