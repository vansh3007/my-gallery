import { useNavigation } from "@react-navigation/native";
import * as SecureStore from "expo-secure-store";
import { useEffect } from "react";
import { Platform, Text, View } from "react-native";

const Index = () => {
  const navigation = useNavigation();

  useEffect(() => {
    const checkUser = async () => {
        let user;
        if (Platform.OS !== "web") {
            user = await SecureStore.getItemAsync("user");
        } else {
            user = localStorage.getItem("user");
        }
        if (user) {
            navigation.replace("GalleryScreen");
        } else {
            navigation.replace("AuthScreen");
        }
    };

    
    checkUser();
  }, []);

  return (
    <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
      <Text>Loading...</Text>
    </View>
  );
};

export default Index;
