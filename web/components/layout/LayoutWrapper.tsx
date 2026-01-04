"use client";

import { usePathname } from "next/navigation";
import Navbar from "./Navbar";
import Footer from "./Footer";
import WhatsAppButton from "./WhatsAppButton";

interface LayoutWrapperProps {
  children: React.ReactNode;
}

export default function LayoutWrapper({ children }: LayoutWrapperProps) {
  const pathname = usePathname();

  // Check if we're on a dashboard/portal page
  const isDashboardPage =
    pathname.startsWith("/admin") ||
    pathname.startsWith("/student-portal") ||
    pathname.startsWith("/instructor-portal");

  // Check if we're on an auth page
  const isAuthPage = pathname.startsWith("/auth");

  // Show Navbar on public pages only (not on dashboards or auth pages)
  const showNavbar = !isDashboardPage && !isAuthPage;

  // Show Footer only on public pages (not on dashboards or auth pages)
  const showFooter = !isDashboardPage && !isAuthPage;

  // Show WhatsApp button only on public pages
  const showWhatsApp = !isDashboardPage && !isAuthPage;

  return (
    <>
      {showNavbar && <Navbar />}
      <main>{children}</main>
      {showFooter && <Footer />}
      {showWhatsApp && <WhatsAppButton />}
    </>
  );
}

