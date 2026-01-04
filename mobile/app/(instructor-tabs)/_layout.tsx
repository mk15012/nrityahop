import { Tabs } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { View } from "react-native";
import { Colors } from "@/constants/Colors";

export default function InstructorTabLayout() {
  return (
    <View style={{ flex: 1, backgroundColor: Colors.background.default }}>
      <Tabs
        sceneContainerStyle={{ backgroundColor: Colors.background.default }}
        screenOptions={{
          headerShown: false,
          tabBarStyle: {
            backgroundColor: Colors.background.card,
            borderTopColor: "rgba(255,255,255,0.05)",
            borderTopWidth: 1,
            height: 85,
            paddingTop: 10,
            paddingBottom: 25,
          },
          tabBarActiveTintColor: "#A855F7", // Purple for instructor
          tabBarInactiveTintColor: Colors.text.muted,
          tabBarLabelStyle: {
            fontSize: 12,
            fontWeight: "500",
          },
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: "Dashboard",
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="grid" size={size} color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="my-classes"
          options={{
            title: "My Classes",
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="book" size={size} color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="attendance"
          options={{
            title: "Attendance",
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="checkmark-done" size={size} color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="students"
          options={{
            title: "Students",
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="people" size={size} color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="profile"
          options={{
            title: "Profile",
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="person" size={size} color={color} />
            ),
          }}
        />
      </Tabs>
    </View>
  );
}

