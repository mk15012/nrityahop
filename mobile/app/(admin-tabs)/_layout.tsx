import { Tabs } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { View } from "react-native";
import { Colors } from "@/constants/Colors";

export default function AdminTabLayout() {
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
          tabBarActiveTintColor: "#F59E0B", // Amber for admin
          tabBarInactiveTintColor: Colors.text.muted,
          tabBarLabelStyle: {
            fontSize: 11,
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
          name="classes"
          options={{
            title: "Classes",
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="book" size={size} color={color} />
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
          name="instructors"
          options={{
            title: "Instructors",
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="school" size={size} color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="more"
          options={{
            title: "More",
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="menu" size={size} color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="studios"
          options={{
            href: null, // Hide from tab bar, accessible via navigation
          }}
        />
        <Tabs.Screen
          name="reports"
          options={{
            href: null, // Hide from tab bar, accessible via navigation
          }}
        />
        <Tabs.Screen
          name="profile"
          options={{
            href: null, // Hide from tab bar, accessible via "More" menu
          }}
        />
      </Tabs>
    </View>
  );
}

