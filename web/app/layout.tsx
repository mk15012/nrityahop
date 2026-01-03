import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import WhatsAppButton from "@/components/layout/WhatsAppButton";

export const metadata: Metadata = {
  title: "Nritya Hop Dance Studio | Where Passion Meets Performance",
  description:
    "Join Nritya Hop Dance Studio and express yourself through the rhythm of Kathak, Hip-Hop, Zumba, and more. Dance classes for all ages and skill levels in Mumbai.",
  keywords: [
    "dance studio",
    "Kathak",
    "Hip-Hop",
    "Zumba",
    "Bollywood dance",
    "dance classes Mumbai",
    "kids dance",
    "wedding choreography",
    "sangeet",
  ],
  authors: [{ name: "Nritya Hop Dance Studio" }],
  openGraph: {
    title: "Nritya Hop Dance Studio",
    description: "Where Passion Meets Performance - Dance classes for all ages",
    type: "website",
    locale: "en_IN",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        <Navbar />
        <main>{children}</main>
        <Footer />
        <WhatsAppButton />
      </body>
    </html>
  );
}

