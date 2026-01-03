import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { View } from "react-native";
import { Colors } from "@/constants/Colors";

export default function RootLayout() {
  return (
    <View style={{ flex: 1, backgroundColor: Colors.background.default }}>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: Colors.background.default },
          animation: "slide_from_right",
        }}
      />
    </View>
  );
}

