import { Ionicons } from "@expo/vector-icons";
import * as SecureStore from "expo-secure-store";
import React, { useEffect, useState } from "react";
import {
  FlatList,
  Image,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from "react-native";
import useGalleryStore from "../store/useGalleryStore";
import { getAllImages } from "../utils/storage";

export default function GalleryScreen({ navigation }) {
  const [images, setImages] = useState([]);
  const [search, setSearch] = useState("");
  const [profileMenuVisible, setProfileMenuVisible] = useState(false);

  const { user, setUser, darkMode, setDarkMode } = useGalleryStore(
    (state) => state
  );

  useEffect(() => {
    const loadUser = async () => {
      let u = null;
      if (Platform.OS !== "web") {
        const storedUser = await SecureStore.getItemAsync("user");
        u = storedUser ? JSON.parse(storedUser) : null;
      } else {
        const storedUser = localStorage.getItem("user");
        u = storedUser ? JSON.parse(storedUser) : null;
      }
      setUser(u);
    };
    loadUser();
  }, []);

useEffect(() => {
  const unsubscribe = navigation.addListener("focus", async () => {
    const all = await getAllImages();
    setImages(all);
  });

  return unsubscribe; // Clean up listener
}, [navigation]);


  const filteredImages = images.filter((img) =>
    img.caption?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <View
      style={[styles.container, darkMode && { backgroundColor: "#121212" }]}
    >
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => setDarkMode(!darkMode)}>
          <Ionicons
            name={darkMode ? "sunny" : "moon"}
            size={28}
            color="#EF6F1E"
          />
        </TouchableOpacity>

        <TextInput
          placeholder="Search photos"
          placeholderTextColor="#888"
          value={search}
          onChangeText={setSearch}
          style={[
            styles.searchBar,
            darkMode && { backgroundColor: "#222", color: "#fff" },
          ]}
        />

        <TouchableOpacity
          onPress={() => setProfileMenuVisible(!profileMenuVisible)}
        >
         {user?.picture && (
            <Image
              source={{ uri: user?.picture }}
              style={styles.avatar}
            />
          )}

         
        </TouchableOpacity>
      </View>

      {/* Profile Menu & Overlay */}
      {profileMenuVisible && (
        <>
          {/* Overlay to close menu */}
          <TouchableWithoutFeedback
            onPress={() => setProfileMenuVisible(false)}
          >
            <View style={styles.menuOverlay} />
          </TouchableWithoutFeedback>

          {/* Menu */}
          <View
            style={[
              styles.profileMenu,
              darkMode && { backgroundColor: "#222", borderColor: "#555" },
            ]}
          >
            <Text style={[styles.menuText, darkMode && { color: "#fff" }]}>
              Name: {user?.name}
            </Text>
            <Text style={[styles.menuText, darkMode && { color: "#fff" }]}>
              Email: {user?.email}
            </Text>
            <Text style={[styles.menuText, darkMode && { color: "#fff" }]}>
              Verified: {user?.email_verified ? "Yes" : "No"}
            </Text>
            <TouchableOpacity
              onPress={() => {
                if (Platform.OS !== "web") {
                  SecureStore.deleteItemAsync("user");
                  SecureStore.deleteItemAsync("token");
                } else {
                  localStorage.removeItem("user");
                  localStorage.removeItem("token");
                }
                setUser(null);
                navigation.replace("AuthScreen");
              }}
              style={styles.logoutBtn}
            >
              <Text style={{ color: "#fff", fontWeight: "600" }}>Log Out</Text>
            </TouchableOpacity>
          </View>
        </>
      )}

      {/* Image Grid */}
      <FlatList
        data={filteredImages}
        keyExtractor={(i) => i.id}
        numColumns={3}
        contentContainerStyle={{ paddingBottom: 100 }}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.imageWrapper}
            onPress={() =>
              navigation.navigate("ImageDetailScreen", { image: item })
            }
          >
            <Image source={{ uri: item.uri }} style={styles.image} />
            {item.caption && (
              <Text style={styles.caption} numberOfLines={1}>
                {item.caption}
              </Text>
            )}
          </TouchableOpacity>
        )}
      />

      {/* Floating Add Button */}
      <TouchableOpacity
        style={styles.floatingBtn}
        onPress={() => navigation.navigate("AddImageScreen")}
      >
        <Ionicons name="add" size={32} color="#fff" />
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
  header: {
    flexDirection: "row",
    alignItems: "center",
    padding: 8,
    marginBottom: 8,
  },
  searchBar: {
    flex: 1,
    marginHorizontal: 8,
    backgroundColor: "#eee",
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 40,
    color: "#000",
  },
  avatar: { width: 40, height: 40, borderRadius: 20 },
  menuOverlay: {
    position: "absolute",
    top: 0,
    right: 0,
    left: 0,
    bottom: 0,
    zIndex: 998,
    backgroundColor: "transparent",
  },
  profileMenu: {
    position: "absolute",
    top: 50,
    right: 0,
    width: 200,
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: "#ccc",
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 5,
    zIndex: 999,
  },
  menuText: { fontSize: 14, marginBottom: 4, color: "#333" },
  logoutBtn: {
    marginTop: 8,
    backgroundColor: "red",
    paddingVertical: 6,
    borderRadius: 8,
    alignItems: "center",
  },
  imageWrapper: { flex: 1 / 3, margin: 4 },
  image: { width: "100%", aspectRatio: 1, borderRadius: 12 },
  caption: { textAlign: "center", fontSize: 12, marginTop: 4, color: "#333" },
  floatingBtn: {
    position: "absolute",
    bottom: 60,
    right: 24,
    width: 60,
    height: 60,
    backgroundColor: "#EF6F1E",
    borderRadius: 30,
    alignItems: "center",
    justifyContent: "center",
    elevation: 5,
    shadowColor: "#000",
    shadowOpacity: 0.3,
    shadowRadius: 5,
  },
});
