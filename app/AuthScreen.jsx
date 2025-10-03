import * as Google from "expo-auth-session/providers/google";
import * as SecureStore from "expo-secure-store";
import * as WebBrowser from "expo-web-browser";
import React, { useEffect } from "react";
import { Button, Platform, StyleSheet, Text, View } from "react-native";
import useGalleryStore from "../store/useGalleryStore";
import {
  GOOGLE_CLIENT_ID_ANDROID,
  GOOGLE_CLIENT_ID_IOS,
  GOOGLE_CLIENT_ID_WEB,
  REDIRECT_URI,
} from "../utils/googleAuthConfig";

WebBrowser.maybeCompleteAuthSession();
const saveUserData = async (user, token) => {
  if (Platform.OS === "web") {
    localStorage.setItem("user", JSON.stringify(user));
    localStorage.setItem("token", token);
  } else {
    await SecureStore.setItemAsync("user", JSON.stringify(user));
    await SecureStore.setItemAsync("token", token);
  }
};

export default function AuthScreen({ navigation }) {
  const { setUser } = useGalleryStore();
  // ------------------ Google Auth Request ------------------
 const [request, response, promptAsync] = Google.useAuthRequest({
   webClientId: GOOGLE_CLIENT_ID_WEB,
   iosClientId: GOOGLE_CLIENT_ID_IOS,
   androidClientId: GOOGLE_CLIENT_ID_ANDROID,
   redirectUri: REDIRECT_URI,
   scopes: ["profile", "email"],
 });


  // ------------------ Handle Response ------------------
  useEffect(() => {
    const fetchUserInfo = async (accessToken) => {
      try {
        const res = await fetch(
          "https://www.googleapis.com/oauth2/v3/userinfo",
          {
            headers: { Authorization: `Bearer ${accessToken}` },
          }
        );

        if (!res.ok) {
          console.error(
            "Failed to fetch user info:",
            res.status,
            res.statusText
          );
          return;
        }

        const userData = await res.json();
        setUser(userData);
        await saveUserData(userData, accessToken);
        navigation.replace("GalleryScreen");
      } catch (err) {
        console.error("Fetch user info error:", err);
      }
    };

    if (response?.type === "success") {
      const { accessToken } = response.authentication;
      if (accessToken) fetchUserInfo(accessToken);
    } else if (response?.type === "error") {
      console.error("Google login error:", response.error);
    }
  }, [response]);

  // ------------------ UI ------------------
  return (
    <View style={styles.container}>
      <Text style={styles.title}>My Gallery</Text>
      <Button
        title="Sign in with Google"
        disabled={!request} // ✅ fix: should be disabled if request is null
        onPress={() => promptAsync()}
      />
      {Platform.OS !== "web" && (
        <Button
          title="Continue without Login"
          onPress={() => navigation.replace("GalleryScreen")}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
  },
  title: {
    fontSize: 32,
    fontWeight: "700",
    color: "#EF6F1E",
    marginBottom: 40,
  },       
}); 