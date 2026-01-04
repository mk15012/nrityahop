import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { View, Platform, StyleSheet } from "react-native";
import { Colors } from "@/constants/Colors";

// Import global CSS for web
if (Platform.OS === 'web') {
  require('../global.css');
}

export default function RootLayout() {
  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: styles.content,
          animation: "slide_from_right",
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background.default,
    minHeight: '100%',
  },
  content: {
    flex: 1,
    backgroundColor: Colors.background.default,
    minHeight: '100%',
  },
});

