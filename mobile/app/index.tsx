import { View, Text, StyleSheet, Pressable, SafeAreaView, StatusBar, Platform, Image, ActivityIndicator } from "react-native";
import { useRouter } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { Colors } from "@/constants/Colors";
import { useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

// Import logo
const logo = require("../assets/logo.png");

export default function WelcomeScreen() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);

  // Check if user is already logged in
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const token = await AsyncStorage.getItem("token");
        const user = await AsyncStorage.getItem("user");
        
        if (token && user) {
          // User is logged in, redirect based on role
          const userData = JSON.parse(user);
          const userRole = userData?.role;
          
          if (userRole === "ADMIN") {
            router.replace("/(admin-tabs)");
          } else if (userRole === "INSTRUCTOR") {
            router.replace("/(instructor-tabs)");
          } else {
            router.replace("/(tabs)");
          }
        } else {
          setIsLoading(false);
        }
      } catch (error) {
        console.error("Error checking auth:", error);
        setIsLoading(false);
      }
    };

    checkAuth();
  }, []);

  // Show loading while checking auth
  if (isLoading) {
    return (
      <View style={[styles.container, styles.loadingContainer]}>
        <ActivityIndicator size="large" color={Colors.primary[400]} />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.background.default} />
      <View style={styles.container}>
      {/* Background Gradient */}
      <LinearGradient
        colors={[Colors.background.light, Colors.background.default, Colors.background.dark]}
        style={StyleSheet.absoluteFill}
      />

      {/* Decorative circles */}
      <View style={[styles.circle, styles.circle1]} />
      <View style={[styles.circle, styles.circle2]} />

      {/* Content */}
      <View style={styles.content}>
        {/* Logo */}
        <View style={styles.logoContainer}>
          <Image 
            source={logo} 
            style={styles.logoImage}
            resizeMode="contain"
          />
          <View style={styles.logoTextContainer}>
            <Text style={styles.brandName}>
              <Text style={styles.brandWhite}>Nritya </Text>
              <Text style={styles.brandAccent}>Hop</Text>
            </Text>
            <Text style={styles.tagline}>DANCE STUDIO</Text>
          </View>
        </View>

        {/* Hero Text */}
        <View style={styles.heroSection}>
          <Text style={styles.heroTitle}>
            Step into the{"\n"}
            <Text style={styles.heroAccent}>World of Dance</Text>
          </Text>
          <Text style={styles.heroSubtitle}>
            Express yourself through the rhythm of Kathak, Hip-Hop, Zumba, and more.
          </Text>
        </View>

        {/* Stats - matching NrityaHop website */}
        <View style={styles.statsContainer}>
          {[
            { value: "10+", label: "Dance Styles" },
            { value: "2500+", label: "Students" },
            { value: "7+", label: "Years" },
          ].map((stat, index) => (
            <View key={index} style={styles.statItem}>
              <Text style={styles.statValue}>{stat.value}</Text>
              <Text style={styles.statLabel}>{stat.label}</Text>
            </View>
          ))}
        </View>

        {/* Button */}
        <View style={styles.buttonContainer}>
          <Pressable
            style={styles.primaryButton}
            onPress={() => router.push("/auth/login")}
          >
            <Text style={styles.primaryButtonText}>Get Started</Text>
            <Ionicons name="arrow-forward" size={20} color={Colors.background.default} />
          </Pressable>
        </View>
      </View>
    </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background.default,
  },
  container: {
    flex: 1,
    backgroundColor: Colors.background.default,
  },
  loadingContainer: {
    justifyContent: "center",
    alignItems: "center",
  },
  circle: {
    position: "absolute",
    borderRadius: 999,
    opacity: 0.1,
  },
  circle1: {
    width: 300,
    height: 300,
    backgroundColor: Colors.primary[400],
    top: -100,
    right: -100,
  },
  circle2: {
    width: 200,
    height: 200,
    backgroundColor: Colors.accent.gold,
    bottom: 100,
    left: -80,
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 24,
    justifyContent: "flex-start",
  },
  logoContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  logoImage: {
    width: 50,
    height: 50,
    borderRadius: 25,
  },
  logoTextContainer: {},
  brandName: {
    fontSize: 22,
    fontWeight: "600",
  },
  brandWhite: {
    color: Colors.text.primary,
  },
  brandAccent: {
    color: Colors.primary[400],
  },
  tagline: {
    fontSize: 10,
    color: Colors.text.muted,
    letterSpacing: 2,
  },
  heroSection: {
    marginTop: 40,
    flex: 1,
  },
  heroTitle: {
    fontSize: 42,
    fontWeight: "600",
    color: Colors.text.primary,
    lineHeight: 50,
  },
  heroAccent: {
    color: Colors.primary[400],
    fontStyle: "italic",
  },
  heroSubtitle: {
    fontSize: 16,
    color: Colors.text.secondary,
    marginTop: 16,
    lineHeight: 24,
  },
  statsContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
    paddingVertical: 16,
    marginBottom: 16,
  },
  statItem: {
    alignItems: "center",
  },
  statValue: {
    fontSize: 32,
    fontWeight: "600",
    color: Colors.primary[400],
  },
  statLabel: {
    fontSize: 12,
    color: Colors.text.muted,
    marginTop: 4,
  },
  buttonContainer: {
    gap: 12,
  },
  primaryButton: {
    backgroundColor: Colors.primary[400],
    paddingVertical: 18,
    borderRadius: 16,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
  },
  primaryButtonText: {
    color: Colors.background.default,
    fontSize: 16,
    fontWeight: "600",
  },
});

