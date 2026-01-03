"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Menu, X, Phone, LogIn, User } from "lucide-react";
import { cn } from "@/lib/utils";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/classes", label: "Classes" },
  { href: "/special-services", label: "Special Services" },
  { href: "/gallery", label: "Gallery" },
  { href: "/schedule", label: "Schedule" },
  { href: "/contact", label: "Contact" },
];

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  };

  return (
    <header
      className={cn(
        "fixed top-0 left-0 right-0 z-50 transition-all duration-300",
        isScrolled
          ? "bg-background/95 backdrop-blur-md shadow-lg shadow-black/10"
          : "bg-transparent"
      )}
    >
      <nav className="w-full px-6 md:px-10 lg:px-16 xl:px-20">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-3 shrink-0">
            <Image
              src="/images/logo.png"
              alt="Nritya Hop Logo"
              width={50}
              height={50}
              className="rounded-full"
            />
            <div className="flex flex-col">
              <span className="text-lg font-serif leading-tight">
                <span className="text-white">Nritya</span>{" "}
                <span className="text-primary-400">Hop</span>
              </span>
              <span className="text-[9px] text-white/50 tracking-[0.2em] uppercase">
                Dance Studio
              </span>
            </div>
          </Link>

          {/* Desktop Navigation - Centered */}
          <div className="hidden lg:flex items-center gap-6 xl:gap-8">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "text-sm transition-colors",
                  isActive(link.href)
                    ? "text-primary-400"
                    : "text-white/70 hover:text-white"
                )}
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* Right side - Phone, Login & CTA */}
          <div className="hidden lg:flex items-center gap-5 shrink-0">
            <a
              href="tel:+917977580785"
              className="flex items-center gap-2 text-sm text-white/70 hover:text-white transition-colors"
            >
              <Phone size={15} />
              <span>+91 7977580785</span>
            </a>
            
            {/* Login Link */}
            <Link
              href="/auth/login"
              className="flex items-center gap-1.5 text-sm text-white/70 hover:text-primary-400 transition-colors"
            >
              <LogIn size={15} />
              <span>Login</span>
            </Link>
            
            {/* Book a Class - Primary CTA */}
            <Link
              href="/contact"
              className="px-5 py-2 bg-primary-400 text-background text-sm font-semibold rounded-lg hover:bg-primary-300 transition-all"
            >
              Book a Class
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="lg:hidden p-2 text-white"
            aria-label="Toggle menu"
          >
            {isOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile Navigation */}
        <div
          className={cn(
            "lg:hidden overflow-hidden transition-all duration-300",
            isOpen ? "max-h-[600px] pb-6" : "max-h-0"
          )}
        >
          <div className="flex flex-col gap-3 pt-4 border-t border-white/10">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setIsOpen(false)}
                className={cn(
                  "py-2 transition-colors",
                  isActive(link.href)
                    ? "text-primary-400"
                    : "text-white/70 hover:text-white"
                )}
              >
                {link.label}
              </Link>
            ))}
            
            {/* Divider */}
            <div className="h-px bg-white/10 my-2" />
            
            <a
              href="tel:+917977580785"
              className="flex items-center gap-2 text-white/70 py-2"
            >
              <Phone size={16} />
              <span>+91 7977580785</span>
            </a>
            
            {/* Auth & CTA */}
            <div className="flex gap-3 mt-2">
              <Link
                href="/auth/login"
                onClick={() => setIsOpen(false)}
                className="flex-1 flex items-center justify-center gap-2 px-4 py-3 border border-white/20 text-white rounded-lg hover:bg-white/5 transition-all"
              >
                <LogIn size={18} />
                Login
              </Link>
              <Link
                href="/contact"
                onClick={() => setIsOpen(false)}
                className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-primary-400 text-background font-semibold rounded-lg hover:bg-primary-300 transition-all"
              >
                Book a Class
              </Link>
            </div>
          </div>
        </div>
      </nav>
    </header>
  );
}

