import { Ionicons } from "@expo/vector-icons";
import * as FileSystem from "expo-file-system/legacy";
import * as ImagePicker from "expo-image-picker";
import React, { useState } from "react";
import { Image, Platform, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import useGalleryStore from "../store/useGalleryStore";
import { startVoiceRecognition, stopVoiceRecognition } from "../utils/speech";
import { saveImageMeta } from "../utils/storage";

export default function AddImageScreen({ navigation }) {
  const [imageUri, setImageUri] = useState(null);
  const [caption, setCaption] = useState("");
  const [listening, setListening] = useState(false);

  const { darkMode } = useGalleryStore((state) => state);

  // Pick from Gallery
  const pickImage = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.All,
      quality: 0.7,
    });
    if (!res.canceled) {
      setImageUri(res.assets[0].uri);
    }
  };

  // Take Photo
  const takePhoto = async () => {
    const res = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.All,
      quality: 0.7,
    });
    if (!res.canceled) {
      setImageUri(res.assets[0].uri);
    }
  };

  // Convert blob to Base64 for web
  const getBase64FromUri = async (uri) => {
    const response = await fetch(uri);
    const blob = await response.blob();
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(blob); // returns data:image/jpeg;base64,...
    });
  };

  // Save Image with Metadata
  const save = async () => {
    if (!imageUri) return;

    let savedUri = imageUri;

    if (Platform.OS === "web") {
      savedUri = await getBase64FromUri(imageUri); // ✅ Web Base64
    } else {
      const baseDir = FileSystem.documentDirectory + "images/";
      try {
        await FileSystem.makeDirectoryAsync(baseDir, { intermediates: true });
      } catch (e) {}
      const filename = baseDir + `${Date.now()}.jpg`;
      await FileSystem.copyAsync({ from: imageUri, to: filename });
      savedUri = filename;
    }

    const item = {
      id: Date.now().toString(),
      uri: savedUri,
      caption,
      createdAt: new Date().toISOString(),
    };

    await saveImageMeta(item);
    navigation.goBack();
  };
  // Toggle Voice Recognition
  const toggleVoice = async () => {
    if (!listening) {
      setListening(true);
      try {
        await startVoiceRecognition((text) => {
          console.log("Received text:", text);
          setCaption((prev) => (prev ? prev + " " + text : text));
        });
      } catch (error) {
        console.error("Failed to start voice recognition:", error);
        setListening(false);
      }
    } else {
      setListening(false);
      stopVoiceRecognition();
    }
  };

  return (
    <View style={[styles.container, darkMode && styles.darkContainer]}>
      <TouchableOpacity
              style={styles.backBtn}
              onPress={() => navigation.goBack()}
            >
              <Ionicons
                name="arrow-back"
                size={28}
                color={darkMode ? "#fff" : "#000"}
              />
            </TouchableOpacity>
      {/* Image Preview / Empty State */}
      {imageUri ? (
        <Image source={{ uri: imageUri }} style={styles.imagePreview} />
      ) : (
        <View style={styles.emptyState}>
          <Ionicons
            name="images-outline"
            size={80}
            color={darkMode ? "#888" : "#ccc"}
          />
          <Text style={[styles.emptyText, darkMode && { color: "#888" }]}>
            No image selected yet
          </Text>
          <Text style={[styles.emptySubText, darkMode && { color: "#888" }]}>
            Pick an image from gallery or take a photo
          </Text>
        </View>
      )}

      {/* Pick & Take Photo Buttons */}
      <View style={styles.imageButtonRow}>
        <TouchableOpacity
          style={[
            styles.imageButton,
            darkMode && { backgroundColor: "#EF6F1E" },
          ]}
          onPress={pickImage}
        >
          <Ionicons name="images-outline" size={24} color="#fff" />
          <Text style={styles.imageButtonText}>Gallery</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.imageButton,
            darkMode && { backgroundColor: "#EF6F1E" },
          ]}
          onPress={takePhoto}
        >
          <Ionicons name="camera-outline" size={24} color="#fff" />
          <Text style={styles.imageButtonText}>Camera</Text>
        </TouchableOpacity>
      </View>

      {/* Caption Input with Mic */}
      <View
        style={[styles.inputWrapper, darkMode && { backgroundColor: "#222" }]}
      >
        <TextInput
          placeholder="Caption or voice"
          placeholderTextColor={darkMode ? "#888" : "#999"}
          value={caption}
          onChangeText={setCaption}
          style={[styles.input, darkMode && { color: "#fff" }]}
        />
        <TouchableOpacity onPress={toggleVoice} style={styles.micButton}>
          <Ionicons
            name={listening ? "mic-off-outline" : "mic-outline"}
            size={28}
            color={listening ? "#FF4D4D" : "#EF6F1E"}
          />
        </TouchableOpacity>
      </View>

      {/* Save Button */}
      <TouchableOpacity
        style={styles.saveButton}
        onPress={save}
        disabled={!imageUri}
      >
        <Text style={styles.saveButtonText}>Save</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    paddingTop: 30,
    paddingBottom: 40,
    backgroundColor: "#fff",
  },
  darkContainer: { backgroundColor: "#121212" },
  imagePreview: {
    width: "100%",
    height: 400,
    borderRadius: 12,
    marginBottom: 16,
  },
  emptyState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    height: 300,
    borderRadius: 12,
    marginBottom: 16,
  },
  emptyText: { fontSize: 20, fontWeight: "600", marginTop: 12 },
  emptySubText: { fontSize: 14, marginTop: 4, textAlign: "center" },
  imageButtonRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  imageButton: {
    flex: 0.48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#EF6F1E",
    paddingVertical: 12,
    borderRadius: 12,
  },
  imageButtonText: { color: "#fff", fontWeight: "600", marginLeft: 8 },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#333",
    borderRadius: 12,
    paddingHorizontal: 12,
    marginBottom: 16,
    backgroundColor: "#f0f0f0",
  },
  input: { flex: 1, height: 48, fontSize: 16 },
  micButton: { marginLeft: 8 },
  saveButton: {
    backgroundColor: "#EF6F1E",
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
  },
  saveButtonText: { color: "#fff", fontWeight: "700", fontSize: 16 },
});