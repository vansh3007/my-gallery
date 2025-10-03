import { createNativeStackNavigator } from "@react-navigation/native-stack";
import AddImageScreen from "./AddImageScreen";
import AuthScreen from "./AuthScreen";
import GalleryScreen from "./GalleryScreen";
import ImageDetailScreen from "./ImageDetailScreen";
import index from "./index";

const Stack = createNativeStackNavigator();

export default function RootLayout() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: true }}>
      <Stack.Screen name="index" component={index} />
      <Stack.Screen
        name="AuthScreen"
        component={AuthScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen name="GalleryScreen" component={GalleryScreen} options={{ headerShown: false }} />
      <Stack.Screen name="AddImageScreen" component={AddImageScreen} options={{ headerShown: false }} />
      <Stack.Screen name="ImageDetailScreen" component={ImageDetailScreen} options={{ headerShown: false }} />
    </Stack.Navigator>
  );
}
