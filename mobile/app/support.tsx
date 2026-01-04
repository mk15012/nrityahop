import { View, Text, StyleSheet, ScrollView, Pressable, SafeAreaView, Linking, TextInput, Alert, Platform } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import { Colors } from "@/constants/Colors";

const WHATSAPP_NUMBER = "+917977580785";
const PHONE_NUMBER = "+917977580785";
const EMAIL = "info@nrityahop.com";

const faqs = [
  {
    id: 1,
    question: "How do I enroll in a new class?",
    answer: "Go to 'Explore' tab, browse available classes, and tap 'Enroll Now' on the class you want to join."
  },
  {
    id: 2,
    question: "Can I switch to a different batch?",
    answer: "Yes! Contact support with your current batch details and preferred new timing. We'll check availability and help you switch."
  },
  {
    id: 3,
    question: "What if I miss a class?",
    answer: "You can request a makeup class through this support form. We allow up to 2 makeup classes per month."
  },
  {
    id: 4,
    question: "What payment methods are accepted?",
    answer: "We accept UPI, credit/debit cards, net banking, and cash payments at the studio."
  },
];

export default function SupportScreen() {
  const router = useRouter();
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null);
  const [message, setMessage] = useState("");
  const [subject, setSubject] = useState("");

  const openWhatsApp = () => {
    Linking.openURL(`https://wa.me/${WHATSAPP_NUMBER.replace("+", "")}?text=Hi! I need help with my Nritya Hop account.`);
  };

  const makeCall = () => {
    Linking.openURL(`tel:${PHONE_NUMBER}`);
  };

  const sendEmail = () => {
    Linking.openURL(`mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`);
  };

  const handleSubmit = () => {
    if (!subject.trim() || !message.trim()) {
      if (Platform.OS === "web") {
        window.alert("Please fill in all fields");
      } else {
        Alert.alert("Error", "Please fill in all fields");
      }
      return;
    }
    
    // Send email
    sendEmail();
    
    // Clear form
    setSubject("");
    setMessage("");
    
    if (Platform.OS === "web") {
      window.alert("Your email app will open with the message. Send it to reach us!");
    } else {
      Alert.alert("Opening Email", "Your email app will open with the message. Send it to reach us!");
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={Colors.text.primary} />
        </Pressable>
        <Text style={styles.title}>Help & Support</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        {/* Quick Contact */}
        <Text style={styles.sectionTitle}>Quick Contact</Text>
        <View style={styles.contactGrid}>
          <Pressable style={[styles.contactCard, styles.whatsappCard]} onPress={openWhatsApp}>
            <Ionicons name="logo-whatsapp" size={28} color="#25D366" />
            <Text style={styles.contactLabel}>WhatsApp</Text>
            <Text style={styles.contactHint}>Quick responses</Text>
          </Pressable>
          
          <Pressable style={[styles.contactCard, styles.callCard]} onPress={makeCall}>
            <Ionicons name="call" size={28} color="#3B82F6" />
            <Text style={styles.contactLabel}>Call Us</Text>
            <Text style={styles.contactHint}>9AM - 8PM</Text>
          </Pressable>
        </View>

        {/* Support Hours */}
        <View style={styles.hoursCard}>
          <Ionicons name="time-outline" size={24} color={Colors.text.secondary} />
          <View style={styles.hoursText}>
            <Text style={styles.hoursTitle}>Support Hours</Text>
            <Text style={styles.hoursSubtitle}>Mon-Sat: 9AM-8PM | Sun: 10AM-2PM</Text>
          </View>
        </View>

        {/* Send Message */}
        <Text style={styles.sectionTitle}>Send a Message</Text>
        <View style={styles.formCard}>
          <Text style={styles.inputLabel}>Subject</Text>
          <TextInput
            style={styles.input}
            placeholder="What do you need help with?"
            placeholderTextColor={Colors.text.muted}
            value={subject}
            onChangeText={setSubject}
          />
          
          <Text style={styles.inputLabel}>Message</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Describe your question or issue..."
            placeholderTextColor={Colors.text.muted}
            value={message}
            onChangeText={setMessage}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />
          
          <Pressable style={styles.submitButton} onPress={handleSubmit}>
            <Ionicons name="send" size={18} color={Colors.background.default} />
            <Text style={styles.submitButtonText}>Send Message</Text>
          </Pressable>
        </View>

        {/* FAQs */}
        <Text style={styles.sectionTitle}>Frequently Asked Questions</Text>
        <View style={styles.faqContainer}>
          {faqs.map((faq) => (
            <Pressable 
              key={faq.id} 
              style={styles.faqItem}
              onPress={() => setExpandedFaq(expandedFaq === faq.id ? null : faq.id)}
            >
              <View style={styles.faqHeader}>
                <Text style={styles.faqQuestion}>{faq.question}</Text>
                <Ionicons 
                  name={expandedFaq === faq.id ? "chevron-up" : "chevron-down"} 
                  size={20} 
                  color={Colors.text.muted} 
                />
              </View>
              {expandedFaq === faq.id && (
                <Text style={styles.faqAnswer}>{faq.answer}</Text>
              )}
            </Pressable>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background.default,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
  },
  title: {
    fontSize: 18,
    fontWeight: "600",
    color: Colors.text.primary,
  },
  content: {
    padding: 20,
    paddingBottom: 100,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: Colors.text.primary,
    marginBottom: 12,
    marginTop: 8,
  },
  contactGrid: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 16,
  },
  contactCard: {
    flex: 1,
    padding: 20,
    borderRadius: 16,
    backgroundColor: Colors.background.card,
    alignItems: "center",
    gap: 8,
  },
  whatsappCard: {
    borderWidth: 1,
    borderColor: "rgba(37, 211, 102, 0.2)",
  },
  callCard: {
    borderWidth: 1,
    borderColor: "rgba(59, 130, 246, 0.2)",
  },
  contactLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: Colors.text.primary,
  },
  contactHint: {
    fontSize: 12,
    color: Colors.text.muted,
  },
  hoursCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    padding: 16,
    backgroundColor: Colors.background.card,
    borderRadius: 16,
    marginBottom: 24,
  },
  hoursText: {
    flex: 1,
  },
  hoursTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: Colors.text.primary,
  },
  hoursSubtitle: {
    fontSize: 12,
    color: Colors.text.muted,
    marginTop: 2,
  },
  formCard: {
    backgroundColor: Colors.background.card,
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
  },
  inputLabel: {
    fontSize: 13,
    color: Colors.text.secondary,
    marginBottom: 8,
  },
  input: {
    backgroundColor: Colors.background.default,
    borderRadius: 12,
    padding: 14,
    color: Colors.text.primary,
    fontSize: 15,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
  },
  textArea: {
    height: 100,
  },
  submitButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: Colors.primary[400],
    padding: 16,
    borderRadius: 12,
  },
  submitButtonText: {
    fontSize: 15,
    fontWeight: "600",
    color: Colors.background.default,
  },
  faqContainer: {
    backgroundColor: Colors.background.card,
    borderRadius: 16,
    overflow: "hidden",
  },
  faqItem: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(255,255,255,0.05)",
  },
  faqHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  faqQuestion: {
    flex: 1,
    fontSize: 14,
    fontWeight: "500",
    color: Colors.text.primary,
    marginRight: 12,
  },
  faqAnswer: {
    fontSize: 13,
    color: Colors.text.secondary,
    marginTop: 12,
    lineHeight: 20,
  },
});

