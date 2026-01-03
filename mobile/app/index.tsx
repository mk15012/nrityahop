import { useEffect } from "react";
import { View, Text, StyleSheet, Image, Pressable } from "react-native";
import { useRouter } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { Colors } from "@/constants/Colors";

export default function WelcomeScreen() {
  const router = useRouter();

  return (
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
          <View style={styles.logoCircle}>
            <Text style={styles.logoText}>न</Text>
          </View>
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

        {/* Stats */}
        <View style={styles.statsContainer}>
          {[
            { value: "10+", label: "Dance Styles" },
            { value: "500+", label: "Students" },
            { value: "5+", label: "Years" },
          ].map((stat, index) => (
            <View key={index} style={styles.statItem}>
              <Text style={styles.statValue}>{stat.value}</Text>
              <Text style={styles.statLabel}>{stat.label}</Text>
            </View>
          ))}
        </View>

        {/* Buttons */}
        <View style={styles.buttonContainer}>
          <Pressable
            style={styles.primaryButton}
            onPress={() => router.push("/auth/login")}
          >
            <Text style={styles.primaryButtonText}>Get Started</Text>
            <Ionicons name="arrow-forward" size={20} color={Colors.background.default} />
          </Pressable>

          <Pressable
            style={styles.secondaryButton}
            onPress={() => router.push("/(tabs)")}
          >
            <Text style={styles.secondaryButtonText}>Explore as Guest</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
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
    paddingTop: 60,
    paddingBottom: 40,
    justifyContent: "space-between",
  },
  logoContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  logoCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.primary[400],
    justifyContent: "center",
    alignItems: "center",
  },
  logoText: {
    fontSize: 24,
    fontWeight: "bold",
    color: Colors.background.default,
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
    marginTop: 60,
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
    paddingVertical: 24,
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
  secondaryButton: {
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.2)",
    paddingVertical: 18,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
  },
  secondaryButtonText: {
    color: Colors.text.secondary,
    fontSize: 16,
    fontWeight: "500",
  },
});

