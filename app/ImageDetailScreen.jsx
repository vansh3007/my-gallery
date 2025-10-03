// screens/ImageDetailScreen.js
import { Ionicons } from "@expo/vector-icons";
import React, { useState } from "react";
import {
  Image,
  Modal,
  Platform,
  Share,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from "react-native";
import useGalleryStore from "../store/useGalleryStore";
import { removeImage } from "../utils/storage";

import * as FileSystem from "expo-file-system";
import * as Sharing from "expo-sharing";

export default function ImageDetailScreen({ route, navigation }) {
  const { image } = route.params;
  const { darkMode, setImages } = useGalleryStore();
  const [modalVisible, setModalVisible] = useState(false);

const handleShare = async () => {
  console.log("Sharing image:", image);
  try {
    if (Platform.OS === "web") {
      // --- WEB LOGIC ---
      if (navigator.share) {
        if (image.uri.startsWith("data:image")) {
          const res = await fetch(image.uri);
          const blob = await res.blob();
          const file = new File([blob], "shared-image.png", {
            type: blob.type,
          });

          if (navigator.canShare && navigator.canShare({ files: [file] })) {
            await navigator.share({
              title: "Shared from My Gallery",
              files: [file],
            });

            // Clipboard fallback for caption
            if (image.caption) {
              await navigator.clipboard.writeText(image.caption);
              alert("Caption copied to clipboard. Paste it after sharing ✅");
            }
          } else {
            // fallback: download
            const link = document.createElement("a");
            link.href = image.uri;
            link.download = "shared-image.png";
            link.click();

            if (image.caption) {
              await navigator.clipboard.writeText(image.caption);
              alert("Image downloaded. Caption copied to clipboard ✅");
            }
          }
        } else {
          // if it's http/https, try to share text + URL
          await navigator.share({
            title: "Check out this image",
            text: image.caption ?? "",
            url: image.uri,
          });
        }
      } else {
        alert("Sharing not supported in this browser.");
      }
    } else {
      // --- NATIVE (iOS/Android) ---
      let localUri = image.uri;

      if (localUri.startsWith("data:image")) {
        const base64Data = localUri.split(",")[1];
        const ext = localUri.includes("png") ? "png" : "jpg";
        const filePath = FileSystem.cacheDirectory + `shared.${ext}`;

        await FileSystem.writeAsStringAsync(filePath, base64Data, {
          encoding: FileSystem.EncodingType.Base64,
        });

        localUri = filePath;
      }

      if (await Sharing.isAvailableAsync()) {
        // Share the image file
        await Sharing.shareAsync(localUri, {
          dialogTitle: "Share Image",
          mimeType: "image/jpeg",
          UTI: "public.image",
        });
      } else {
        // Fallback: just share text+url
        await Share.share({
          message: image.caption ?? "Check out this image",
          url: localUri,
        });
      }
    }
  } catch (err) {
    console.error("Error sharing:", err);
  }
};



  const handleDelete = async () => {
    try {
      await removeImage(image.id);
      setImages((prev) => prev.filter((img) => img.id !== image.id));
      navigation.goBack();
    } catch (err) {
      console.error("Delete failed:", err);
    }
    setModalVisible(false);
  };

  return (
    <View style={[styles.container, darkMode && styles.darkContainer]}>
      {/* Back button */}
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

      <Image source={{ uri: image.uri }} style={styles.image} />
      <Text style={[styles.caption, darkMode && { color: "#ccc" }]}>
        {image.caption || "No caption"}
      </Text>

      <View style={styles.actionRow}>
        <TouchableOpacity style={styles.shareBtn} onPress={handleShare}>
          <Ionicons name="share-social-outline" size={24} color="#fff" />
          <Text style={styles.shareText}>Share</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.deleteBtn}
          onPress={() => setModalVisible(true)}
        >
          <Ionicons name="trash-outline" size={24} color="#fff" />
          <Text style={styles.shareText}>Delete</Text>
        </TouchableOpacity>
      </View>

      {/* Delete Confirmation Modal */}
      <Modal
        transparent
        animationType="fade"
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View
            style={[
              styles.modalContainer,
              darkMode && { backgroundColor: "#222" },
            ]}
          >
            <Text style={[styles.modalText, darkMode && { color: "#fff" }]}>
              Are you sure you want to delete this image?
            </Text>
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalBtn, { backgroundColor: "#ccc" }]}
                onPress={() => setModalVisible(false)}
              >
                <Text>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalBtn, { backgroundColor: "#d32f2f" }]}
                onPress={handleDelete}
              >
                <Text style={{ color: "#fff" }}>Delete</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
    paddingTop: 30,
    paddingBottom: 40,
  },
  darkContainer: { backgroundColor: "#121212" },
  backBtn: {
    position: "absolute",
    top: 40,
    left: 16,
    zIndex: 10,
  },
  image: {
    width: "100%",
    height: "65%",
    borderRadius: 12,
    resizeMode: "contain",
  },
  caption: {
    marginTop: 16,
    color: "#000",
    fontSize: 16,
    textAlign: "center",
  },
  actionRow: {
    flexDirection: "row",
    marginTop: 20,
    justifyContent: "space-between",
    width: "60%",
  },
  shareBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#EF6F1E",
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 30,
  },
  deleteBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#d32f2f",
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 30,
  },
  shareText: { color: "#fff", fontWeight: "600", marginLeft: 8 },

  // Modal styles
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContainer: {
    width: 280,
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 20,
    alignItems: "center",
  },
  modalText: { fontSize: 16, marginBottom: 20, textAlign: "center" },
  modalActions: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
  },
  modalBtn: {
    flex: 1,
    paddingVertical: 10,
    marginHorizontal: 5,
    borderRadius: 8,
    alignItems: "center",
  },
});
